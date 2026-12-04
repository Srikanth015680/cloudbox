
import express from "express";

import {
    createFolder,
    getFolders,
    getFolder,
    renameFolder,
    deleteFolder
} from "../controllers/folderController.js";

import apiAuthMiddleware from "../middleware/apiAuthMiddleware.js";
import requireAPIKeyPermission from "../middleware/requireAPIKeyPermission.js";

import bucketAccessMiddleware from "../middleware/bucketAccessMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createFolderSchema,
    renameFolderSchema
} from "../validators/folderValidator.js";

const router = express.Router();

router.use(apiAuthMiddleware);

// Create folder
router.post(
    "/bucket/:bucketId",
    requireAPIKeyPermission("files:write"),
    bucketAccessMiddleware,
    validate(createFolderSchema),
    createFolder
);

// Get folders in a bucket
router.get(
    "/bucket/:bucketId",
    requireAPIKeyPermission("files:read"),
    bucketAccessMiddleware,
    getFolders
);

// Get one folder
router.get(
    "/:folderId",
    requireAPIKeyPermission("files:read"),
    getFolder
);

// Rename folder
router.patch(
    "/:folderId",
    requireAPIKeyPermission("files:write"),
    validate(renameFolderSchema),
    renameFolder
);

// Delete folder
router.delete(
    "/:folderId",
    requireAPIKeyPermission("files:delete"),
    deleteFolder
);

export default router;
