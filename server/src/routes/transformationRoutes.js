
import express from "express";

import {
    resizeImage,
    compressImage,
    convertImage,
    cropImage,
    generateThumbnail,
    getTransformationHistory
} from "../controllers/transformationController.js";

import apiAuthMiddleware from "../middleware/apiAuthMiddleware.js";
import requireAPIKeyPermission from "../middleware/requireAPIKeyPermission.js";

import objectAccessMiddleware from "../middleware/objectAccessMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    resizeImageSchema,
    compressImageSchema,
    convertImageSchema,
    cropImageSchema,
    thumbnailSchema,
    transformationHistorySchema
} from "../validators/mediaValidator.js";

const router = express.Router();

router.use(apiAuthMiddleware);

// Resize image
router.post(
    "/:objectId/resize",
    requireAPIKeyPermission("files:write"),
    validate(resizeImageSchema),
    objectAccessMiddleware,
    resizeImage
);

// Compress image
router.post(
    "/:objectId/compress",
    requireAPIKeyPermission("files:write"),
    validate(compressImageSchema),
    objectAccessMiddleware,
    compressImage
);

// Convert image
router.post(
    "/:objectId/convert",
    requireAPIKeyPermission("files:write"),
    validate(convertImageSchema),
    objectAccessMiddleware,
    convertImage
);

// Crop image
router.post(
    "/:objectId/crop",
    requireAPIKeyPermission("files:write"),
    validate(cropImageSchema),
    objectAccessMiddleware,
    cropImage
);

// Generate thumbnail
router.post(
    "/:objectId/thumbnail",
    requireAPIKeyPermission("files:write"),
    validate(thumbnailSchema),
    objectAccessMiddleware,
    generateThumbnail
);

// Get transformation history
router.get(
    "/:objectId/history",
    requireAPIKeyPermission("files:read"),
    validate(transformationHistorySchema),
    objectAccessMiddleware,
    getTransformationHistory
);

export default router;
