
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        // Developer who owns this project
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Project name
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        // Project description
        description: {
            type: String,
            default: "",
            maxlength: 500
        },

        // Unique project identifier
        projectId: {
            type: String,
            required: true,
            unique: true
        },

        // Buckets connected to this project
        buckets: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Bucket"
            }
        ],

        // Project status
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Find projects belonging to a developer
projectSchema.index({ owner: 1, createdAt: -1 });

const Project = mongoose.model("Project", projectSchema);

export default Project;
