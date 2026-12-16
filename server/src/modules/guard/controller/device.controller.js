import { getDeviceService } from "../services/get-device.service.js";
import { SerialNumberSchema } from "../validators/guard.validator.js";


export const getDevice = async (req, res, next) => {
    const user = req.user;
    const { serial_number:serialNumber } = SerialNumberSchema.parse({serial_number:req.params.serialNumber});

    const device = await getDeviceService({user, serialNumber});

    res.status(200).json(device);
};