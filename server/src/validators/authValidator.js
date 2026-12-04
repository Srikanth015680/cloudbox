
import { z } from "zod";

const emailSchema = z
    .string()
    .trim()
    .email("Please enter a valid email address");

export const registerSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(2, "Name must contain at least 2 characters")
            .max(50, "Name cannot exceed 50 characters"),

        email: emailSchema,

        password: z.string()
            .min(8, "Password must contain at least 8 characters"),

        role: z.enum(["user", "developer"]).default("user")
    })
});

export const loginSchema = z.object({
    body: z.object({
        email: emailSchema,
        password: z.string()
            .min(8, "Password is required")
    })
});

export const verifyEmailSchema = z.object({
    body: z.object({
        email: emailSchema,
        otp: z.string()
            .regex(/^\d{6}$/, "OTP must contain 6 digits")
    })
});

export const resendVerificationSchema = z.object({
    body: z.object({
        email: emailSchema
    })
});

export const updateProfileSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(2, "Name must contain at least 2 characters")
            .max(50, "Name cannot exceed 50 characters")
            .optional(),

        avatar: z.string()
            .trim()
            .optional()
    }).refine(
        data => data.name !== undefined || data.avatar !== undefined,
        "At least one profile field is required"
    )
});
