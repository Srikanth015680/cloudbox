
import mongoose from "mongoose";
import fs from "fs/promises";

import redis from "../config/redis.js";
import storagePaths from "../config/storage.js";

// Check CloudBox application health
export const getHealth = async (req, res) => {
    res.status(200).json({
        success: true,
        message: "CloudBox API is running",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
};

// Check MongoDB health
const checkMongoDB = async () => {
    return mongoose.connection.readyState === 1;
};

// Check Redis health
const checkRedis = async () => {
    try {
        const response = await redis.ping();
        return response === "PONG";
    } catch {
        return false;
    }
};

// Check storage health
const checkStorage = async () => {
    try {
        await fs.access(storagePaths.root);
        return true;
    } catch {
        return false;
    }
};

// Check all services
export const getSystemHealth = async (req, res) => {
    const [redisStatus, storageStatus] = await Promise.all([
        checkRedis(),
        checkStorage()
    ]);

    const mongoStatus = checkMongoDB();

    const services = {
        application: true,
        mongodb: mongoStatus,
        redis: redisStatus,
        storage: storageStatus
    };

    const isHealthy = Object.values(services).every(
        (status) => status === true
    );

    res.status(isHealthy ? 200 : 503).json({
        success: isHealthy,
        status: isHealthy ? "healthy" : "unhealthy",
        services,
        timestamp: new Date().toISOString()
    });
};
