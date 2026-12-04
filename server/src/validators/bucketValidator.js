import { z } from "zod";

export const createBucketSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Bucket name is required"),

        description: z.string()
            .optional(),

        isPublic: z.boolean()
            .optional()
    })
});

export const updateBucketSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Bucket name cannot be empty")
            .optional(),

        description: z.string()
            .optional(),

        isPublic: z.boolean()
            .optional()
    }).refine(
        data =>
            data.name !== undefined ||
            data.description !== undefined ||
            data.isPublic !== undefined,
        "At least one bucket field is required"
    )
});