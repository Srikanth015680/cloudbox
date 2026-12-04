import { z } from "zod";

export const uploadObjectSchema = z.object({
    body: z.object({
        folderId: z.string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid folder ID")
            .optional()
    })
});

export const updateObjectSchema = z.object({
    body: z.object({
        isPublic: z.boolean({
            error: "isPublic must be true or false"
        })
    })
});