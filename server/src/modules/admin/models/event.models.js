import pool from "../../../database/postgres.db.js";

export const GetEventHistoryModel = async ({db=pool, year, month, limit}) => {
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
            ) AS "device",
            json_build_object (
                'id', e.id,
                'device_', e.device_,
                'event', e.event,
                'created_by_', e.created_by_,
                'created_at', e.created_at
            ) AS "event"
        FROM app.events e
        JOIN app.devices d
        ON e.device_ = d.id
        JOIN app.student_profiles s
        ON d.student_ = s.id
        JOIN app.users u
        ON s.user_ = u.id
        WHERE e.created_at >= make_date($1, $2, 1)
                AND e.created_at < make_date($1, $2, 1) + INTERVAL '1 month'
        ORDER BY e.created_at DESC
        LIMIT $3;
    `, [year, month, limit]);
    return request.rows;
};

export const GetDeviceEventHistoryModel = async ({db=pool, deviceId}) => {
    const request = await db.query(`
        SELECT *
        FROM app.events
        WHERE device_ = $1;
    `, [deviceId]);
    return request.rows;
};