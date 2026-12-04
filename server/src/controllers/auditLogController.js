
import AuditLog from "../models/AuditLog.js";
import ApiError from "../utils/ApiError.js";

// Get all audit logs
export const getAllAuditLogs = async (req, res) => {
    const logs = await AuditLog.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json({
        success: true,
        count: logs.length,
        logs
    });
};

// Get one audit log
export const getAuditLog = async (req, res) => {
    const log = await AuditLog.findById(req.params.logId)
        .populate("user", "name email");

    if (!log) {
        throw new ApiError(404, "Audit log not found");
    }

    res.status(200).json({
        success: true,
        log
    });
};

// Filter audit logs by action
export const getAuditLogsByAction = async (req, res) => {
    const { action } = req.params;

    if (!action) {
        throw new ApiError(400, "Action is required");
    }

    const logs = await AuditLog.find({ action })
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json({
        success: true,
        count: logs.length,
        logs
    });
};

// Get failed security events
export const getFailedAuditLogs = async (req, res) => {
    const logs = await AuditLog.find({
        success: false
    })
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json({
        success: true,
        count: logs.length,
        logs
    });
};

// Delete old audit logs
export const deleteOldAuditLogs = async (req, res) => {
    const days = req.query.days === undefined
        ? 90
        : Number(req.query.days);

    if (!Number.isInteger(days) || days < 1 || days > 3650) {
        throw new ApiError(400, "Days must be between 1 and 3650");
    }

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await AuditLog.deleteMany({
        createdAt: { $lt: cutoffDate }
    });

    res.status(200).json({
        success: true,
        message: "Old audit logs deleted successfully",
        deletedCount: result.deletedCount
    });
};
