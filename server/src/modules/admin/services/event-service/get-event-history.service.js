import pool from "../../../../database/postgres.db.js";
import { AppError } from "../../../../utils/appError.js";
import { GetEventHistoryModel } from "../../models/event.models.js";
import { GetUserModel } from "../../models/student.models.js";


export const getEventHistoryService = async ({user, year, month, limit=null}) => {
    const client = await pool.connect();

    try {
        const events = await GetEventHistoryModel({db:client, year, month, limit});
        const sEvents = [];

        for (const e of events) {
            const { user, student, device, event } = e;
            const { id:userId, clerk_id, deleted_at:userDeletedAt, ...safeUser } = user;
            const { id:studentId, created_by_:studentCreatedBy, deleted_at:studentDeletedAt, ...safeStudent } = student;
            const { id:deviceId, created_by_:deviceCreatedBy, deleted_at:deviceDeletedAt, ...safeDevice } = device;
            const { device_:eventDeviceId, created_by_:eventCreatedBy, ...safeEvent } = event;
            const eventCreator = (await GetUserModel({db:client, id:eventCreatedBy})).user;
            sEvents.push({user:safeUser, student:safeStudent, device:safeDevice, event:{...safeEvent, created_by:eventCreator.name}});
        };

        return {
            success: true,
            message: `Event history`,
            data: {
                year,
                month,
                count: sEvents.length,
                events: sEvents,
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