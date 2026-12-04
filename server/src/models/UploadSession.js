
import mongoose from "mongoose";

const uploadSessionSchema = new mongoose.Schema(
    {
        // User who started the upload
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Bucket where the file will be stored
        bucket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bucket",
            required: true
        },

        // Original file name
        fileName: {
            type: String,
            required: true,
            trim: true
        },
        // Original file MIME type
mimeType: {
    type: String,
    default: "application/octet-stream",
    trim: true
},

        // Expected total file size in bytes
        totalSize: {
            type: Number,
            required: true,
            min: 1
        },

        // Expected number of upload parts
        totalParts: {
            type: Number,
            required: true,
            min: 1
        },

        // Parts successfully uploaded
        uploadedParts: {
            type: [
                {
                    partNumber: Number,
                    size: Number,
                    storagePath: String
                }
            ],
            default: []
        },

        // Temporary upload directory
        temporaryPath: {
            type: String,
            required: true
        },

        // Current upload status
        status: {
            type: String,
            enum: ["initiated", "uploading", "completed", "aborted", "failed"],
            default: "initiated"
        },

        // Session expiration date
        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Find upload sessions belonging to a user
uploadSessionSchema.index({ user: 1, createdAt: -1 });

// Automatically remove expired upload sessions
uploadSessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const UploadSession = mongoose.model(
    "UploadSession",
    uploadSessionSchema
);

export default UploadSession;
