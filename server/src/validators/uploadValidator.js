import { z } from "zod";

const objectIdSchema = z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");

export const createUploadSessionSchema = z.object({
    params: z.object({
        bucketId: objectIdSchema
    }),
    body: z.object({
        fileName: z.string()
            .trim()
            .min(1, "File name is required"),

        mimeType: z.string()
            .trim()
            .min(1, "Invalid MIME type")
            .optional(),

        totalSize: z.number()
            .int()
            .min(1, "Invalid file size"),

        totalParts: z.number()
            .int()
            .min(1, "Invalid number of upload parts")
            .max(10000, "Maximum 10000 upload parts allowed")
    })
});

export const uploadPartSchema = z.object({
    params: z.object({
        sessionId: objectIdSchema,
        partNumber: z.string()
            .regex(/^[1-9]\d{0,3}$/, "Invalid part number")
            .refine(value => Number(value) <= 10000, "Invalid part number")
    })
});

export const uploadSessionIdSchema = z.object({
    params: z.object({
        sessionId: objectIdSchema
    })
});