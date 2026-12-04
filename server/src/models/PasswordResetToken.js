
import mongoose from "mongoose";

const passwordResetTokenSchema = new mongoose.Schema(
    {
        // User requesting the password reset
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Store the hashed reset token
        tokenHash: {
            type: String,
            required: true,
            unique: true,
            select: false
        },

        // Token expiration date
        expiresAt: {
            type: Date,
            required: true
        },

        // Whether the token has already been used
        isUsed: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Automatically delete expired reset tokens
passwordResetTokenSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Find reset tokens belonging to a user
passwordResetTokenSchema.index({ user: 1 });

const PasswordResetToken = mongoose.model(
    "PasswordResetToken",
    passwordResetTokenSchema
);

export default PasswordResetToken;
