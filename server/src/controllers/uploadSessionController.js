
import fs from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

import UploadSession from "../models/UploadSession.js";
import Bucket from "../models/Bucket.js";
import ObjectModel from "../models/Object.js";
import Usage from "../models/Usage.js";

import storagePaths from "../config/storage.js";
import { FILE_LIMITS } from "../config/constants.js";

import ApiError from "../utils/ApiError.js";
import createAuditLog from "../utils/createAuditLog.js";

import {
    getFileExtension,
    getFileType
} from "../utils/mimeType.js";

// Start a multipart upload session
export const createUploadSession = async (req, res) => {
    const {
        fileName,
        mimeType = "application/octet-stream",
        totalSize,
        totalParts
    } = req.body;

    const { bucketId } = req.params;

    if (!bucketId || !fileName || !totalSize || !totalParts) {
        throw new ApiError(400, "All upload details are required");
    }

    if (!Number.isInteger(totalSize) || totalSize < 1) {
        throw new ApiError(400, "Invalid file size");
    }

    if (
        !Number.isInteger(totalParts) ||
        totalParts < 1 ||
        totalParts > 10000
    ) {
        throw new ApiError(400, "Invalid number of upload parts");
    }

    if (totalSize > FILE_LIMITS.VIDEO_SIZE) {
        throw new ApiError(413, "File exceeds the allowed upload size");
    }

    if (typeof mimeType !== "string" || !mimeType.trim()) {
        throw new ApiError(400, "Invalid MIME type");
    }

    const safeFileName = path.basename(fileName.trim());

    if (!safeFileName) {
        throw new ApiError(400, "Invalid file name");
    }

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id,
        isActive: true
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const sessionId = uuidv4();

    const temporaryPath = path.join(
        storagePaths.multipart,
        sessionId
    );

    await fs.mkdir(temporaryPath, { recursive: true });

    try {
        const session = await UploadSession.create({
            user: req.user._id,
            bucket: bucket._id,
            fileName: safeFileName,
            mimeType: mimeType.trim(),
            totalSize,
            totalParts,
            temporaryPath,
            status: "initiated",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        await createAuditLog({
            user: req.user._id,
            action: "upload_session_created",
            description: `Created upload session for file: ${safeFileName}`,
            ipAddress: req.ip,
            userAgent: req.get("user-agent") || "",
            success: true,
            details: {
                sessionId: session._id,
                bucketId: bucket._id,
                fileName: safeFileName,
                totalSize,
                totalParts
            }
        });

        res.status(201).json({
            success: true,
            message: "Upload session created successfully",
            session
        });
    } catch (error) {
        await fs.rm(temporaryPath, {
            recursive: true,
            force: true
        });

        throw error;
    }
};

// Upload one part
export const uploadFilePart = async (req, res) => {
    const { sessionId } = req.params;
    const partNumber = Number(req.params.partNumber);

    if (!Number.isInteger(partNumber) || partNumber < 1) {
        throw new ApiError(400, "Invalid part number");
    }

    const session = await UploadSession.findOne({
        _id: sessionId,
        user: req.user._id,
        status: { $in: ["initiated", "uploading"] },
        expiresAt: { $gt: new Date() }
    });

    if (!session) {
        throw new ApiError(404, "Active upload session not found");
    }

    if (partNumber > session.totalParts) {
        throw new ApiError(400, "Part number exceeds total parts");
    }

    if (!req.file) {
        throw new ApiError(400, "Upload part is required");
    }

    const partPath = path.join(
        session.temporaryPath,
        `part-${partNumber}`
    );

    await fs.writeFile(partPath, req.file.buffer, {
        flag: "w"
    });

    const partDetails = {
        partNumber,
        size: req.file.size,
        storagePath: partPath
    };

    const existingPartIndex = session.uploadedParts.findIndex(
        (part) => part.partNumber === partNumber
    );

    if (existingPartIndex >= 0) {
        session.uploadedParts[existingPartIndex] = partDetails;
    } else {
        session.uploadedParts.push(partDetails);
    }

    session.status = "uploading";
    await session.save();

    res.status(200).json({
        success: true,
        message: "Upload part saved successfully",
        partNumber,
        partSize: req.file.size
    });
};

// Get upload session details
export const getUploadSession = async (req, res) => {
    const session = await UploadSession.findOne({
        _id: req.params.sessionId,
        user: req.user._id
    }).select("-temporaryPath -uploadedParts.storagePath");

    if (!session) {
        throw new ApiError(404, "Upload session not found");
    }

    res.status(200).json({
        success: true,
        session
    });
};

// Complete a multipart upload
export const completeUploadSession = async (req, res) => {
    const session = await UploadSession.findOne({
        _id: req.params.sessionId,
        user: req.user._id,
        status: "uploading",
        expiresAt: { $gt: new Date() }
    });

    if (!session) {
        throw new ApiError(404, "Active upload session not found");
    }

    if (session.uploadedParts.length !== session.totalParts) {
        throw new ApiError(400, "Some upload parts are missing");
    }

    const sortedParts = [...session.uploadedParts].sort(
        (a, b) => a.partNumber - b.partNumber
    );

    for (let index = 0; index < sortedParts.length; index++) {
        if (sortedParts[index].partNumber !== index + 1) {
            throw new ApiError(400, "Upload parts are incomplete");
        }
    }

    const actualSize = sortedParts.reduce(
        (total, part) => total + part.size,
        0
    );

    if (actualSize !== session.totalSize) {
        throw new ApiError(400, "Uploaded file size does not match");
    }

    const bucket = await Bucket.findOne({
        _id: session.bucket,
        owner: req.user._id,
        isActive: true
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const extension = getFileExtension(session.fileName);
    const storageName = `${uuidv4()}${extension}`;

    const bucketFolder = path.join(
        storagePaths.objects,
        bucket._id.toString()
    );

    await fs.mkdir(bucketFolder, { recursive: true });

    const finalPath = path.join(bucketFolder, storageName);

    let savedObject = null;
    let bucketUpdated = false;
    let usageUpdated = false;

    try {
        await fs.writeFile(finalPath, Buffer.alloc(0), {
            flag: "wx"
        });

        for (const part of sortedParts) {
            const partData = await fs.readFile(part.storagePath);
            await fs.appendFile(finalPath, partData);
        }

        const finalStats = await fs.stat(finalPath);

        if (finalStats.size !== session.totalSize) {
            throw new ApiError(400, "Assembled file size does not match");
        }

        await Usage.findOneAndUpdate(
            { user: req.user._id },
            {
                $setOnInsert: {
                    user: req.user._id
                }
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );

        const usage = await Usage.findOneAndUpdate(
            {
                user: req.user._id,
                $expr: {
                    $lte: [
                        { $add: ["$storageUsed", actualSize] },
                        "$storageLimit"
                    ]
                }
            },
            {
                $inc: {
                    storageUsed: actualSize,
                    totalUploads: 1
                }
            },
            {
                new: true
            }
        );

        if (!usage) {
            throw new ApiError(403, "Storage limit exceeded");
        }

        usageUpdated = true;

        const updatedBucket = await Bucket.updateOne(
            {
                _id: bucket._id,
                owner: req.user._id,
                isActive: true
            },
            {
                $inc: {
                    storageUsed: actualSize,
                    fileCount: 1
                }
            }
        );

        if (updatedBucket.modifiedCount !== 1) {
            throw new ApiError(404, "Bucket not found");
        }

        bucketUpdated = true;

        savedObject = await ObjectModel.create({
            bucket: bucket._id,
            owner: req.user._id,
            folder: null,
            originalName: session.fileName,
            storageName,
            storagePath: finalPath,
            extension,
            mimeType: session.mimeType,
            fileType: getFileType(session.mimeType),
            size: actualSize,
            status: "ready"
        });

        session.status = "completed";
        await session.save();

    } catch (error) {
        if (savedObject) {
            await ObjectModel.deleteOne({
                _id: savedObject._id
            }).catch(() => {});
        }

        if (bucketUpdated) {
            await Bucket.updateOne(
                { _id: bucket._id },
                {
                    $inc: {
                        storageUsed: -actualSize,
                        fileCount: -1
                    }
                }
            ).catch(() => {});
        }

        if (usageUpdated) {
            await Usage.updateOne(
                { user: req.user._id },
                {
                    $inc: {
                        storageUsed: -actualSize,
                        totalUploads: -1
                    }
                }
            ).catch(() => {});
        }

        await fs.unlink(finalPath).catch(() => {});

        throw error;
    }

    await fs.rm(session.temporaryPath, {
        recursive: true,
        force: true
    }).catch((error) => {
        console.error("Temporary upload cleanup error:", error.message);
    });

    await createAuditLog({
        user: req.user._id,
        action: "upload_session_completed",
        description: `Completed upload session for file: ${session.fileName}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        success: true,
        details: {
            sessionId: session._id,
            objectId: savedObject._id,
            bucketId: bucket._id,
            fileName: session.fileName,
            fileSize: actualSize,
            totalParts: session.totalParts
        }
    });

    res.status(201).json({
        success: true,
        message: "Multipart upload completed successfully",
        object: savedObject
    });
};

// Abort an upload session
export const abortUploadSession = async (req, res) => {
    const session = await UploadSession.findOne({
        _id: req.params.sessionId,
        user: req.user._id,
        status: { $in: ["initiated", "uploading"] }
    });

    if (!session) {
        throw new ApiError(404, "Active upload session not found");
    }

    await fs.rm(session.temporaryPath, {
        recursive: true,
        force: true
    });

    session.status = "aborted";
    await session.save();

    await createAuditLog({
        user: req.user._id,
        action: "upload_session_aborted",
        description: `Aborted upload session for file: ${session.fileName}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        success: true,
        details: {
            sessionId: session._id,
            bucketId: session.bucket,
            fileName: session.fileName,
            uploadedParts: session.uploadedParts.length,
            totalParts: session.totalParts
        }
    });

    res.status(200).json({
        success: true,
        message: "Upload session aborted successfully"
    });
};
