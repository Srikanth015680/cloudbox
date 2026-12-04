import { z } from "zod";

const userIdSchema = z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID");

export const userIdParamSchema = z.object({
    params: z.object({
        userId: userIdSchema
    })
});