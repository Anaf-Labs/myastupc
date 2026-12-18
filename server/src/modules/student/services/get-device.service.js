import { GetDeviceEventsModel, GetDeviceModel, GetStudentModel } from "../models/student.models.js";
import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";

export const getAllDeviceService = async ({user}) => {
    const client = await pool.connect();

    try {
        const student = await GetStudentModel({db:client, userId:user.system.id});
        if (!student)
            throw new Error("No student found. Invalid account.");

        const devices = (await GetDeviceModel({studentId:student.id})).device;
        
        const safeDevice = [];
        for (const d of devices) {
            const lastEvent = (await GetDeviceEventsModel({db:client, deviceId:d.id}))[0];
            const { id, deleted_at, student_, created_by_, ...safeD } = d;
            safeDevice.push({...safeD, last_event:lastEvent?.event||null});
        };

        return {
            success: true,
            message: "Student devices.",
            data: {
                count: safeDevice.length,
                devices: safeDevice,
            },
        };
        
    } catch (error) {
            console.error("Error:", error.errors || error);
    
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.status || 400);
    } finally {
        client.release();
    };
};