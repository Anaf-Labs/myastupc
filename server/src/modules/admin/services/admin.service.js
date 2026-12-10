import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { GetStudentModel } from "../models/admin.models.js";


export const registerStudentService = async ({studentId, studentEmail, studentName, studentPhone, studentGender, studentDepartment}) => {
    const client = await pool.connect();
    
    try {
        const studentExist = await GetStudentModel({studentId});

        if (studentExist)
            throw new AppError("Student already existed.", 400);

        

        
    } catch (error) {
        await client.query(`ROLLBACK`);
        console.error(error.message);
        throw new AppError(error.message, 400);
    } finally {
        client.release();
    };
};