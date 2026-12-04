
import express from "express";

import {
    forgotPassword,
    resetPassword,
    changePassword
} from "../controllers/passwordController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Request password reset email
router.post("/forgot-password", authLimiter, forgotPassword);

// Reset password using reset token
router.post("/reset-password", authLimiter, resetPassword);

// Change password for logged-in user
router.patch("/change-password", authMiddleware, authLimiter, changePassword);

export default router;
