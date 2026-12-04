
import mongoose from "mongoose";

const processingJobSchema = new mongoose.Schema(
    {
        // User who requested the job
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // File being processed
        object: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Object",
            default: null
        },

        // Type of processing task
        type: {
            type: String,
            enum: [
                "image_resize",
                "image_compress",
                "image_convert",
                "thumbnail",
                "video_process"
            ],
            required: true
        },

        // BullMQ job ID
        queueJobId: {
            type: String,
            default: ""
        },

        // Processing settings
        options: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        // Current job status
      status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed", "cancelled"],
    default: "pending"
},

        // Number of processing attempts
        attempts: {
            type: Number,
            default: 0,
            min: 0
        },

        // Error message if processing fails
        errorMessage: {
            type: String,
            default: ""
        },

        // When processing started
        startedAt: {
            type: Date,
            default: null
        },

        // When processing finished
        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Find jobs belonging to a user
processingJobSchema.index({ user: 1, createdAt: -1 });

// Find jobs waiting for processing
processingJobSchema.index({ status: 1, createdAt: 1 });

const ProcessingJob = mongoose.model(
    "ProcessingJob",
    processingJobSchema
);

export default ProcessingJob;
