import { z } from "zod";

export const createProjectSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Project name is required")
            .max(100, "Project name cannot exceed 100 characters"),

        description: z.string()
            .optional()
    })
});

export const updateProjectSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Project name cannot be empty")
            .max(100, "Project name cannot exceed 100 characters")
            .optional(),

        description: z.string()
            .optional()
    }).refine(
        data =>
            data.name !== undefined ||
            data.description !== undefined,
        "At least one project field is required"
    )
});