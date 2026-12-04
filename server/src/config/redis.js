
import Redis from "ioredis";
import env from "./env.js";

const redis = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    username: env.REDIS_USERNAME,
    password: env.REDIS_PASSWORD,
    tls: env.REDIS_TLS === "true" ? {} : undefined,
    maxRetriesPerRequest: null
});

redis.on("connect", () => {
    console.log("Redis connected successfully");
});

redis.on("ready", () => {
    console.log("Redis is ready to use");
});

redis.on("error", (error) => {
    console.error("Redis connection error:", error.message);
});

export default redis;
