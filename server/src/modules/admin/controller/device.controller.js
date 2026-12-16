import { registerDeviceService } from "../services/device-service/device-registeration.service.js";
import { getDeviceService } from "../services/device-service/get-device.service.js";
import { RegisterDeviceSchema } from "../validators/admin.schema.js";


export const getDevice = async (req, res, next) => {
    const user = req.user;

    const devices = await getDeviceService({user});

    res.status(200).json(devices);
};

export const registerDevice = async (req, res, next) => {
    const user = req.user;

    const { id:studentId, model, name, serialNumber } = RegisterDeviceSchema.parse(req.body);

    const register = await registerDeviceService({user, studentId, model, name, serialNumber});

    res.status(201).json(register);
};