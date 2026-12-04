
import express from "express";

import {
    deliverPublicObject,
    deliverPrivateObject,
    deliverTransformedImage
} from "../controllers/deliveryController.js";

import apiAuthMiddleware from "../middleware/apiAuthMiddleware.js";
import requireAPIKeyPermission from "../middleware/requireAPIKeyPermission.js";

import objectAccessMiddleware from "../middleware/objectAccessMiddleware.js";

const router = express.Router();

// Public files: no authentication required
router.get(
    "/public/:objectId",
    deliverPublicObject
);

// Private file delivery
router.get(
    "/private/:objectId",
    apiAuthMiddleware,
    requireAPIKeyPermission("files:read"),
    objectAccessMiddleware,
    deliverPrivateObject
);

// Private transformed image delivery
router.get(
    "/private/:objectId/transformations/:transformationId",
    apiAuthMiddleware,
    requireAPIKeyPermission("files:read"),
    objectAccessMiddleware,
    deliverTransformedImage
);

export default router;
