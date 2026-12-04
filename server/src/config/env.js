
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

    PORT: z.coerce.number().default(5000),

    FRONTEND_URL: z.string().default("http://localhost:5173"),

    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),

    JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must contain at least 32 characters"),

    JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must contain at least 32 characters"),

    // Redis Cloud
    REDIS_HOST: z.string().min(1, "REDIS_HOST is required"),

    REDIS_PORT: z.coerce.number().default(6379),

    REDIS_USERNAME: z.string().default("default"),

    REDIS_PASSWORD: z.string().min(1, "REDIS_PASSWORD is required"),

    REDIS_TLS: z.enum(["true", "false"]).default("true"),

    // Email
    RESEND_API_KEY: z.string().optional(),

    EMAIL_FROM: z.string().default("CloudBox <onboarding@resend.dev>"),

    // Storage
    STORAGE_ROOT: z.string().default("./storage-data")
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment variables:");
    console.error(result.error.flatten().fieldErrors);

    process.exit(1);
}

const env = result.data;

export default env;
