import { getAllDeviceService } from "../services/get-device.service.js";


export const getAllDevice = async (req, res, next) => {
    const user = req.user;

    const devices = await getAllDeviceService({user});

    res.status(200).json(devices);
};