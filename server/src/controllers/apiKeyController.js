
import APIKey from "../models/APIKey.js";

import generateAPIKey from "../utils/generateAPIKey.js";
import hashAPIKey from "../utils/hashAPIKey.js";

import ApiError from "../utils/ApiError.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";

// Allowed API key permissions
const allowedPermissions = [
    "files:read",
    "files:write",
    "files:delete",
    "buckets:read",
    "buckets:write"
];

// Validate permissions
const validatePermissions = (permissions) => {
    if (!Array.isArray(permissions) || permissions.length === 0) {
        throw new ApiError(400, "Select at least one permission");
    }

    const invalidPermissions = permissions.filter(
        (permission) => !allowedPermissions.includes(permission)
    );

    if (invalidPermissions.length > 0) {
        throw new ApiError(400, "One or more permissions are invalid");
    }

    if (new Set(permissions).size !== permissions.length) {
        throw new ApiError(400, "Duplicate permissions are not allowed");
    }
};

// Create a new API key
export const createAPIKey = async (req, res) => {
    const { name, permissions, expiresAt, type } = req.body;

    if (typeof name !== "string" || !name.trim()) {
        throw new ApiError(400, "API key name is required");
    }

    if (name.trim().length > 50) {
        throw new ApiError(400, "API key name cannot exceed 50 characters");
    }

    const keyType = type || "secret";

    if (!["public", "secret"].includes(keyType)) {
        throw new ApiError(400, "Invalid API key type");
    }

    const selectedPermissions = permissions || ["files:read"];

    validatePermissions(selectedPermissions);

    const apiKeyValue = generateAPIKey(keyType);
    const keyHash = hashAPIKey(apiKeyValue);
    const keyPrefix = apiKeyValue.substring(0, 20);

    let expiryDate = null;

    if (expiresAt) {
        expiryDate = new Date(expiresAt);

        if (
            Number.isNaN(expiryDate.getTime()) ||
            expiryDate <= new Date()
        ) {
            throw new ApiError(400, "Expiration date must be in the future");
        }
    }

    const savedAPIKey = await APIKey.create({
        user: req.user._id,
        name: name.trim(),
        keyPrefix,
        keyHash,
        type: keyType,
        permissions: selectedPermissions,
        expiresAt: expiryDate
    });

    await createActivity({
        user: req.user._id,
        action: "create_api_key",
        description: `Created API key: ${savedAPIKey.name}`,
        resourceId: savedAPIKey._id,
        resourceType: "api_key",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "api_key_created",
        description: `Created API key: ${savedAPIKey.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            apiKeyId: savedAPIKey._id,
            name: savedAPIKey.name,
            type: savedAPIKey.type,
            permissions: savedAPIKey.permissions,
            expiresAt: savedAPIKey.expiresAt
        }
    });

    res.status(201).json({
        success: true,
        message: "API key created successfully",
        apiKey: {
            id: savedAPIKey._id,
            name: savedAPIKey.name,
            key: apiKeyValue,
            keyPrefix: savedAPIKey.keyPrefix,
            type: savedAPIKey.type,
            permissions: savedAPIKey.permissions,
            expiresAt: savedAPIKey.expiresAt
        }
    });
};

// Get all API keys belonging to the user
export const getMyAPIKeys = async (req, res) => {
    const apiKeys = await APIKey.find({
        user: req.user._id
    })
        .select("-keyHash")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: apiKeys.length,
        apiKeys
    });
};

// Delete an API key
export const deleteAPIKey = async (req, res) => {
    const { keyId } = req.params;

    const apiKey = await APIKey.findOne({
        _id: keyId,
        user: req.user._id
    });

    if (!apiKey) {
        throw new ApiError(404, "API key not found");
    }

    await APIKey.deleteOne({
        _id: apiKey._id
    });

    await createActivity({
        user: req.user._id,
        action: "delete_api_key",
        description: `Deleted API key: ${apiKey.name}`,
        resourceId: apiKey._id,
        resourceType: "api_key",
        ipAddress: req.ip
    });

    await createAuditLog({
        user: req.user._id,
        action: "api_key_deleted",
        description: `Deleted API key: ${apiKey.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            apiKeyId: apiKey._id,
            name: apiKey.name,
            type: apiKey.type
        }
    });

    res.status(200).json({
        success: true,
        message: "API key deleted successfully"
    });
};

// Update API key permissions
export const updateAPIKeyPermissions = async (req, res) => {
    const { keyId } = req.params;
    const { permissions } = req.body;

    validatePermissions(permissions);

    const apiKey = await APIKey.findOne({
        _id: keyId,
        user: req.user._id
    });

    if (!apiKey) {
        throw new ApiError(404, "API key not found");
    }

    const previousPermissions = [...apiKey.permissions];

    apiKey.permissions = permissions;

    await apiKey.save();

    await createAuditLog({
        user: req.user._id,
        action: "api_key_permissions_updated",
        description: `Updated permissions for API key: ${apiKey.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            apiKeyId: apiKey._id,
            name: apiKey.name,
            previousPermissions,
            newPermissions: apiKey.permissions
        }
    });

    res.status(200).json({
        success: true,
        message: "API key permissions updated successfully",
        apiKey: {
            id: apiKey._id,
            name: apiKey.name,
            keyPrefix: apiKey.keyPrefix,
            type: apiKey.type,
            permissions: apiKey.permissions,
            expiresAt: apiKey.expiresAt
        }
    });
};
