
import AuditLog from "../models/AuditLog.js";

const createAuditLog = async ({
    user = null,
    action,
    description,
    ipAddress = "",
    userAgent = "",
    success = true,
    details = {}
}) => {
    try {
        await AuditLog.create({
            user,
            action,
            description,
            ipAddress,
            userAgent,
            success,
            details
        });
    } catch (error) {
        console.error("Audit logging failed:", error.message);
    }
};

export default createAuditLog;
