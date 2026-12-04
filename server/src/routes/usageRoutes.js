
import express from "express";

import {
    getMyUsage,
    getStorageUsage,
    getBandwidthUsage,
    getUsageStatistics
} from "../controllers/usageController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Usage routes require JWT authentication
router.use(authMiddleware);

// Get complete usage information
router.get("/", getMyUsage);

// Get storage usage
router.get("/storage", getStorageUsage);

// Get bandwidth usage
router.get("/bandwidth", getBandwidthUsage);

// Get usage statistics
router.get("/statistics", getUsageStatistics);

export default router;
