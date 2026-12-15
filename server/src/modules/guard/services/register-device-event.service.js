import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetDeviceModel, GetEventTypeModel, RegisterDeviceEventModel } from "../models/guard.model.js";

export const registerDeviceEventService = async ({user, serialNumber, eventType}) => {
    const client = await pool.connect();

    try {
        const event = await GetEventTypeModel({db:client, event:eventType});
        if (!event)
            throw new Error("Invalid device event type.");
        const student = await GetDeviceModel({db:client, serialNumber});      
        if (!student)
            throw new Error("No device found with the given serial number.");
        
        const register = await RegisterDeviceEventModel({db:client, deviceId: student.device.id, creatorId:user.system.id, event:event.key});

        return {
            success: true,
            message: "Device event successfully registerd.",
            data: {
                event: event.key,
            },
        };

    } catch (error) {
        await client.query(`ROLLBACK`);
        console.error("Error:", error.errors || error);
    
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.status || 400);
    } finally {
        client.release();
    };
};