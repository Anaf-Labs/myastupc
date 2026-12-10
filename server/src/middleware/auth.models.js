import pool from "../database/postgres.db.js";

export const GetAuthUserModel = async ({clerkId}) => {
    const user = (await pool.query(`
        SELECT *
        FROM app.users
        WHERE clerk_id = $1 AND deleted_at IS NULL;
    `, [clerkId])).rows[0];
    return user;
};

export const GetUserPermissionsModel = async ({role}) => {
    const permissions = await pool.query(`
        SELECT permission
        FROM app.role_permission
        WHERE role = $1;    
    `, [role]);
    return permissions.rows;
};