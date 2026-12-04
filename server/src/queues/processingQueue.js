
import { Queue } from "bullmq";
import redis from "../config/redis.js";

const processingQueue = new Queue("processing", {
    connection: redis
});

processingQueue.on("error", (error) => {
    console.error("Processing queue error:", error.message);
});

export default processingQueue;
