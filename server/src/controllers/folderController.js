
import Folder from "../models/Folder.js";
import Bucket from "../models/Bucket.js";
import ObjectModel from "../models/Object.js";

import ApiError from "../utils/ApiError.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";

// Create a folder
export const createFolder = async (req, res) => {
    const { bucketId } = req.params;
    const { name, parentId } = req.body;

    if (!name || !name.trim()) {
        throw new ApiError(400, "Folder name is required");
    }

    const folderName = name.trim();

    if (folderName.length > 100) {
        throw new ApiError(400, "Folder name cannot exceed 100 characters");
    }

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id,
        isActive: true
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    let parentFolder = null;
    let folderPath = folderName;

    if (parentId) {
        parentFolder = await Folder.findOne({
            _id: parentId,
            bucket: bucket._id,
            owner: req.user._id
        });

        if (!parentFolder) {
            throw new ApiError(404, "Parent folder not found");
        }

        folderPath = `${parentFolder.path}/${folderName}`;
    }

    const existingFolder = await Folder.findOne({
        bucket: bucket._id,
        path: folderPath
    });

    if (existingFolder) {
        throw new ApiError(409, "Folder already exists");
    }

    const folder = await Folder.create({
        bucket: bucket._id,
        owner: req.user._id,
        name: folderName,
        path: folderPath,
        parent: parentFolder ? parentFolder._id : null
    });

    await createActivity({
        user: req.user._id,
        action: "create_folder",
        description: `Created folder: ${folder.name}`,
        resourceId: folder._id,
        resourceType: "folder",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "folder_created",
        description: `Created folder: ${folder.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        success: true,
        details: {
            folderId: folder._id,
            folderName: folder.name,
            folderPath: folder.path,
            bucketId: bucket._id
        }
    });

    res.status(201).json({
        success: true,
        message: "Folder created successfully",
        folder
    });
};

// Get all folders in a bucket
export const getFolders = async (req, res) => {
    const { bucketId } = req.params;

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const folders = await Folder.find({
        bucket: bucket._id,
        owner: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: folders.length,
        folders
    });
};

// Get one folder
export const getFolder = async (req, res) => {
    const folderId = req.params.folderId || req.params.id;

    const folder = await Folder.findOne({
        _id: folderId,
        owner: req.user._id
    });

    if (!folder) {
        throw new ApiError(404, "Folder not found");
    }

    res.status(200).json({
        success: true,
        folder
    });
};

// Rename a folder
export const renameFolder = async (req, res) => {
    const folderId = req.params.folderId || req.params.id;
    const { name } = req.body;

    if (!name || !name.trim()) {
        throw new ApiError(400, "New folder name is required");
    }

    const folder = await Folder.findOne({
        _id: folderId,
        owner: req.user._id
    });

    if (!folder) {
        throw new ApiError(404, "Folder not found");
    }

    const newName = name.trim();

    if (newName.length > 100) {
        throw new ApiError(400, "Folder name cannot exceed 100 characters");
    }

    const oldName = folder.name;
    const oldPath = folder.path;

    const parentPath = oldPath.includes("/")
        ? oldPath.substring(0, oldPath.lastIndexOf("/"))
        : "";

    const newPath = parentPath
        ? `${parentPath}/${newName}`
        : newName;

    const existingFolder = await Folder.findOne({
        bucket: folder.bucket,
        path: newPath,
        _id: { $ne: folder._id }
    });

    if (existingFolder) {
        throw new ApiError(409, "A folder with this name already exists");
    }

    const childFolders = await Folder.find({
        bucket: folder.bucket,
        path: {
            $regex: `^${oldPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/`
        }
    });

    folder.name = newName;
    folder.path = newPath;
    await folder.save();

    for (const child of childFolders) {
        child.path = newPath + child.path.substring(oldPath.length);
        await child.save();
    }

    await createAuditLog({
        user: req.user._id,
        action: "folder_renamed",
        description: `Renamed folder: ${oldName} to ${newName}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        success: true,
        details: {
            folderId: folder._id,
            oldName,
            newName,
            oldPath,
            newPath,
            updatedChildFolders: childFolders.length
        }
    });

    res.status(200).json({
        success: true,
        message: "Folder renamed successfully",
        folder
    });
};

// Delete an empty folder
export const deleteFolder = async (req, res) => {
    const folderId = req.params.folderId || req.params.id;

    const folder = await Folder.findOne({
        _id: folderId,
        owner: req.user._id
    });

    if (!folder) {
        throw new ApiError(404, "Folder not found");
    }

    const childFolder = await Folder.findOne({
        bucket: folder.bucket,
        path: {
            $regex: `^${folder.path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/`
        }
    });

    if (childFolder) {
        throw new ApiError(
            400,
            "Cannot delete a folder that contains subfolders"
        );
    }

    const objectCount = await ObjectModel.countDocuments({
        bucket: folder.bucket,
        owner: req.user._id,
        folder: folder._id
    });

    if (objectCount > 0) {
        throw new ApiError(
            400,
            "Cannot delete a folder that contains files"
        );
    }

    await Folder.deleteOne({
        _id: folder._id
    });

    await createActivity({
        user: req.user._id,
        action: "delete_folder",
        description: `Deleted folder: ${folder.name}`,
        resourceId: folder._id,
        resourceType: "folder",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "folder_deleted",
        description: `Deleted folder: ${folder.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        success: true,
        details: {
            folderId: folder._id,
            folderName: folder.name,
            folderPath: folder.path,
            bucketId: folder.bucket
        }
    });

    res.status(200).json({
        success: true,
        message: "Folder deleted successfully"
    });
};
