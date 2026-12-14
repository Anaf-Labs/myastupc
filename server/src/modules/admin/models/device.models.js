import pool from "../../../database/postgres.db.js";


export const GetDeviceModel = async ({db=pool, profileId, serialNumber, rollNo}) => {
    if (profileId) {
        const device = await db.query(`
            SELECT *
            FROM app.devices
            WHERE student_ = $1 AND deleted_at IS NULL;    
        `, [profileId]);

        if (device.rows)
            return {
                device:device.rows,
                findBy: "profileId",
            };
    };
    
    if (serialNumber) {
        const device = await db.query(`
            SELECT *
            FROM app.devices
            WHERE serial_number = $1 AND deleted_at IS NULL;
        `, [serialNumber]);
        
        if (device.rows[0])
            return {
                device:device.rows[0],
                findBy: "serialNumber",
            };
    };

    if (rollNo) {
        const device = await db.query(`
            SELECT *
            FROM app.devices
            WHERE roll_no = $1 AND deleted_at IS NULL;    
        `, [rollNo]);

        if (device.rows[0])
            return {
                device:device.rows[0],
                findBy: "rollNo",
            };
    };
    
    return null;
};

export const GetAllDeviceModel = async ({db=pool}) => {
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
        WHERE d.deleted_at IS NULL
        ORDER BY d.created_at DESC;
    `);
    return request.rows;
};

export const CreateDeviceModel = async ({db=pool, profileId, model, name, serialNumber, createdBy}) => {
    const request = await db.query(`
        INSERT INTO app.devices (student_, model, name, serial_number, created_by_)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *; 
    `, [profileId, model, name, serialNumber, createdBy]);
    return request.rows[0];
};