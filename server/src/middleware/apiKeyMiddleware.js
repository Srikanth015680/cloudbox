
import APIKey from "../models/APIKey.js";
import User from "../models/User.js";

import hashAPIKey from "../utils/hashAPIKey.js";
import ApiError from "../utils/ApiError.js";
import { USER_ROLES } from "../config/constants.js";

const apiKeyMiddleware = async (req, res, next) => {
    try {
        // Get API key from request header
        const apiKey = req.headers["x-api-key"];

        if (!apiKey) {
            throw new ApiError(401, "API key is required");
        }

        // Hash the received API key
        const keyHash = hashAPIKey(apiKey);

        // Find matching API key
        const savedAPIKey = await APIKey.findOne({
            keyHash
        }).select("+keyHash");

        if (!savedAPIKey) {
            throw new ApiError(401, "Invalid API key");
        }

        // Check API key status
        if (!savedAPIKey.isActive) {
            throw new ApiError(401, "API key is inactive");
        }

        // Check API key expiration
        if (
            savedAPIKey.expiresAt &&
            savedAPIKey.expiresAt <= new Date()
        ) {
            throw new ApiError(401, "API key has expired");
        }

        // Find API key owner
        const user = await User.findById(savedAPIKey.user);

        if (!user || !user.isActive) {
            throw new ApiError(403, "User account is inactive");
        }

        // Only developer and admin accounts can use API keys
        if (
            ![
                USER_ROLES.DEVELOPER,
                USER_ROLES.ADMIN
            ].includes(user.role)
        ) {
            throw new ApiError(403, "API key access is not allowed");
        }

        // Attach user and API key to request
        req.user = user;
        req.apiKey = savedAPIKey;

        // Update last-used date
        savedAPIKey.lastUsedAt = new Date();
        await savedAPIKey.save();

        next();

    } catch (error) {
        next(error);
    }
};

export default apiKeyMiddleware;
