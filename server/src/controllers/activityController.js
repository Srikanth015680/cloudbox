
import Activity from "../models/Activity.js";
import ApiError from "../utils/ApiError.js";

// Get all activities belonging to the user
export const getMyActivities = async (req, res) => {
    const activities = await Activity.find({
        user: req.user._id
    })
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json({
        success: true,
        count: activities.length,
        activities
    });
};

// Get one activity
export const getActivity = async (req, res) => {
    const activity = await Activity.findOne({
        _id: req.params.activityId,
        user: req.user._id
    });

    if (!activity) {
        throw new ApiError(404, "Activity not found");
    }

    res.status(200).json({
        success: true,
        activity
    });
};

// Delete one activity
export const deleteActivity = async (req, res) => {
    const activity = await Activity.findOne({
        _id: req.params.activityId,
        user: req.user._id
    });

    if (!activity) {
        throw new ApiError(404, "Activity not found");
    }

    await Activity.deleteOne({
        _id: activity._id
    });

    res.status(200).json({
        success: true,
        message: "Activity deleted successfully"
    });
};

// Clear all activities belonging to the user
export const clearActivityHistory = async (req, res) => {
    const result = await Activity.deleteMany({
        user: req.user._id
    });

    res.status(200).json({
        success: true,
        message: "Activity history cleared successfully",
        deletedCount: result.deletedCount
    });
};
