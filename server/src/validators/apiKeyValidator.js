import { z } from "zod";

const permissionsSchema = z.array(
    z.enum([
        "files:read",
        "files:write",
        "files:delete",
        "buckets:read",
        "buckets:write"
    ])
)
.min(1, "Select at least one permission")
.refine(
    permissions => new Set(permissions).size === permissions.length,
    "Duplicate permissions are not allowed"
);

export const createAPIKeySchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "API key name is required")
            .max(50, "API key name cannot exceed 50 characters"),
        permissions: permissionsSchema.optional(),
        expiresAt: z.string().optional(),
        type: z.enum(["public", "secret"]).optional()
    })
});

export const updateAPIKeyPermissionsSchema = z.object({
    params: z.object({
        keyId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid API key ID")
    }),
    body: z.object({
        permissions: permissionsSchema
    })
});

export const apiKeyIdSchema = z.object({
    params: z.object({
        keyId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid API key ID")
    })
});