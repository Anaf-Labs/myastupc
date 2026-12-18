import { getAllDeviceService } from "../services/get-device.service.js";
import { updateNameDeviceService } from "../services/update-device.service.js";
import { UpdateNameSchema } from "../validators/student.validators.js";


export const getAllDevice = async (req, res, next) => {
    const user = req.user;

    const devices = await getAllDeviceService({user});

    res.status(200).json(devices);
};

export const updateNameDevice = async (req, res, next) => {
    const user = req.user;

    const { name:newName, serial_number:serialNumber } = UpdateNameSchema.parse(req.body);
    
    const update = await updateNameDeviceService({user, name:newName, serialNumber});

    res.status(200).json(update);
};