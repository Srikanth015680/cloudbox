
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import env from "../config/env.js";
import createAuditLog from "../utils/createAuditLog.js";
import {
    User,
    EmailOTP,
    RefreshToken
} from "../models/index.js";

import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";
import generateOTP from "../utils/generateOTP.js";
import hashToken from "../utils/hashToken.js";
import createActivity from "../utils/createActivity.js";

import { sendEmail } from "../config/email.js";
import ApiError from "../utils/ApiError.js";

// Cookie settings
const accessCookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
    path: "/"
};

const refreshCookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth"
};

// Send login tokens through HTTP-only cookies
const sendTokens = async (res, userId) => {
    const accessToken = generateAccessToken(userId);
    const refreshToken = generateRefreshToken(userId);

    await RefreshToken.create({
        user: userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    res.cookie("accessToken", accessToken, accessCookieOptions);
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);
};

// Return safe user information
const getSafeUser = (user) => {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        avatar: user.avatar
    };
};

// Register a new user

export const registerUser = async (req, res) => {
    const { name, email, password, role = "user" } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role
    });

    const otp = generateOTP();

    await EmailOTP.create({
        user: user._id,
        email: user.email,
        otpHash: hashToken(otp),
        purpose: "email_verification",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendEmail({
        to: user.email,
        subject: "Verify your CloudBox account",
        html: `
            <h2>Welcome to CloudBox</h2>
            <p>Your email verification code is:</p>
            <h1>${otp}</h1>
            <p>This code expires in 10 minutes.</p>
        `
    });

    await createActivity({
        user: user._id,
        action: "register",
        description: `Created a CloudBox ${role} account`,
        ipAddress: req.ip
    });

    res.status(201).json({
        success: true,
        message: "Registration successful. Please verify your email."
    });
};


// Verify email using OTP
export const verifyEmail = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({
        email: email.toLowerCase().trim()
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isEmailVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    const savedOTP = await EmailOTP.findOne({
        user: user._id,
        purpose: "email_verification",
        isUsed: false
    }).sort({ createdAt: -1 });

    if (!savedOTP) {
        throw new ApiError(400, "OTP not found. Please request a new one");
    }

    if (savedOTP.expiresAt <= new Date()) {
        throw new ApiError(400, "OTP has expired");
    }

    if (savedOTP.attempts >= 5) {
        throw new ApiError(429, "Too many incorrect attempts");
    }

    savedOTP.attempts += 1;
    await savedOTP.save();

    if (savedOTP.otpHash !== hashToken(otp)) {
        throw new ApiError(400, "Invalid OTP");
    }

    savedOTP.isUsed = true;
    await savedOTP.save();

    user.isEmailVerified = true;
    await user.save();

    res.status(200).json({
        success: true,
        message: "Email verified successfully"
    });
};

// Resend email verification OTP
export const resendVerificationOTP = async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({
        email: email.toLowerCase().trim()
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isEmailVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    await EmailOTP.deleteMany({
        user: user._id,
        purpose: "email_verification"
    });

    const otp = generateOTP();

    await EmailOTP.create({
        user: user._id,
        email: user.email,
        otpHash: hashToken(otp),
        purpose: "email_verification",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendEmail({
        to: user.email,
        subject: "Your new CloudBox verification code",
        html: `
            <h2>CloudBox Email Verification</h2>
            <p>Your new verification code is:</p>
            <h1>${otp}</h1>
            <p>This code expires in 10 minutes.</p>
        `
    });

    res.status(200).json({
        success: true,
        message: "A new verification code has been sent"
    });
};

// Login user

export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
        email: normalizedEmail
    }).select("+password");

    if (!user) {
        await createAuditLog({
            action: "login_failed",
            description: "Login failed: Invalid email or password",
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
            success: false
        });

        throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        await createAuditLog({
            user: user._id,
            action: "login_failed",
            description: "Login failed: Invalid password",
            ipAddress: req.ip,
            userAgent: req.get("user-agent"),
            success: false
        });

        throw new ApiError(401, "Invalid email or password");
    }

    if (!user.isEmailVerified) {
        throw new ApiError(403, "Please verify your email first");
    }

    if (!user.isActive) {
        throw new ApiError(403, "Your account is inactive");
    }

    await sendTokens(res, user._id);

    await createActivity({
        user: user._id,
        action: "login",
        description: "Logged into CloudBox",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: user._id,
        action: "login_success",
        description: "User logged in successfully",
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: true
    });

    res.status(200).json({
        success: true,
        message: "Login successful",
        user: getSafeUser(user)
    });
};


// Logout user
export const logoutUser = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (req.user?._id) {
        await createActivity({
            user: req.user._id,
            action: "logout",
            description: "Logged out of CloudBox",
            ipAddress: req.ip
        });
    }

    if (refreshToken) {
        await RefreshToken.updateOne(
            {
                tokenHash: hashToken(refreshToken),
                revokedAt: null
            },
            {
                $set: { revokedAt: new Date() }
            }
        );
    }

    res.clearCookie("accessToken", {
        ...accessCookieOptions,
        maxAge: undefined
    });

    res.clearCookie("refreshToken", {
        ...refreshCookieOptions,
        maxAge: undefined
    });

    res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};

// Refresh access token
export const refreshAccessToken = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        throw new ApiError(401, "Refresh token is required");
    }

    let decoded;

    try {
        decoded = jwt.verify(
            refreshToken,
            env.JWT_REFRESH_SECRET
        );
    } catch {
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    const tokenHash = hashToken(refreshToken);

    const savedToken = await RefreshToken.findOne({
        tokenHash,
        revokedAt: null
    });

    if (!savedToken || savedToken.expiresAt <= new Date()) {
        throw new ApiError(401, "Refresh token is invalid or expired");
    }

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
        throw new ApiError(401, "User account is unavailable");
    }

    savedToken.revokedAt = new Date();
    await savedToken.save();

    await sendTokens(res, user._id);

    res.status(200).json({
        success: true,
        message: "Access token refreshed successfully"
    });
};

// Get logged-in user's profile
export const getMe = async (req, res) => {
    res.status(200).json({
        success: true,
        user: getSafeUser(req.user)
    });
};



// Update logged-in user's profile
export const updateProfile = async (req, res) => {
    const { name, avatar } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (name !== undefined) {
        if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 50) {
            throw new ApiError(400, "Name must contain between 2 and 50 characters");
        }

        user.name = name.trim();
    }

    if (avatar !== undefined) {
        if (typeof avatar !== "string") {
            throw new ApiError(400, "Avatar must be a valid string");
        }

        user.avatar = avatar.trim();
    }

    await user.save();

    await createActivity({
        user: user._id,
        action: "update_profile",
        description: "Updated account profile",
        ipAddress: req.ip
    });

    res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        user: getSafeUser(user)
    });
};
