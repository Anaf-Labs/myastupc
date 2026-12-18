import { getAllDeviceService } from "../services/get-device.service.js";
import { getDeviceEventService } from "../services/get-events.service.js";
import { reportDeviceService } from "../services/report-device.service.js";
import { updateNameDeviceService } from "../services/update-device.service.js";
import { ReportDeviceSchema, SerialNumberSchema, UpdateNameSchema } from "../validators/student.validators.js";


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

export const reportDevice = async (req, res, next) => {
    const user = req.user;

    const { status, serial_number:serialNumber } = ReportDeviceSchema.parse(req.body);

    const report = await reportDeviceService({user, serialNumber, status});

    res.status(200).json(report);
};

export const getDeviceEvent = async (req, res, next) => {
    const user = req.user;

    const { serial_number:serialNumber } = SerialNumberSchema.parse({serial_number:req.params.serialNumber});

    const events = await getDeviceEventService({user, serialNumber});

    res.status(200).json(events);
};