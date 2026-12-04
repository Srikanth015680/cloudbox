import express from "express";

import {
    getAllUsers,
    getUserById,
    activateUser,
    deactivateUser,
    deleteUser,
    getPlatformStatistics
} from "../controllers/adminController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import { userIdParamSchema } from "../validators/adminValidator.js";

const router = express.Router();

// All admin routes require login and administrator access
router.use(authMiddleware);
router.use(adminMiddleware);

// Get platform statistics
router.get("/statistics", getPlatformStatistics);

// Get all users
router.get("/users", getAllUsers);

// Get one user
router.get("/users/:userId", validate(userIdParamSchema), getUserById);

// Activate a user
router.patch("/users/:userId/activate", validate(userIdParamSchema), activateUser);

// Deactivate a user
router.patch("/users/:userId/deactivate", validate(userIdParamSchema), deactivateUser);

// Delete a user
router.delete("/users/:userId", validate(userIdParamSchema), deleteUser);

export default router;