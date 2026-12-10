import { z } from "zod";

export const EnvSchema = z.object({
    NODE_ENV: z.enum(["development", "production"], "INVALID NODE_ENV."),
    PORT: z.coerce
            .number()
            .int()
            .min(1)
            .max(65535)
            .default(3001),
    DATABASE_URL: z.string("INVALID DATABASE_URL."),
    FRONTEND: z.url("INVALID FRONTEND URL."),
})