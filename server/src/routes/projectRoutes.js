
import express from "express";

import {
    createProject,
    getMyProjects,
    getProject,
    updateProject,
    deleteProject,
    addBucketToProject,
    removeBucketFromProject
} from "../controllers/projectController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createProjectSchema,
    updateProjectSchema
} from "../validators/projectValidator.js";

const router = express.Router();

// Project routes require JWT authentication
router.use(authMiddleware);

// Create project
router.post("/", validate(createProjectSchema), createProject);

// Get all projects
router.get("/", getMyProjects);

// Get one project
router.get("/:projectId", getProject);

// Update project
router.patch("/:projectId", validate(updateProjectSchema), updateProject);

// Delete project
router.delete("/:projectId", deleteProject);

// Add bucket to project
router.post("/:projectId/buckets/:bucketId", addBucketToProject);

// Remove bucket from project
router.delete("/:projectId/buckets/:bucketId", removeBucketFromProject);

export default router;
