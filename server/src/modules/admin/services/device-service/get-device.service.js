import pool from "../../../../database/postgres.db.js";
import { GetAllDeviceModel } from "../../models/device.models.js";
import { GetUserModel } from "../../models/student.models.js";


export const getDeviceService = async ({user}) => {
    const client = await pool.connect();
    const devices = await GetAllDeviceModel({db:client});
    const safeDevices = [];
    for (const device of devices) {
        const { id:userId, clerk_id:userClerkId, deleted_at:userDeletedAt, ...safeUser} = device.user;
        const { id:studentId, created_by_:studentCreatedBy, deleted_at:studentDeletedAt, ...safeStudent } = device.student;
        const { id:deviceId, created_by_:deviceCreatedBy, deleted_at: deviceDeletedAt, ...safeDevice } = device.device;
        const creator = (await GetUserModel({db:client, id:deviceCreatedBy})).user;
        safeDevices.push({user: safeUser, student: safeStudent, device: {...safeDevice, created_by: creator.name}});
    };

    client.release();
    return {
        success: true,
        message: "All devices.",
        data: {
            count: safeDevices.length,
            devices: safeDevices,
        },
    };
};