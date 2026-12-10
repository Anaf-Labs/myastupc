import { clerkClient, getAuth } from "@clerk/express";
import { AppError } from "../utils/appError.js";
import { GetAuthUserModel, GetUserPermissionsModel } from "./auth.models.js";

export const requirePermission = (allowedPermission) => {
    return async (req, res, next) => {
        const { userId } = getAuth(req);

        if (!userId)
            throw new AppError("Unautorized", 401);

        const user = await clerkClient.users.getUser(userId);

        if (!user)
            throw new AppError("Unknown user", 403);

        // get user
        const getUser = await GetAuthUserModel({clerkId:userId});

        if (allowedPermission) {
            if (!getUser)
                throw new AppError("You have no permission to access this page.", 403);
            const permissions = await GetUserPermissionsModel({role:getUser.role});
            
            let giveAccess=false;
            for (const p of permissions) {
                if (p.permission===allowedPermission)
                    giveAccess=true;
            };

            if (!giveAccess)
                throw new AppError("Forbidden", 403);
        };

        req.user = {
            clerk: user,
            system: getUser,
        };
        next();
    };
};