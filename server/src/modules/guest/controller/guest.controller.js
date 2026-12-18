import { checkRoleService } from "../services/check-role.service.js";
import { getDeviceService } from "../services/get-device.service.js";
import { serialNumberSchema } from "../validators/guest.validator.js";

export const checkRole = async (req, res, next) => {
    const user = req.user;

    const check = await checkRoleService({user});

    res.status(200).json(check);
};

export const getDevice = async (req, res, next) => {
    const { serial_number:serialNumber } = serialNumberSchema.parse({serial_number:req.params.serialNumber});

    const device = await getDeviceService({serialNumber});

    res.status(200).json(device);
};