import { env } from "../config/env.js";
import { ZodError } from "zod";

export const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Something went wrong, try again.";

    // 1. Zod Validation Errors
    if (err instanceof ZodError) {
        statusCode = 400;
        message = Object.values(err.flatten().fieldErrors)[0]?.[0] || "Validation error";
    }

    // 2. Postgres/Database Errors (e.g., Unique Constraint)
    else if (err.code === "23505") {
        statusCode = 400;
        message = "Duplicate entry found in the database.";
    }

    // 3. Resend API Errors
    // Resend errors often come with a 'name' (e.g., 'rate_limit_exceeded')
    else if (err.name && (err.name.includes("Resend") || err.name === "rate_limit_exceeded")) {
        statusCode = err.status || 400;
        message = err.message || "Email service error";
    }

    // 4. Clerk Authentication Errors
    else if (err?.clerkTraceId || err?.code === "api_response_error") {
        statusCode = err.status || 400;
        message = err.errors?.[0]?.message || err.longMessage || "Clerk API error";
    }

    // 5. Native JSON Syntax Errors
    else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        statusCode = 400;
        message = "Invalid JSON payload";
    }

    // Logging in Production vs Development
    if (env.NODE_ENV === "development") {
        console.error("🔥 ERROR LOG:", {
            name: err.name,
            message: err.message,
            stack: err.stack,
            fullError: err
        });
    } else {
        // In production, consider using a logger like Pino or Winston
        console.error(`🔥 ERROR: ${message} | Code: ${err.code || 'N/A'}`);
    }

    res.status(statusCode).json({
        success: false,
        message,
        statusCode,
        ...(env.NODE_ENV === "development" && { 
            stack: err.stack,
            details: err.details || err 
        }),
    });
};