
import express from "express";

import {
    getAllAuditLogs,
    getAuditLog,
    getAuditLogsByAction,
    getFailedAuditLogs,
    deleteOldAuditLogs
} from "../controllers/auditLogController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// All audit log routes require administrator access
router.use(authMiddleware);
router.use(adminMiddleware);

// Get all audit logs
router.get("/", getAllAuditLogs);

// Get audit logs by action
router.get("/action/:action", getAuditLogsByAction);

// Get failed audit logs
router.get("/failed", getFailedAuditLogs);

// Delete old audit logs
router.delete("/old", deleteOldAuditLogs);

// Get one audit log
router.get("/:logId", getAuditLog);

export default router;
