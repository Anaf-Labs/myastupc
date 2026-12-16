import { getDeviceEventHistoryService, getEventHistoryService } from "../services/event-service/get-event-history.service.js";
import { SerialNumberScehma, YearAndMonthSchema } from "../validators/admin.schema.js";


export const getEventHistory = async (req, res, next) => {
    const user = req.user;

    const { year, month, limit } = YearAndMonthSchema.parse({...req.params, limit: req.query.limit||null});

    const events = await getEventHistoryService({user, year, month, limit});

    res.status(200).json(events);
};

export const getDeviceEventHistory = async (req, res, next) => {
    const user = req.user;
    
    const { serial_number:serialNumber } = SerialNumberScehma.parse({serial_number:req.params.serialNumber});

    const event = await getDeviceEventHistoryService({user, serialNumber});

    res.status(200).json(event);

};