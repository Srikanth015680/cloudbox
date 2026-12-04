
import mongoose from "mongoose";

const transformationSchema = new mongoose.Schema(
    {
        // Original file being transformed
        object: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Object",
            required: true
        },

        // User who requested the transformation
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Transformation type
        type: {
            type: String,
            enum: [
                "resize",
                "crop",
                "convert",
                "compress",
                "thumbnail"
            ],
            required: true
        },

        // Requested transformation settings
        options: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        // Location of the generated file
        outputPath: {
            type: String,
            default: ""
        },

        // Generated file format
        outputFormat: {
            type: String,
            default: ""
        },

        // Generated file size in bytes
        outputSize: {
            type: Number,
            default: 0,
            min: 0
        },

        // Transformation status
        status: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending"
        },

        // Error details if transformation fails
        errorMessage: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Find transformations requested by a user
transformationSchema.index({ user: 1, createdAt: -1 });

// Find transformations for a particular object
transformationSchema.index({ object: 1 });

const Transformation = mongoose.model(
    "Transformation",
    transformationSchema
);

export default Transformation;
