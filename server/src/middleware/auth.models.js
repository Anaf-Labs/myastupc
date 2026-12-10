import pool from "../database/postgres.db.js";

export const GetAuthUser = async ({clerkId}) => {
    const user = (await pool.query(`
        SELECT *
        FROM app.users
        WHERE clerk_id = $1 AND deleted_at IS NULL;
    `, [clerkId])).rows[0];
    return user;
};