
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import env from "./config/env.js";
import swaggerSpec from "./config/swagger.js";

// Middleware
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";
import errorHandler from "./middleware/errorMiddleware.js";
import notFound from "./middleware/notFoundMiddleware.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import passwordRoutes from "./routes/passwordRoutes.js";
import bucketRoutes from "./routes/bucketRoutes.js";
import objectRoutes from "./routes/objectRoutes.js";
import folderRoutes from "./routes/folderRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import apiKeyRoutes from "./routes/apiKeyRoutes.js";
import usageRoutes from "./routes/usageRoutes.js";
import transformationRoutes from "./routes/transformationRoutes.js";
import processingJobRoutes from "./routes/processingJobRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import auditLogRoutes from "./routes/auditLogRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import uploadSessionRoutes from "./routes/uploadSessionRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";

const app = express();

// Security
app.use(helmet());

// CORS configuration
const allowedOrigins = [
    env.FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:8081"
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true
}));

// Request parsing
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CloudBox API is running",
        environment: env.NODE_ENV
    });
});

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// General API rate limiter
app.use("/api", apiLimiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/password", passwordRoutes);
app.use("/api/buckets", bucketRoutes);
app.use("/api/objects", objectRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/api-keys", apiKeyRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/transformations", transformationRoutes);
app.use("/api/processing-jobs", processingJobRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/upload-sessions", uploadSessionRoutes);
app.use("/api/delivery", deliveryRoutes);

// Handle unknown routes
app.use(notFound);

// Handle application errors
app.use(errorHandler);

export default app;
