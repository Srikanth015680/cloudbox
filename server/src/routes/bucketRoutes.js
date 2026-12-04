
import express from "express";

import {
    createBucket,
    getMyBuckets,
    getBucket,
    updateBucket,
    deleteBucket
} from "../controllers/bucketController.js";

import apiAuthMiddleware from "../middleware/apiAuthMiddleware.js";
import requireAPIKeyPermission from "../middleware/requireAPIKeyPermission.js";

import bucketAccessMiddleware from "../middleware/bucketAccessMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createBucketSchema,
    updateBucketSchema
} from "../validators/bucketValidator.js";

const router = express.Router();

router.use(apiAuthMiddleware);

// Create bucket
router.post(
    "/",
    requireAPIKeyPermission("buckets:write"),
    validate(createBucketSchema),
    createBucket
);

// Get all buckets
router.get(
    "/",
    requireAPIKeyPermission("buckets:read"),
    getMyBuckets
);

// Get one bucket
router.get(
    "/:bucketId",
    requireAPIKeyPermission("buckets:read"),
    bucketAccessMiddleware,
    getBucket
);

// Update bucket
router.patch(
    "/:bucketId",
    requireAPIKeyPermission("buckets:write"),
    bucketAccessMiddleware,
    validate(updateBucketSchema),
    updateBucket
);

// Delete bucket
router.delete(
    "/:bucketId",
    requireAPIKeyPermission("buckets:write"),
    bucketAccessMiddleware,
    deleteBucket
);

export default router;
