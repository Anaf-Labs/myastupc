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
    CLERK_PUBLISHABLE_KEY: z.string("MISSING CLERK_PUBLISHABLE_KEY.").startsWith("pk_", "INVALID CLERK_PUBLISHABLE_KEY."),
    CLERK_SECRET_KEY: z.string("MISSING CLERK_SECRET_KEY.").startsWith("sk_", "INVALID CLERK_SECRET_KEY."),
    RESEND_API: z.string("MISSING RESEND_API").startsWith("re_", "INVALID RESEND_API"),
});