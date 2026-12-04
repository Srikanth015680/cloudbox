
import express from "express";

import {
    uploadObject,
    getObjects,
    getObject,
    downloadObject,
    deleteObject,
    updateObject
} from "../controllers/objectController.js";

import apiAuthMiddleware from "../middleware/apiAuthMiddleware.js";
import requireAPIKeyPermission from "../middleware/requireAPIKeyPermission.js";
import bucketAccessMiddleware from "../middleware/bucketAccessMiddleware.js";
import objectAccessMiddleware from "../middleware/objectAccessMiddleware.js";
import uploadSingleFile from "../middleware/uploadMiddleware.js";
import { uploadLimiter } from "../middleware/rateLimitMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    uploadObjectSchema,
    updateObjectSchema
} from "../validators/objectValidator.js";

const router = express.Router();

router.use(apiAuthMiddleware);

router.post(
    "/:bucketId/upload",
    requireAPIKeyPermission("files:write"),
    bucketAccessMiddleware,
    uploadLimiter,
    uploadSingleFile,
    validate(uploadObjectSchema),
    uploadObject
);

router.get(
    "/bucket/:bucketId",
    requireAPIKeyPermission("files:read"),
    bucketAccessMiddleware,
    getObjects
);

router.get(
    "/:objectId",
    requireAPIKeyPermission("files:read"),
    objectAccessMiddleware,
    getObject
);

router.get(
    "/:objectId/download",
    requireAPIKeyPermission("files:read"),
    objectAccessMiddleware,
    downloadObject
);

router.delete(
    "/:objectId",
    requireAPIKeyPermission("files:delete"),
    objectAccessMiddleware,
    deleteObject
);

router.patch(
    "/:objectId",
    requireAPIKeyPermission("files:write"),
    objectAccessMiddleware,
    validate(updateObjectSchema),
    updateObject
);

export default router;
