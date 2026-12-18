import pool from "../../../database/postgres.db.js";

export const GetStudentModel = async ({db=pool, userId}) => {
    const request = await db.query(`
        SELECT *
        FROM app.student_profiles
        WHERE user_ = $1 AND deleted_at IS NULL;    
    `, [userId]);
    
    return request.rows[0];
};

export const GetDeviceModel = async ({db=pool, studentId, serialNumber}) => {
    if (studentId) {
        const request = await db.query(`
            SELECT *
            FROM app.devices
            WHERE student_ = $1 AND deleted_at IS NULL
            ORDER BY created_at DESC;
        `, [studentId]);

        if (request.rows) {
            return {
                device: request.rows,
                findBy: "studentId",
            };
        };
    };

    if (serialNumber) {
        const request = await db.query(`
            SELECT *
            FROM app.devices
            WHERE serial_number = $1 AND deleted_at IS NULL;    
        `, [serialNumber]);
        
        if (request.rows[0]) {
            return {
                device: request.rows[0],
                findBy: "serialNumber",
            };
        };
    };

    return null;
};

export const GetDeviceEventsModel = async ({db=pool, deviceId}) => {
    const request = await db.query(`
        SELECT *
        FROM app.events
        WHERE device_ = $1
        ORDER BY created_at DESC;
    `, [deviceId]);
    return request.rows;
};

export const UpdateDeviceNameModel = async ({db=pool, name, id}) => {
    const request = await db.query(`
        UPDATE app.devices
        SET name = $1, updated_at = NOW()
        WHERE id = $2 AND deleted_at IS NULL
        RETURNING *;
    `, [name, id]);

    return request.rows[0];
};

export const ReportDeviceModel = async ({db=pool, id, isLost}) => {
    const request = await db.query(`
        UPDATE app.devices
        SET lost = $1, updated_at = NOW()
        WHERE id = $2 AND deleted_at IS NULL
        RETURNING *;    
    `, [isLost, id]);

    return request.rows[0];
};