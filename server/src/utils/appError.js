

export class AppError extends Error {
    constructor(message, statusCode, options = {}) {
        super(message);

        this.statusCode = statusCode || 500;
        this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
        
        this.isOperational = true;
        this.details = options.details || null;

        Error.captureStackTrace(this, this.constructor);
    };
};