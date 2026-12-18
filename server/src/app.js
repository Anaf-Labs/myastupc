import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import { env } from "./config/env.js";
import { AppError } from "./utils/appError.js";
import { preventPollution, securityHeader } from "./middleware/security.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

// MODULES
import adminRouter from "./modules/admin/admin.routes.js";
import guardRouter from "./modules/guard/guard.routes.js";
import guestRouter from "./modules/guest/guest.routes.js";
import studentRouter from "./modules/student/student.routes.js";


const app = express();
const PORT = env.PORT;

app.use(cors({
    origin: [env.FRONTEND],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "ngrok-skip-browser-warning"],
    credentials: true,
}));
app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(securityHeader);
app.use(preventPollution);

app.use(clerkMiddleware());

app.get("/api/v1/health", async (req, res, next) => {
    return res.status(200).json({
        success: true,
        message: "Server OK.",
    });
});

app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/guard", guardRouter);
app.use("/api/v1/guest", guestRouter);
app.use("/api/v1/student", studentRouter);

app.get("/favicon.ico", (req, res, next) => res.status(200).end());

app.use((req, res, next) => {
    throw new AppError(`Route ${req.originalUrl} not found.`, 404);
});

app.use(errorHandler);

app.listen(PORT, () => {
    console.log("SERVER RUNNING ON PORT:",PORT);
});