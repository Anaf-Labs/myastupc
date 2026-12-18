import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetDeviceEventsModel, GetDeviceModel, GetStudentModel } from "../models/student.models.js";


export const getDeviceEventService = async ({user, serialNumber}) => {
    const client = await pool.connect();

    try {
        const student = await GetStudentModel({db:client, userId:user.system.id});
        if (!student)
            throw new Error("No student found. Invalid account.");
        const device = await GetDeviceModel({db:client, serialNumber});
        if (!device||!device.device||device.device.student_!==student.id)
            throw new Error("No device found with the give serial number for the current student account.");

        const events = await GetDeviceEventsModel({db:client, deviceId:device.device.id});
        const safeE = [];

        for (const e of events) {
            const { id, device_, created_by_, ...safeEvent } = e;
            safeE.push(safeEvent);
        };

        return {
            success: true, 
            message: "Device events",
            data: safeE,
        };

    } catch (error) {
        console.error("Error:", error.errors || error);
    
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.status || 400);
    } finally {
        client.release();
    };
};