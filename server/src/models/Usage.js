
import mongoose from "mongoose";

const usageSchema = new mongoose.Schema(
    {
        // User whose usage is being tracked
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        // Total storage currently used, in bytes
        storageUsed: {
            type: Number,
            default: 0,
            min: 0
        },

        // Total number of files uploaded
        totalUploads: {
            type: Number,
            default: 0,
            min: 0
        },

        // Total number of file downloads
        totalDownloads: {
            type: Number,
            default: 0,
            min: 0
        },

        // Total bandwidth delivered, in bytes
        bandwidthUsed: {
            type: Number,
            default: 0,
            min: 0
        },

        // Total number of image transformations
        totalTransformations: {
            type: Number,
            default: 0,
            min: 0
        },

        // Storage limit allowed for this user, in bytes
        storageLimit: {
            type: Number,
            default: 1024 * 1024 * 1024,
            min: 0
        },

        // Bandwidth limit allowed for this user, in bytes
        bandwidthLimit: {
            type: Number,
            default: 10 * 1024 * 1024 * 1024,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

const Usage = mongoose.model("Usage", usageSchema);

export default Usage;
