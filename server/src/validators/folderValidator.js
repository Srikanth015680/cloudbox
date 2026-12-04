
import { z } from "zod";

export const createFolderSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Folder name is required")
            .max(100, "Folder name cannot exceed 100 characters"),

        parentId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid parent folder ID")
            .nullable()
            .optional()
    })
});

export const renameFolderSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "New folder name is required")
            .max(100, "Folder name cannot exceed 100 characters")
    })
});
