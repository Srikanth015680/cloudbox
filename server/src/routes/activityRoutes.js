
import express from "express";

import {
    getMyActivities,
    getActivity,
    deleteActivity,
    clearActivityHistory
} from "../controllers/activityController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Activity routes require JWT authentication
router.use(authMiddleware);

// Get my activity history
router.get("/", getMyActivities);

// Get one activity
router.get("/:activityId", getActivity);

// Delete one activity
router.delete("/:activityId", deleteActivity);

// Clear all my activity history
router.delete("/", clearActivityHistory);

export default router;
