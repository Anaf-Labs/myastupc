import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetDeviceModel, GetEventsModel } from "../models/guard.model.js";


export const getEventHistoryService = async ({user}) => {
    const client = await pool.connect();
    
    try {
        const events = await GetEventsModel({db:client, userId:user.system.id});

        const safeReturn = [];

        for (const e of events) {
            const { user, student, device } = await GetDeviceModel({db:client, id:e.device_});
            const { id:userId, clerk_id, deleted_at:userDeletedAt, ...safeUser } = user;
            const { id:studentId, created_by_:studentCreatedBy, deleted_at:studentDeletedAt, ...safeStudent } = student;
            const { id:deviceId, created_by_:deviceCreatedBy, deleted_at:deviceDeletedAt, ...safeDevice } = device;
            const { id:eventId, device_, created_by_:eventCreatedBy, ...safeEvent } = e;
            safeReturn.push(
                {
                    user:safeUser,
                    student:safeStudent,
                    device:safeDevice,
                    event:safeEvent,
                }
            );
        };

        return {
            success: true,
            message: "Guard event history",
            data: safeReturn
        };

    } catch (error) {
        console.error("Error:", error.errors || error);
    
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.status || 400);
    } finally {
        client.release();
    };
};