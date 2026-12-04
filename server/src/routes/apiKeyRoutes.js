
import express from "express";

import {
    createAPIKey,
    getMyAPIKeys,
    deleteAPIKey,
    updateAPIKeyPermissions
} from "../controllers/apiKeyController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { developerOnly } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createAPIKeySchema,
    updateAPIKeyPermissionsSchema,
    apiKeyIdSchema
} from "../validators/apiKeyValidator.js";

const router = express.Router();

// API-key management requires JWT authentication
router.use(authMiddleware);

// Only developers and admins can manage API keys
router.use(developerOnly);

// Create API key
router.post("/", validate(createAPIKeySchema), createAPIKey);

// Get my API keys
router.get("/", getMyAPIKeys);

// Update API-key permissions
router.patch(
    "/:keyId/permissions",
    validate(updateAPIKeyPermissionsSchema),
    updateAPIKeyPermissions
);

// Delete API key
router.delete("/:keyId", validate(apiKeyIdSchema), deleteAPIKey);

export default router;
