import { clerkClient, getAuth } from "@clerk/express";
import { AppError } from "../utils/appError.js";
import { GetAuthUser } from "./auth.models.js";

export const requireRole = (allowedRole) => {
    return async (req, res, next) => {
        const { userId } = getAuth(req);

        if (!userId)
            throw new AppError("Unautorized", 401);

        const user = await clerkClient.users.getUser(userId);

        if (!user)
            throw new AppError("Unknown user", 403);

        // get user
        const getUser = await GetAuthUser({clerkId:userId});

        if (allowedRole) {
            if (!getUser)
                throw new AppError("You have no permission to access this page.", 403);
            if (getUser.role!==allowedRole)
                throw new AppError("Forbidden", 403);
        };

        req.user = user;
        next();
    };
};