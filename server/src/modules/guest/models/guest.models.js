import pool from "../../../database/postgres.db.js";

export const GetDeviceModel = async ({db=pool, serialNumber}) => {
    const request = await db.query(`
        SELECT *
        FROM app.devices
        WHERE serial_number = $1 AND deleted_at IS NULL;    
    `, [serialNumber]);
    
    return request.rows[0];
};

export const GetStudentModel = async ({db=pool, id}) => {
    const request = await db.query(`
        SELECT *
        FROM app.student_profiles    
        WHERE id = $1 AND deleted_at IS NULL;
    `, [id]);
    
    return request.rows[0];
};

export const GetUserModel = async ({db=pool, id}) => {
    const request = await db.query(`
        SELECT *
        FROM app.users
        WHERE id = $1 AND deleted_at IS NULL;    
    `, [id]);

    return request.rows[0];
};