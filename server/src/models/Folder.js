
import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
    {
        // Bucket containing this folder
        bucket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bucket",
            required: true
        },

        // User who owns this folder
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Folder name
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        // Folder path inside the bucket
        path: {
            type: String,
            required: true,
            trim: true
        },

        // Parent folder (null means root folder)
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Folder",
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate folder paths inside the same bucket
folderSchema.index(
    { bucket: 1, path: 1 },
    { unique: true }
);

// Find folders inside a bucket
folderSchema.index({ bucket: 1, parent: 1 });

const Folder = mongoose.model("Folder", folderSchema);

export default Folder;
