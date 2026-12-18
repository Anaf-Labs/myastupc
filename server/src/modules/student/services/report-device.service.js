import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetDeviceModel, GetStudentModel, ReportDeviceModel } from "../models/student.models.js";


export const reportDeviceService = async ({user, serialNumber, status}) => {
    const client = await pool.connect();

    try {
        const student = await GetStudentModel({db:client, userId:user.system.id});
        if (!student)
            throw new Error("No student found. Invalid account.");
        const device = await GetDeviceModel({db:client, serialNumber});
        if (!device||!device.device||device.device.student_!==student.id)
            throw new Error("No device found with the give serial number for the current student account.");

        const isLost = status === "LOST";

        const report = await ReportDeviceModel({db:client, id:device.device.id, isLost});

        return {
            success: true,
            message: `Device reported ${isLost ? "Lost" : "Found"}`,
            data: {
                serial_number: serialNumber,
                status: isLost ? "LOST" : "FOUND",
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