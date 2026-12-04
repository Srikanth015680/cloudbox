
import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
    {
        // Plan name
        name: {
            type: String,
            required: true,
            unique: true,
            enum: ["Free", "Pro", "Business"]
        },

        // Plan description
        description: {
            type: String,
            default: ""
        },

        // Monthly price in smallest currency unit (paise)
        price: {
            type: Number,
            default: 0,
            min: 0
        },

        // Storage limit in bytes
        storageLimit: {
            type: Number,
            required: true,
            min: 0
        },

        // Monthly bandwidth limit in bytes
        bandwidthLimit: {
            type: Number,
            required: true,
            min: 0
        },

        // Maximum file size in bytes
        maxFileSize: {
            type: Number,
            required: true,
            min: 0
        },

        // Whether image transformations are available
        imageTransformations: {
            type: Boolean,
            default: false
        },

        // Whether the plan is active
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Plan = mongoose.model("Plan", planSchema);

export default Plan;
