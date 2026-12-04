
import crypto from "crypto";
import bcrypt from "bcryptjs";

import env from "../config/env.js";

import {
    User,
    PasswordResetToken,
    RefreshToken
} from "../models/index.js";

import { sendEmail } from "../config/email.js";
import hashToken from "../utils/hashToken.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";
import ApiError from "../utils/ApiError.js";

// Forgot password
export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({
        email: email.toLowerCase().trim()
    });

    // Do not reveal whether an email is registered
    if (!user || !user.isActive) {
        return res.status(200).json({
            success: true,
            message: "If the account exists, a password reset link will be sent"
        });
    }

    await PasswordResetToken.deleteMany({
        user: user._id,
        isUsed: false
    });

    const resetToken = crypto.randomBytes(32).toString("hex");

    await PasswordResetToken.create({
        user: user._id,
        tokenHash: hashToken(resetToken),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });

    const resetLink = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    try {
        await sendEmail({
            to: user.email,
            subject: "Reset your CloudBox password",
            html: `
                <h2>Password Reset</h2>
                <p>Click the link below to reset your password.</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, ignore this email.</p>
            `
        });
    } catch (error) {
        await PasswordResetToken.deleteOne({
            tokenHash: hashToken(resetToken)
        });

        throw error;
    }

    res.status(200).json({
        success: true,
        message: "If the account exists, a password reset link will be sent"
    });
};

// Reset password using the email link
export const resetPassword = async (req, res) => {
    const { token, password } = req.body;

    if (!token || !password) {
        throw new ApiError(400, "Reset token and new password are required");
    }

    if (password.length < 8 || password.length > 64) {
        throw new ApiError(
            400,
            "Password must contain between 8 and 64 characters"
        );
    }

    const tokenHash = hashToken(token);

    const savedToken = await PasswordResetToken.findOne({
        tokenHash,
        isUsed: false
    });

    if (!savedToken || savedToken.expiresAt <= new Date()) {
        throw new ApiError(400, "Invalid or expired reset link");
    }

    const user = await User.findById(savedToken.user).select("+password");

    if (!user || !user.isActive) {
        throw new ApiError(404, "User account not found");
    }

    user.password = await bcrypt.hash(password, 12);
    await user.save();

    savedToken.isUsed = true;
    await savedToken.save();

    await PasswordResetToken.updateMany(
        { user: user._id },
        { $set: { isUsed: true } }
    );

    await RefreshToken.updateMany(
        { user: user._id, revokedAt: null },
        { $set: { revokedAt: new Date() } }
    );

    // Record password reset audit event
    await createAuditLog({
        user: user._id,
        action: "password_reset",
        description: "User successfully reset account password",
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true
    });

    res.status(200).json({
        success: true,
        message: "Password reset successfully. Please log in again."
    });
};

// Change password for a logged-in user
export const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        throw new ApiError(
            400,
            "Current password and new password are required"
        );
    }

    if (newPassword.length < 8 || newPassword.length > 64) {
        throw new ApiError(
            400,
            "New password must contain between 8 and 64 characters"
        );
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const isPasswordCorrect = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Current password is incorrect");
    }

    if (currentPassword === newPassword) {
        throw new ApiError(
            400,
            "New password must be different from the current password"
        );
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    await RefreshToken.updateMany(
        { user: user._id, revokedAt: null },
        { $set: { revokedAt: new Date() } }
    );

    // Record password change activity
    await createActivity({
        user: user._id,
        action: "change_password",
        description: "Changed account password",
        ipAddress: req.ip
    });

    // Record password change audit event
    await createAuditLog({
        user: user._id,
        action: "password_changed",
        description: "User successfully changed account password",
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true
    });

    res.status(200).json({
        success: true,
        message: "Password changed successfully. Please log in again."
    });
};
