
import mongoose from "mongoose";

const objectSchema = new mongoose.Schema(
    {
        // Bucket containing this file
        bucket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bucket",
            required: true
        },

        // User who uploaded this file
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Folder containing this file (optional)
        folder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Folder",
            default: null
        },

        // Original file name
        originalName: {
            type: String,
            required: true,
            trim: true
        },

        // Unique name used inside our storage system
        storageName: {
            type: String,
            required: true,
            unique: true
        },

        // File location on the server
        storagePath: {
            type: String,
            required: true
        },

        // File extension
        extension: {
            type: String,
            default: ""
        },

        // MIME type
        mimeType: {
            type: String,
            required: true
        },

        // File category
        fileType: {
            type: String,
            enum: ["image", "video", "audio", "document", "other"],
            default: "other"
        },

        // File size in bytes
        size: {
            type: Number,
            required: true,
            min: 0
        },

        // Public URL
        publicUrl: {
            type: String,
            default: ""
        },

        // File description
        description: {
            type: String,
            default: "",
            maxlength: 500
        },

        // Public or private file
        isPublic: {
            type: Boolean,
            default: false
        },

        // Upload status
        status: {
            type: String,
            enum: ["uploading", "processing", "ready", "failed"],
            default: "ready"
        },

        // Additional file information
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        }
    },
    {
        timestamps: true
    }
);

// Find files belonging to a bucket
objectSchema.index({ bucket: 1, createdAt: -1 });

// Find files belonging to a user
objectSchema.index({ owner: 1, createdAt: -1 });

// Find files inside a folder
objectSchema.index({ folder: 1 });

// Find files by MIME type
objectSchema.index({ mimeType: 1 });

const ObjectModel = mongoose.model("Object", objectSchema);

export default ObjectModel;
