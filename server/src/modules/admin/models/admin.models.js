import pool from "../../../database/postgres.db.js";

export const GetUser = ({clerkId}) => {

};

export const GetStudentModel = async ({db=pool, clerkId, studentId, studentCode, studentEmail}) => {
    if (clerkId)
        return (await db.query(`
            SELECT s.*, u.* 
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE u.clerk_id = $1 AND s.deleted_at is NULL;
        `, [clerkId])).rows[0];
    
    if (studentId)
        return (await db.query(`
            SELECT s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE s.student_id = $1 AND s.deleted_at IS NULL;
        `, [studentId])).rows[0];

    if (studentCode)
        return (await db.query(`
            SELECT s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE s.student_code = $1 AND s.deleted_at IS NULL;
        `, [studentCode])).rows[0];
    
    if (studentEmail)
        return (await db.query(`
            SELECT s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE s.email = $1 AND s.deleted_at IS NULL;
        `)).rows[0];
};