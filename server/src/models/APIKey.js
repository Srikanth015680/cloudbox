
import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
    {
        // Developer who owns this API key
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Name given to the API key
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        },

        // Public identifier shown to the developer
        keyPrefix: {
            type: String,
            required: true
        },

        // Type of API key
        type: {
            type: String,
            enum: ["public", "secret"],
            default: "secret"
        },

        // Hashed secret key (never store the original key)
        keyHash: {
            type: String,
            required: true,
            unique: true,
            select: false
        },

        // Permissions allowed for this key
        permissions: {
            type: [String],
            enum: [
                "files:read",
                "files:write",
                "files:delete",
                "buckets:read",
                "buckets:write"
            ],
            default: ["files:read"]
        },

        // Optional expiration date
        expiresAt: {
            type: Date,
            default: null
        },

        // Whether the API key is active
        isActive: {
            type: Boolean,
            default: true
        },

        // Last time this key was used
        lastUsedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Find API keys belonging to a user
apiKeySchema.index({ user: 1, createdAt: -1 });

const APIKey = mongoose.model("APIKey", apiKeySchema);

export default APIKey;
