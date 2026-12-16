import pool from "../../../database/postgres.db.js";

export const GetUserModel = async ({db=pool, clerkId, id}) => {
    if (clerkId) {
        const user = await db.query(`
            SELECT *
            FROM app.users
            WHERE clerk_id = $1 AND deleted_at IS NULL;     
        `, [clerkId]);
        return {
            user: user.rows[0],
            findBy: "clerkId",
        };
    };

    if (id) {
        const user = await db.query(`
            SELECT *
            FROM app.users
            WHERE id = $1 AND deleted_at IS NULL;    
        `, [id]);
        return {
            user: user.rows[0],
            findBy: "id",
        };
    };
    return null;
};

export const GetAllStudentsModel = async ({db=pool}) => {
    const request = await db.query(`
        SELECT s.id AS profile_id, s.*, u.*
        FROM app.student_profiles s
        JOIN app.users u
        ON u.id = s.user_
        WHERE s.deleted_at IS NULL
        ORDER BY s.created_at DESC;    
    `);
    return request.rows;
};

export const GetStudentModel = async ({db=pool, clerkId, id, studentId, studentCode, studentEmail}) => {
    if (clerkId) {
        const student = await db.query(`
            SELECT s.id AS profile_id, s.*, u.* 
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE u.clerk_id = $1 AND s.deleted_at is NULL;
        `, [clerkId]);

        if (student.rows[0])
            return {
                student: student.rows[0], 
                findBy: "clerkId",
            };
    };

    if (id) {
        const student = await db.query(`
            SELECT s.id AS profile_id, s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE s.id = $1 AND s.deleted_at IS NULL;    
        `, [id]);

        if (student.rows[0])
            return {
                student: student.rows[0],
                findBy: "id",
            };
    }
    
    if (studentId) {
        const student = await db.query(`
            SELECT s.id AS profile_id, s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE s.student_id = $1 AND s.deleted_at IS NULL;
        `, [studentId]);
        
        if (student.rows[0])
            return {
                student: student.rows[0],
                findBy: "studentId",
            };
    };

    if (studentCode) {
        const student = await db.query(`
            SELECT s.id AS profile_id, s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE s.student_code = $1 AND s.deleted_at IS NULL;
        `, [studentCode]);

        if (student.rows[0])
            return {
                student: student.rows[0],
                findBy: "studentCode",
            };
    };
    
    if (studentEmail) {
        const student = await db.query(`
            SELECT s.id AS profile_id, s.*, u.*
            FROM app.student_profiles s
            JOIN app.users u
            ON u.id = s.user_
            WHERE u.email = $1 AND s.deleted_at IS NULL;
        `, [studentEmail]);

        if (student.rows[0])
            return {
                student: student.rows[0],
                findBy: "studentEmail",
            };
    };

    return null;
};

export const CreateUserModel = async ({db=pool, clerkId, role, name, email, gender, phone}) => {
    const request = await db.query(`
        INSERT INTO app.users
        (clerk_id, role, name, email, gender, phone)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;    
    `, [clerkId, role, name, email, gender, phone]);
    return request.rows[0];
};

export const CreateStudentProfileModel = async ({db=pool, userId, studentId, studentCode, section, department, createrId}) => {
    const request = await db.query(`
        INSERT INTO app.student_profiles
        (user_, student_id, student_code, section, department, created_by_)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;    
    `, [userId, studentId, studentCode, section, department, createrId]);
    return request.rows[0];
};

export const GetDepartmentsModel = async ({db=pool}) => {
    const request = await db.query(`
        SELECT *
        FROM app.departments;    
    `);
    return request.rows;
};