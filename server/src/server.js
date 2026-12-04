
import app from "./app.js";
import env from "./config/env.js";
import connectDatabase from "./config/database.js";
import redis from "./config/redis.js";
import { initializeStorage } from "./config/storage.js";
import mongoose from "mongoose";

import startProcessingWorker from "./workers/processingWorker.js";

const startServer = async () => {
    let server;
    let processingWorker;

    try {
        // Connect to MongoDB
        await connectDatabase();

        // Connect to Redis
        await redis.ping();
        console.log("Redis connection verified");

        // Initialize local storage directories
        await initializeStorage();

        // Start background processing worker
        processingWorker = startProcessingWorker();

        // Start Express server
        server = app.listen(env.PORT, () => {
            console.log(`CloudBox server running on port ${env.PORT}`);
            console.log(`API URL: http://localhost:${env.PORT}`);
            console.log(`Swagger URL: http://localhost:${env.PORT}/api-docs`);
        });

        // Graceful shutdown
        const shutdown = async () => {
            console.log("Shutting down CloudBox server...");

            server.close(async () => {
                try {
                    // Stop background worker
                    if (processingWorker) {
                        await processingWorker.close();
                    }

                    // Close Redis and MongoDB
                    await redis.quit();
                    await mongoose.disconnect();

                    console.log("CloudBox server stopped");
                    process.exit(0);
                } catch (error) {
                    console.error("Shutdown error:", error.message);
                    process.exit(1);
                }
            });
        };

        process.once("SIGINT", shutdown);
        process.once("SIGTERM", shutdown);

    } catch (error) {
        console.error("CloudBox startup failed:", error.message);

        if (processingWorker) {
            await processingWorker.close().catch(() => {});
        }

        await redis.quit().catch(() => {});
        await mongoose.disconnect().catch(() => {});

        process.exit(1);
    }
};

startServer();
