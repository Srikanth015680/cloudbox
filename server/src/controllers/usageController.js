
import Usage from "../models/Usage.js";
import Bucket from "../models/Bucket.js";
import ObjectModel from "../models/Object.js";

import ApiError from "../utils/ApiError.js";

// Get or create usage information
const getOrCreateUsage = async (userId) => {
    const usage = await Usage.findOneAndUpdate(
        { user: userId },
        {
            $setOnInsert: {
                user: userId
            }
        },
        {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true
        }
    );

    return usage;
};

// Get complete usage information
export const getMyUsage = async (req, res) => {
    const usage = await getOrCreateUsage(req.user._id);

    res.status(200).json({
        success: true,
        usage
    });
};

// Get storage usage
export const getStorageUsage = async (req, res) => {
    const usage = await getOrCreateUsage(req.user._id);

    const buckets = await Bucket.find({
        owner: req.user._id
    }).select("name storageUsed fileCount");

    const totalStorageUsed = buckets.reduce(
        (total, bucket) => total + bucket.storageUsed,
        0
    );

    usage.storageUsed = totalStorageUsed;
    await usage.save();

    res.status(200).json({
        success: true,
        storage: {
            used: totalStorageUsed,
            limit: usage.storageLimit,
            remaining: Math.max(
                0,
                usage.storageLimit - totalStorageUsed
            ),
            buckets
        }
    });
};

// Get bandwidth usage
export const getBandwidthUsage = async (req, res) => {
    const usage = await getOrCreateUsage(req.user._id);

    res.status(200).json({
        success: true,
        bandwidth: {
            used: usage.bandwidthUsed,
            limit: usage.bandwidthLimit,
            remaining: Math.max(
                0,
                usage.bandwidthLimit - usage.bandwidthUsed
            )
        }
    });
};

// Get upload and download statistics
export const getUsageStatistics = async (req, res) => {
    const usage = await getOrCreateUsage(req.user._id);

    const totalBuckets = await Bucket.countDocuments({
        owner: req.user._id
    });

    const totalFiles = await ObjectModel.countDocuments({
        owner: req.user._id
    });

    res.status(200).json({
        success: true,
        statistics: {
            totalBuckets,
            totalFiles,
            totalUploads: usage.totalUploads,
            totalDownloads: usage.totalDownloads,
            totalTransformations: usage.totalTransformations,
            storageUsed: usage.storageUsed,
            bandwidthUsed: usage.bandwidthUsed
        }
    });
};
