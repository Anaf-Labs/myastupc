import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetDeviceModel, GetStudentModel, UpdateDeviceNameModel } from "../models/student.models.js";

export const updateNameDeviceService = async ({user, serialNumber, name}) => {
    const client = await pool.connect();
    try {
        const student = await GetStudentModel({db:client, userId:user.system.id});
        if (!student)
            throw new Error("No student found. Invalid account.");
        const device = await GetDeviceModel({db:client, serialNumber});
        if (!device||!device.device||device.device.student_!==student.id)
            throw new Error("No device found with the give serial number for the current student account.");

        const update = await UpdateDeviceNameModel({db:client, id:device.device.id, name});

        return {
            success: true,
            message: "Device name updated.",
            data: {
                old_name: device.device.name||null,
                new_name: name,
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