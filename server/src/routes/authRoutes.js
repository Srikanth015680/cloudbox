
import express from "express";

import {
    registerUser,
    verifyEmail,
    resendVerificationOTP,
    loginUser,
    logoutUser,
    refreshAccessToken,
    getMe,
    updateProfile
} from "../controllers/authController.js";

import {
    forgotPassword,
    resetPassword,
    changePassword
} from "../controllers/passwordController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendVerificationSchema,
    updateProfileSchema
} from "../validators/authValidator.js";

const router = express.Router();

// Registration and email verification
router.post("/register", authLimiter, validate(registerSchema), registerUser);
router.post("/verify-email", authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post("/resend-verification", authLimiter, validate(resendVerificationSchema), resendVerificationOTP);

// Login and logout
router.post("/login", authLimiter, validate(loginSchema), loginUser);
router.post("/logout", authMiddleware, logoutUser);

// Password management
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);
router.patch("/change-password", authMiddleware, changePassword);

// Refresh token
router.post("/refresh", refreshAccessToken);

// Profile
router.get("/me", authMiddleware, getMe);
router.patch("/profile", authMiddleware, validate(updateProfileSchema), updateProfile);

export default router;
