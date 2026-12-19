import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetDeviceModel, GetStudentModel, GetUserModel } from "../models/guest.models.js";


export const getDeviceService = async ({serialNumber}) => {
    const client = await pool.connect();

    try {
        const device = await GetDeviceModel({db:client, serialNumber});
        if (!device)
            throw new AppError("Device not found.", 404);
        const student = await GetStudentModel({db:client, id:device.student_});
        const user = await GetUserModel({db:client, id:student.user_});

        return {
            success: true,
            message: "Student device",
            data: {
                student: { name:user.name, student_id:student.student_id, department:student.department, img:user.img },
                device: { name:device.name||device.model, serial_number:device.serial_number, roll_no:device.roll_no, lost:device.lost, model: device.model },
            },
        };

    } catch (error) {
        console.error("Error:", error.errors || error);
    
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.statusCode || error.status || 400);
    } finally {
        client.release();
    };
};