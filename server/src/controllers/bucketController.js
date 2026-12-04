
import Bucket from "../models/Bucket.js";
import ObjectModel from "../models/Object.js";
import Folder from "../models/Folder.js";
import Project from "../models/Project.js";
import ApiError from "../utils/ApiError.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";

// Create a new bucket
export const createBucket = async (req, res) => {
    const { name, description, isPublic } = req.body;

    if (!name) {
        throw new ApiError(400, "Bucket name is required");
    }

    const bucketName = name.trim().toLowerCase();

    const existingBucket = await Bucket.findOne({
        owner: req.user._id,
        name: bucketName
    });

    if (existingBucket) {
        throw new ApiError(409, "Bucket name already exists");
    }

    const bucket = await Bucket.create({
        name: bucketName,
        description: description || "",
        isPublic: isPublic === true,
        owner: req.user._id
    });

    await createActivity({
        user: req.user._id,
        action: "create_bucket",
        description: `Created bucket: ${bucket.name}`,
        resourceId: bucket._id,
        resourceType: "bucket",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "bucket_created",
        description: `Created bucket: ${bucket.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true,
        details: {
            bucketId: bucket._id,
            bucketName: bucket.name
        }
    });

    res.status(201).json({
        success: true,
        message: "Bucket created successfully",
        bucket
    });
};

// Get all buckets belonging to the logged-in user
export const getMyBuckets = async (req, res) => {
    const buckets = await Bucket.find({
        owner: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: buckets.length,
        buckets
    });
};

// Get one bucket
export const getBucket = async (req, res) => {
    const bucketId = req.params.bucketId || req.params.id;

    if (!bucketId) {
        throw new ApiError(400, "Bucket ID is required");
    }

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    res.status(200).json({
        success: true,
        bucket
    });
};

// Update bucket details
export const updateBucket = async (req, res) => {
    const bucketId = req.params.bucketId || req.params.id;

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const { name, description, isPublic } = req.body;
    const changes = [];

    if (name !== undefined) {
        const newName = name.trim().toLowerCase();

        const existingBucket = await Bucket.findOne({
            owner: req.user._id,
            name: newName,
            _id: { $ne: bucket._id }
        });

        if (existingBucket) {
            throw new ApiError(409, "Bucket name already exists");
        }

        bucket.name = newName;
        changes.push("name");
    }

    if (description !== undefined) {
        bucket.description = description;
        changes.push("description");
    }

    if (isPublic !== undefined) {
        bucket.isPublic = isPublic;
        changes.push("isPublic");
    }

    await bucket.save();

    await createAuditLog({
        user: req.user._id,
        action: "bucket_updated",
        description: `Updated bucket: ${bucket.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true,
        details: {
            bucketId: bucket._id,
            bucketName: bucket.name,
            changedFields: changes
        }
    });

    res.status(200).json({
        success: true,
        message: "Bucket updated successfully",
        bucket
    });
};

// Delete an empty bucket
export const deleteBucket = async (req, res) => {
    const bucketId = req.params.bucketId || req.params.id;

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    const objectCount = await ObjectModel.countDocuments({
        bucket: bucket._id
    });

    const folderCount = await Folder.countDocuments({
        bucket: bucket._id
    });

    if (objectCount > 0 || folderCount > 0) {
        throw new ApiError(
            400,
            "Cannot delete a bucket that contains files or folders"
        );
    }

    await Project.updateMany(
        {
            owner: req.user._id,
            buckets: bucket._id
        },
        {
            $pull: {
                buckets: bucket._id
            }
        }
    );

    await Bucket.deleteOne({
        _id: bucket._id,
        owner: req.user._id
    });

    await createActivity({
        user: req.user._id,
        action: "delete_bucket",
        description: `Deleted bucket: ${bucket.name}`,
        resourceId: bucket._id,
        resourceType: "bucket",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "bucket_deleted",
        description: `Deleted bucket: ${bucket.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true,
        details: {
            bucketId: bucket._id,
            bucketName: bucket.name
        }
    });

    res.status(200).json({
        success: true,
        message: "Bucket deleted successfully"
    });
};
