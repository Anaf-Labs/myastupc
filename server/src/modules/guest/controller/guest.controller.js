import { checkRoleService } from "../services/check-role.service.js";

export const checkRole = async (req, res, next) => {
    const user = req.user;

    const check = await checkRoleService({user});

    res.status(200).json(check);
};