import express from "express";

import {
    createUploadSession,
    uploadFilePart,
    getUploadSession,
    completeUploadSession,
    abortUploadSession
} from "../controllers/uploadSessionController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import bucketAccessMiddleware from "../middleware/bucketAccessMiddleware.js";
import uploadSingleFile from "../middleware/uploadMiddleware.js";
import { uploadLimiter } from "../middleware/rateLimitMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    createUploadSessionSchema,
    uploadPartSchema,
    uploadSessionIdSchema
} from "../validators/uploadValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
    "/bucket/:bucketId",
    validate(createUploadSessionSchema),
    bucketAccessMiddleware,
    createUploadSession
);

router.post(
    "/:sessionId/parts/:partNumber",
    validate(uploadPartSchema),
    uploadLimiter,
    uploadSingleFile,
    uploadFilePart
);

router.get(
    "/:sessionId",
    validate(uploadSessionIdSchema),
    getUploadSession
);

router.post(
    "/:sessionId/complete",
    validate(uploadSessionIdSchema),
    completeUploadSession
);

router.delete(
    "/:sessionId",
    validate(uploadSessionIdSchema),
    abortUploadSession
);

export default router;