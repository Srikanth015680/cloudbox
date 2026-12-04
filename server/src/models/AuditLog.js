
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        action: {
            type: String,
            required: true,
            enum: [
                "login_success",
                "login_failed",
                "logout",
                "password_changed",
                "password_reset",
                "email_changed",
                "api_key_created",
                "api_key_deleted",
                "api_key_used",
                "unauthorized_access",
                "permission_changed",
                "account_deactivated",

                "bucket_created",
                "bucket_updated",
                "bucket_deleted",

                "object_uploaded",
                "object_downloaded",
                "object_deleted",
                "object_visibility_changed",

                "folder_created",
                "folder_renamed",
                "folder_deleted",

                "project_created",
                "project_updated",
                "project_deleted",
                "project_bucket_added",
                "project_bucket_removed",

                "api_key_permissions_updated",


                "upload_session_created",
                "upload_session_completed",
                "upload_session_aborted",
            
               "image_transformed",


               "processing_job_created",
"processing_job_cancelled",
"processing_job_failed",

"subscription_created",
"subscription_cancelled",

"account_activated",
"account_deleted"
            
            ]
        },

        description: {
            type: String,
            required: true,
            maxlength: 500
        },

        ipAddress: {
            type: String,
            default: ""
        },

        userAgent: {
            type: String,
            default: ""
        },

        success: {
            type: Boolean,
            default: true
        },

        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        }
    },
    {
        timestamps: true
    }
);

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

console.log(
    "Loaded AuditLog actions:",
    AuditLog.schema.path("action").enumValues
);

export default AuditLog;
