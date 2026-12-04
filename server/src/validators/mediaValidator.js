import { z } from "zod";

const objectIdSchema = z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid object ID");

const paramsSchema = z.object({
    objectId: objectIdSchema
});

const widthSchema = z.number()
    .int()
    .min(1, "Width must be between 1 and 5000")
    .max(5000, "Width must be between 1 and 5000");

const heightSchema = z.number()
    .int()
    .min(1, "Height must be between 1 and 5000")
    .max(5000, "Height must be between 1 and 5000");

const qualitySchema = z.number()
    .int()
    .min(1, "Quality must be between 1 and 100")
    .max(100, "Quality must be between 1 and 100");

export const resizeImageSchema = z.object({
    params: paramsSchema,
    body: z.object({
        width: widthSchema.optional(),
        height: heightSchema.optional()
    }).refine(
        data => data.width !== undefined || data.height !== undefined,
        "Width or height is required"
    )
});

export const compressImageSchema = z.object({
    params: paramsSchema,
    body: z.object({
        quality: qualitySchema.optional()
    })
});

export const convertImageSchema = z.object({
    params: paramsSchema,
    body: z.object({
        format: z.enum(["jpeg", "png", "webp", "avif"]).optional(),
        quality: qualitySchema.optional()
    })
});

export const cropImageSchema = z.object({
    params: paramsSchema,
    body: z.object({
        width: widthSchema,
        height: heightSchema
    })
});

export const thumbnailSchema = z.object({
    params: paramsSchema,
    body: z.object({
        width: widthSchema.optional(),
        height: heightSchema.optional()
    })
});

export const transformationHistorySchema = z.object({
    params: paramsSchema
});