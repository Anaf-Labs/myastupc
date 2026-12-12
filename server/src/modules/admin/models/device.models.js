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

export const CreateDeviceModel = async ({db=pool, profileId, model, name, serialNumber, createdBy}) => {
    const request = await db.query(`
        INSERT INTO app.devices (student_, model, name, serial_number, created_by_)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *; 
    `, [profileId, model, name, serialNumber, createdBy]);
    return request.rows[0];
};