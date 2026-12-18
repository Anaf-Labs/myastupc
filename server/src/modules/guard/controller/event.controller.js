import { getEventHistoryService } from "../services/get-events.service.js";
import { registerDeviceEventService } from "../services/register-device-event.service.js";
import { DeviceEventSchema, SerialNumberSchema } from "../validators/guard.validator.js";

export const registerDeviceEvent = async (req, res, next) => {
    const user = req.user;
    const { serial_number:serialNumber } = SerialNumberSchema.parse({serial_number:req.params.serialNumber});
    const { event:eventType } = DeviceEventSchema.parse(req.body);
    
    const register = await registerDeviceEventService({user, serialNumber, eventType});

    res.status(201).json(register);
};

export const getEventHistory = async (req, res, next) => {
    const user = req.user;

    const events = await getEventHistoryService({user});

    res.status(200).json(events)
};