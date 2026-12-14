import pool from "../../../../database/postgres.db.js";
import { GetDeviceModel } from "../../models/device.models.js";
import { GetAllStudentsModel, GetDepartmentsModel, GetUserModel } from "../../models/student.models.js";


export const getStudentService = async () => {
    const client = await pool.connect();
    const students = await GetAllStudentsModel({db:client});
    const departments = await GetDepartmentsModel({db:client});

    const safeStudents = [];
    for (const student of students) {
        const creator = (await GetUserModel({id:student.created_by_})).user;
        const username = student.student_id.trim().toLowerCase().replace(/\//g, "_")
        const devices = (await GetDeviceModel({db:client, profileId:student.profile_id})).device;
        const safeDevices = [];
        for (const device of devices) {
            const { id:deviceId, deleted_at:deviceDeletedAt, student_:deviceStudentId, created_by_:deviceCreatedBy, ...safeD } = device;
            safeDevices.push(safeD);
        };
        const { profile_id, id, user_,  created_by_, deleted_at, clerk_id, ...safe} = student;
        safeStudents.push({...safe, username, created_by:creator.name, devices: safeDevices});
    };

    client.release();
    
    return {
        success: true,
        message: "All students.",
        data: {
            counts: safeStudents.length,
            students: safeStudents,
            departments,
        },
    };
};