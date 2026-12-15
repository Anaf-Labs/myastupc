import { GetDeviceModel } from "../models/guard.model.js";


export const getDeviceService = async ({user, serialNumber}) => {
    const device = await GetDeviceModel({serialNumber});
    
    const sDevice = {};
    if (device) {
        const { id:userId, clerk_id, deleted_at:userDeletedAt, ...safeUser } = device.user;
        const { id:studentId, created_by_:studentCreatedBy, deleted_at:studentDeletedAt, ...safeStudent } = device.student;
        const { id:deviceId, created_by_:deviceCreatedBy, deleted_at:deviceDeletedAt, ...safeDevice } = device.device;
        sDevice["user"] = safeUser;
        sDevice["student"] = safeStudent;
        sDevice["device"] = safeDevice;
    };
    
    return {
        success: true,
        message: "Get device by serial number.",
        data: {
            student: device ? sDevice : null,
        },
    };
};