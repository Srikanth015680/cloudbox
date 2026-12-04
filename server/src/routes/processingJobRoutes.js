
import express from "express";

import {
    createProcessingJob,
    getMyProcessingJobs,
    getProcessingJob,
    cancelProcessingJob
} from "../controllers/processingJobController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All processing job routes require login
router.use(authMiddleware);

// Create a processing job
router.post("/", createProcessingJob);

// Get all my processing jobs
router.get("/", getMyProcessingJobs);

// Get one processing job
router.get("/:jobId", getProcessingJob);

// Cancel a processing job
router.delete("/:jobId", cancelProcessingJob);

export default router;
