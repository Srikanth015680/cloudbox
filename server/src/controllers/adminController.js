
import User from "../models/User.js";
import Bucket from "../models/Bucket.js";
import ObjectModel from "../models/Object.js";
import APIKey from "../models/APIKey.js";
import Usage from "../models/Usage.js";
import Subscription from "../models/Subscription.js";

import ApiError from "../utils/ApiError.js";
import createAuditLog from "../utils/createAuditLog.js";

// Get all users
export const getAllUsers = async (req, res) => {
    const users = await User.find()
        .select("-password")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: users.length,
        users
    });
};

// Get one user
export const getUserById = async (req, res) => {
    const user = await User.findById(req.params.userId)
        .select("-password");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    res.status(200).json({
        success: true,
        user
    });
};

// Activate a user account
export const activateUser = async (req, res) => {
    const user = await User.findById(req.params.userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    user.isActive = true;
    await user.save();

    // Record account activation
    await createAuditLog({
        user: req.user._id,
        action: "account_activated",
        description: `Activated user account: ${user.email}`,
        details: {
            targetUserId: user._id,
            targetUserEmail: user.email,
            adminId: req.user._id
        }
    });

    res.status(200).json({
        success: true,
        message: "User account activated successfully"
    });
};

// Deactivate a user account
export const deactivateUser = async (req, res) => {
    const user = await User.findById(req.params.userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user._id.toString() === req.user._id.toString()) {
        throw new ApiError(400, "You cannot deactivate your own account");
    }

    user.isActive = false;
    await user.save();

    // Revoke all API keys belonging to this user
    const result = await APIKey.updateMany(
        { user: user._id },
        { $set: { isActive: false } }
    );

    // Record account deactivation
    await createAuditLog({
        user: req.user._id,
        action: "account_deactivated",
        description: `Deactivated user account: ${user.email}`,
        details: {
            targetUserId: user._id,
            targetUserEmail: user.email,
            adminId: req.user._id,
            revokedAPIKeys: result.modifiedCount
        }
    });

    res.status(200).json({
        success: true,
        message: "User account deactivated successfully"
    });
};

// Delete a user account
export const deleteUser = async (req, res) => {
    const user = await User.findById(req.params.userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user._id.toString() === req.user._id.toString()) {
        throw new ApiError(400, "You cannot delete your own account");
    }

    // Delete the user's related database records
    await Promise.all([
        Bucket.deleteMany({ owner: user._id }),
        ObjectModel.deleteMany({ owner: user._id }),
        APIKey.deleteMany({ user: user._id }),
        Usage.deleteOne({ user: user._id }),
        Subscription.deleteMany({ user: user._id })
    ]);

    await User.deleteOne({
        _id: user._id
    });

    // Record account deletion
    await createAuditLog({
        user: req.user._id,
        action: "account_deleted",
        description: `Deleted user account: ${user.email}`,
        details: {
            targetUserId: user._id,
            targetUserEmail: user.email,
            adminId: req.user._id
        }
    });

    res.status(200).json({
        success: true,
        message: "User account deleted successfully"
    });
};

// Get platform statistics
export const getPlatformStatistics = async (req, res) => {
    const [
        totalUsers,
        activeUsers,
        totalBuckets,
        totalObjects,
        totalAPIKeys,
        totalSubscriptions,
        storageResult
    ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        Bucket.countDocuments(),
        ObjectModel.countDocuments(),
        APIKey.countDocuments({ isActive: true }),
        Subscription.countDocuments({ status: "active" }),
        ObjectModel.aggregate([
            {
                $group: {
                    _id: null,
                    totalStorage: { $sum: "$size" }
                }
            }
        ])
    ]);

    res.status(200).json({
        success: true,
        statistics: {
            totalUsers,
            activeUsers,
            totalBuckets,
            totalObjects,
            totalAPIKeys,
            totalSubscriptions,
            totalStorage: storageResult[0]?.totalStorage || 0
        }
    });
};
