
import mongoose from "mongoose";

const bucketSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Bucket name is required"],
            trim: true,
            minlength: 3,
            maxlength: 63,
            lowercase: true,
            match: [
                /^[a-z0-9][a-z0-9-]*[a-z0-9]$/,
                "Bucket name must contain lowercase letters, numbers or hyphens"
            ]
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        description: {
            type: String,
            default: "",
            maxlength: 500
        },

        isPublic: {
            type: Boolean,
            default: false
        },

        storageUsed: {
            type: Number,
            default: 0,
            min: 0
        },

        fileCount: {
            type: Number,
            default: 0,
            min: 0
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// A user cannot create two buckets with the same name
bucketSchema.index(
    { owner: 1, name: 1 },
    { unique: true }
);

const Bucket = mongoose.model("Bucket", bucketSchema);

export default Bucket;
