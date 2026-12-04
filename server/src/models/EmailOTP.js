
import mongoose from "mongoose";

const emailOTPSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        // Store the hashed OTP, not the original OTP
        otpHash: {
            type: String,
            required: true
        },

        purpose: {
            type: String,
            enum: ["email_verification", "password_reset"],
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        isUsed: {
            type: Boolean,
            default: false
        },

        attempts: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// Automatically delete expired OTP records
emailOTPSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Find OTP records by user and purpose
emailOTPSchema.index({
    user: 1,
    purpose: 1
});

const EmailOTP = mongoose.model(
    "EmailOTP",
    emailOTPSchema
);

export default EmailOTP;
