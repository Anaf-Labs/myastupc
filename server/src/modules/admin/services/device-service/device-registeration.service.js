import pool from "../../../../database/postgres.db.js";
import { AppError } from "../../../../utils/appError.js";
import { CreateDeviceModel, GetDeviceModel } from "../../models/device.models.js";
import { GetStudentModel } from "../../models/student.models.js";


export const registerDeviceService = async ({user, studentId, model, name, serialNumber}) => {
    const client = await pool.connect();

    try {

        const student = (await GetStudentModel({db:client, studentId})).student;
        if (!student)
            throw new Error("No student profile found with the given student ID.");
        
        const deviceExist = await GetDeviceModel({db:client, serialNumber});
        if (deviceExist)
            throw new Error("This device is already occupied by other person.");

        await client.query(`BEGIN`);

        const createDevice = await createDeviceService({client, profileId:student.profile_id, name, model, serialNumber, createdBy:user.system.id});

        await client.query(`COMMIT`);

        return {
            success: true,
            message: "Device registered success.",
        };

    } catch(error) {
        await client.query(`ROLLBACK`);
        
        console.error("Error:", error.errors || error);
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.status || 400);
    } finally {
        client.release();
    };
};

export const createDeviceService = async ({client, profileId, model, name, serialNumber, createdBy}) => {
    const create = await CreateDeviceModel({db:client, profileId, model, name, serialNumber, createdBy})
    return create;
};