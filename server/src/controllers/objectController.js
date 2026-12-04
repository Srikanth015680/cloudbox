
import fs from "fs/promises";
import { createReadStream } from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

import Transformation from "../models/Transformation.js";
import ObjectModel from "../models/Object.js";
import Bucket from "../models/Bucket.js";
import Folder from "../models/Folder.js";
import Usage from "../models/Usage.js";

import storagePaths from "../config/storage.js";

import ApiError from "../utils/ApiError.js";
import validateStoragePath from "../utils/storagePath.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";

import getPagination, {
    createPaginationResult
} from "../utils/pagination.js";

import {
    getFileExtension,
    getFileType
} from "../utils/mimeType.js";

// Remove internal storage path from API responses
const getSafeObject = (object) => {
    const objectData = object.toObject();

    delete objectData.storagePath;

    return objectData;
};

// Upload a file
export const uploadObject = async (req, res) => {
    const { bucketId } = req.params;
    const { folderId } = req.body;

    if (!req.file) {
        throw new ApiError(400, "Please select a file to upload");
    }

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id,
        isActive: true
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    let folder = null;

    if (folderId) {
        folder = await Folder.findOne({
            _id: folderId,
            bucket: bucket._id,
            owner: req.user._id
        });

        if (!folder) {
            throw new ApiError(404, "Folder not found");
        }
    }

    const file = req.file;

    const extension = getFileExtension(file.originalname);
    const storageName = `${uuidv4()}${extension}`;

    const bucketFolder = path.join(
        storagePaths.objects,
        bucket._id.toString()
    );

    await fs.mkdir(bucketFolder, { recursive: true });

    const storagePath = path.join(bucketFolder, storageName);

    let savedObject = null;
    let bucketUpdated = false;
    let usageUpdated = false;

    try {
        await fs.writeFile(storagePath, file.buffer, {
            flag: "wx"
        });

        savedObject = await ObjectModel.create({
            bucket: bucket._id,
            owner: req.user._id,
            folder: folder ? folder._id : null,
            originalName: file.originalname,
            storageName,
            storagePath,
            extension,
            mimeType: file.mimetype,
            fileType: getFileType(file.mimetype),
            size: file.size,
            status: "ready"
        });

        bucket.storageUsed += file.size;
        bucket.fileCount += 1;

        await bucket.save();
        bucketUpdated = true;

        await Usage.findOneAndUpdate(
            { user: req.user._id },
            {
                $inc: {
                    storageUsed: file.size,
                    totalUploads: 1
                }
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );

        usageUpdated = true;

        await createActivity({
            user: req.user._id,
            action: "upload_file",
            description: `Uploaded file: ${file.originalname}`,
            resourceId: savedObject._id,
            resourceType: "object",
            ipAddress: req.ip
        });

        await createAuditLog({
            user: req.user._id,
            action: "object_uploaded",
            description: `Uploaded file: ${file.originalname}`,
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
            success: true,
            details: {
                objectId: savedObject._id,
                bucketId: bucket._id,
                fileName: file.originalname,
                fileSize: file.size,
                mimeType: file.mimetype
            }
        });

        res.status(201).json({
            success: true,
            message: "File uploaded successfully",
            object: getSafeObject(savedObject)
        });

    } catch (error) {
        if (usageUpdated) {
            await Usage.updateOne(
                { user: req.user._id },
                {
                    $inc: {
                        storageUsed: -file.size,
                        totalUploads: -1
                    }
                }
            ).catch(() => {});
        }

        if (bucketUpdated) {
            bucket.storageUsed = Math.max(
                0,
                bucket.storageUsed - file.size
            );

            bucket.fileCount = Math.max(
                0,
                bucket.fileCount - 1
            );

            await bucket.save().catch(() => {});
        }

        if (savedObject) {
            await ObjectModel.deleteOne({
                _id: savedObject._id
            }).catch(() => {});
        }

        await fs.unlink(storagePath).catch(() => {});

        throw error;
    }
};

// Get all files in a bucket
export const getObjects = async (req, res) => {
    const { bucketId } = req.params;
    const { folderId } = req.query;

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const objectQuery = {
        bucket: bucket._id,
        owner: req.user._id
    };

    if (folderId === "root") {
        objectQuery.folder = null;

    } else if (folderId) {
        const folder = await Folder.findOne({
            _id: folderId,
            bucket: bucket._id,
            owner: req.user._id
        });

        if (!folder) {
            throw new ApiError(404, "Folder not found");
        }

        objectQuery.folder = folder._id;
    }

    const { page, limit, skip } = getPagination(req.query);

    const objects = await ObjectModel.find(objectQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const totalItems = await ObjectModel.countDocuments(objectQuery);

    res.status(200).json({
        success: true,
        count: objects.length,
        pagination: createPaginationResult(totalItems, page, limit),
        objects: objects.map(getSafeObject)
    });
};

// Get one file
export const getObject = async (req, res) => {
    const objectId = req.params.objectId || req.params.id;

    const object = await ObjectModel.findOne({
        _id: objectId,
        owner: req.user._id
    });

    if (!object) {
        throw new ApiError(404, "File not found");
    }

    res.status(200).json({
        success: true,
        object: getSafeObject(object)
    });
};

// Download a file
export const downloadObject = async (req, res, next) => {
    try {
        const objectId = req.params.objectId || req.params.id;

        const object = await ObjectModel.findOne({
            _id: objectId,
            owner: req.user._id,
            status: "ready"
        });

        if (!object) {
            throw new ApiError(404, "File not found");
        }

        const storedFile = await validateStoragePath(
            object.storagePath
        );

        res.setHeader("Content-Type", object.mimeType);
        res.setHeader("Content-Length", storedFile.size);
        res.attachment(object.originalName);

        res.once("finish", () => {
            Usage.findOneAndUpdate(
                { user: req.user._id },
                {
                    $inc: {
                        bandwidthUsed: storedFile.size,
                        totalDownloads: 1
                    }
                },
                {
                    upsert: true,
                    setDefaultsOnInsert: true
                }
            ).catch((error) => {
                console.error("Usage tracking error:", error.message);
            });

            createActivity({
                user: req.user._id,
                action: "download_file",
                description: `Downloaded file: ${object.originalName}`,
                resourceId: object._id,
                resourceType: "object",
                ipAddress: req.ip
            });

            createAuditLog({
                user: req.user._id,
                action: "object_downloaded",
                description: `Downloaded file: ${object.originalName}`,
                ipAddress: req.ip,
                userAgent: req.get("user-agent"),
                success: true,
                details: {
                    objectId: object._id,
                    fileName: object.originalName,
                    fileSize: storedFile.size
                }
            });
        });

        const fileStream = createReadStream(storedFile.path);

        fileStream.on("error", next);
        fileStream.pipe(res);

    } catch (error) {
        next(error);
    }
};

// Delete a file
export const deleteObject = async (req, res) => {
    const objectId = req.params.objectId || req.params.id;

    const object = await ObjectModel.findOne({
        _id: objectId,
        owner: req.user._id
    });

    if (!object) {
        throw new ApiError(404, "File not found");
    }

    const bucket = await Bucket.findOne({
        _id: object.bucket,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const transformations = await Transformation.find({
        object: object._id,
        user: req.user._id
    });

    const originalFile = await validateStoragePath(
        object.storagePath
    );

    const transformedFiles = [];

    for (const transformation of transformations) {
        if (transformation.outputPath) {
            const storedFile = await validateStoragePath(
                transformation.outputPath
            );

            transformedFiles.push(storedFile);
        }
    }

    let transformationStorage = 0;

    for (const storedFile of transformedFiles) {
        transformationStorage += storedFile.size;
    }

    for (const storedFile of transformedFiles) {
        await fs.unlink(storedFile.path);
    }

    await fs.unlink(originalFile.path);

    await Transformation.deleteMany({
        object: object._id,
        user: req.user._id
    });

    await ObjectModel.deleteOne({
        _id: object._id
    });

    const totalStorageToRemove =
        originalFile.size + transformationStorage;

    bucket.storageUsed = Math.max(
        0,
        bucket.storageUsed - totalStorageToRemove
    );

    bucket.fileCount = Math.max(
        0,
        bucket.fileCount - 1
    );

    await bucket.save();

    const usage = await Usage.findOne({
        user: req.user._id
    });

    if (usage) {
        usage.storageUsed = Math.max(
            0,
            usage.storageUsed - totalStorageToRemove
        );

        await usage.save();
    }

    await createActivity({
        user: req.user._id,
        action: "delete_file",
        description: `Deleted file: ${object.originalName}`,
        resourceId: object._id,
        resourceType: "object",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "object_deleted",
        description: `Deleted file: ${object.originalName}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true,
        details: {
            objectId: object._id,
            bucketId: bucket._id,
            fileName: object.originalName,
            storageFreed: totalStorageToRemove,
            deletedTransformations: transformations.length
        }
    });

    res.status(200).json({
        success: true,
        message: "File and its transformations deleted successfully",
        deletedTransformations: transformations.length,
        storageFreed: totalStorageToRemove
    });
};

// Update file visibility
export const updateObject = async (req, res) => {
    const objectId = req.params.objectId;
    const { isPublic } = req.body;

    if (typeof isPublic !== "boolean") {
        throw new ApiError(
            400,
            "isPublic must be true or false"
        );
    }

    const object = await ObjectModel.findOne({
        _id: objectId,
        owner: req.user._id
    });

    if (!object) {
        throw new ApiError(404, "File not found");
    }

    const previousVisibility = object.isPublic;

    object.isPublic = isPublic;

    await object.save();

    await createAuditLog({
        user: req.user._id,
        action: "object_visibility_changed",
        description: `Changed file visibility: ${object.originalName}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true,
        details: {
            objectId: object._id,
            fileName: object.originalName,
            previousVisibility,
            newVisibility: isPublic
        }
    });

    res.status(200).json({
        success: true,
        message: "File visibility updated successfully",
        object: getSafeObject(object)
    });
};
