import pool from "../../../database/postgres.db.js";

export const GetDeviceModel = async ({db=pool, serialNumber, id}) => {
    if (serialNumber) {
        const request = await db.query(`
            SELECT
                json_build_object (
                    'id', u.id,
                    'clerk_id', u.clerk_id,
                    'role', u.role,
                    'name', u.name,
                    'email', u.email,
                    'gender', u.gender,
                    'phone', u.phone,
                    'img', u.img,
                    'created_at', u.created_at,
                    'updated_at', u.updated_at,
                    'deleted_at', u.deleted_at
                ) AS "user",
                json_build_object (
                    'id', s.id,
                    'student_id', s.student_id,
                    'student_code', s.student_code,
                    'section', s.section,
                    'department', s.department,
                    'created_by_', s.created_by_,
                    'created_at', s.created_at,
                    'updated_at', s.updated_at,
                    'deleted_at', s.deleted_at
                ) AS "student",
                json_build_object (
                    'id', d.id,
                    'model', d.model,
                    'name', d.name,
                    'serial_number', d.serial_number,
                    'img_1', d.img_1,
                    'img_2', d.img_2,
                    'img_3', d.img_3,
                    'lost', d.lost,
                    'roll_no', d.roll_no,
                    'created_by_', d.created_by_,
                    'created_at', d.created_at,
                    'updated_at', d.updated_at,
                    'deleted_at', d.deleted_at
                ) AS "device"
            FROM app.devices d
            JOIN app.student_profiles s
            ON d.student_ = s.id
            JOIN app.users u
            ON s.user_ = u.id
            WHERE d.serial_number = $1 AND d.deleted_at IS NULL;
        `, [serialNumber]);

        if (request.rows[0])
            return request.rows[0]
    };
    if (id) {
        const request = await db.query(`
            SELECT
                json_build_object (
                    'id', u.id,
                    'clerk_id', u.clerk_id,
                    'role', u.role,
                    'name', u.name,
                    'email', u.email,
                    'gender', u.gender,
                    'phone', u.phone,
                    'img', u.img,
                    'created_at', u.created_at,
                    'updated_at', u.updated_at,
                    'deleted_at', u.deleted_at
                ) AS "user",
                json_build_object (
                    'id', s.id,
                    'student_id', s.student_id,
                    'student_code', s.student_code,
                    'section', s.section,
                    'department', s.department,
                    'created_by_', s.created_by_,
                    'created_at', s.created_at,
                    'updated_at', s.updated_at,
                    'deleted_at', s.deleted_at
                ) AS "student",
                json_build_object (
                    'id', d.id,
                    'model', d.model,
                    'name', d.name,
                    'serial_number', d.serial_number,
                    'img_1', d.img_1,
                    'img_2', d.img_2,
                    'img_3', d.img_3,
                    'lost', d.lost,
                    'roll_no', d.roll_no,
                    'created_by_', d.created_by_,
                    'created_at', d.created_at,
                    'updated_at', d.updated_at,
                    'deleted_at', d.deleted_at
                ) AS "device"
            FROM app.devices d
            JOIN app.student_profiles s
            ON d.student_ = s.id
            JOIN app.users u
            ON s.user_ = u.id
            WHERE d.id = $1 AND d.deleted_at IS NULL;
        `, [id]);
        
        if (request.rows[0])
            return request.rows[0];
    };

    return null;
    
};

export const GetEventTypeModel = async ({db=pool, event}) => {
    const request = await db.query(`
        SELECT *
        FROM app.event_type
        WHERE key = $1;    
    `, [event]);
    return request.rows[0];
};

export const RegisterDeviceEventModel = async ({db=pool, deviceId, creatorId, event}) => {
    const request = await db.query(`
        INSERT INTO app.events (device_, event, created_by_)
        VALUES ($1, $2, $3)
        RETURNING *;    
    `, [deviceId, event, creatorId]);
    return request.rows[0];
};

export const GetEventsModel = async ({db=pool, userId}) => {
    const request = await db.query(`
        SELECT *
        FROM app.events
        WHERE created_by_ = $1
        ORDER BY created_at DESC;    
    `, [userId]);

    return request.rows;
};