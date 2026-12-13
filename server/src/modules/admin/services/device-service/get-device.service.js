import pool from "../../../../database/postgres.db.js";
import { GetAllDeviceModel } from "../../models/device.models.js";


export const getDeviceService = async () => {
    const devices = await GetAllDeviceModel({});
    const safeDevices = [];
    for (const device of devices) {
        const { id:userId, clerk_id:userClerkId, deleted_at:userDeletedAt, ...safeUser} = device.user;
        const { id:studentId, created_by_:studentCreatedBy, deleted_at:studentDeletedAt, ...safeStudent } = device.student;
        const { id:deviceId, created_by_:deviceCreatedBy, deleted_at: deviceDeletedAt, ...safeDevice } = device.device;
        safeDevices.push({user: safeUser, student: safeStudent, device: safeDevice});
    };
    return {
        success: true,
        message: "All devices.",
        data: {
            count: safeDevices.length,
            devices: safeDevices,
        },
    };
};