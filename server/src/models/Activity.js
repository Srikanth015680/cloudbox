
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
    {
        // User who performed the activity
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Type of activity
        action: {
            type: String,
            required: true,
            enum: [
                "register",
                "login",
                "logout",
                "create_bucket",
                "delete_bucket",
                "upload_file",
                "download_file",
                "delete_file",
                "create_folder",
                "delete_folder",
                "create_api_key",
                "delete_api_key",
                "update_profile",
                "change_password",
                "subscription_changed",
                "image_transformed"
            ]
        },

        // Short description of the activity
        description: {
            type: String,
            required: true,
            maxlength: 500
        },

        // Related resource ID, such as a bucket or file
        resourceId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        // Type of related resource
        resourceType: {
            type: String,
            enum: ["bucket", "object", "folder", "api_key", "subscription", null],
            default: null
        },

        // IP address of the request
        ipAddress: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Find recent activities for a user
activitySchema.index({ user: 1, createdAt: -1 });

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
