import Activity from "../models/Activity.js";

const createActivity = async ({
    user,
    action,
    description,
    resourceId = null,
    resourceType = null,
    ipAddress = ""
}) => {
    try {
        await Activity.create({
            user,
            action,
            description,
            resourceId,
            resourceType,
            ipAddress
        });
    } catch (error) {
        console.error("Activity logging failed:", error.message);
    }
};

export default createActivity;