import { env } from "../../../config/env.js";
import pool from "../../../database/postgres.db.js";
import { AppError } from "../../../utils/appError.js";
import { sendEmailService } from "../../../utils/email.js";
import { CreateStudentProfileModel, CreateUserModel, GetStudentModel } from "../models/student.models.js";
import { clerkClient } from "@clerk/express";
import crypto from "crypto";


export const registerStudentService = async ({user, studentId, studentEmail, studentName, studentCode, studentPhone, studentGender, studentSection, studentDepartment}) => {
    const client = await pool.connect();
    let isClerkUserCreated=false;

    try {

        await client.query('BEGIN');

        await checkStudentExistService({client, studentId, studentEmail, studentCode});

        const generateRandomPassword = crypto.randomBytes(4).toString("hex");
        const sanitizeStudenUsername = studentId.trim().toLowerCase().replace(/\//g, "_");

        const clerkUser = await createClerkUserService({name:studentName, username:sanitizeStudenUsername, email:[studentEmail], password:generateRandomPassword, id:studentId, role:"student"});
        isClerkUserCreated = clerkUser.id;

        const createUser = await createUserService({client, clerkId:clerkUser.id, name:studentName, email:studentEmail, gender:studentGender, phone:studentPhone, role:"STUDENT"});

        const createStudentProfile = await createStudentProfileService({client, userId:createUser.id, studentId, studentCode, section:studentSection, department:studentDepartment, createrId:user.system.id});

        await client.query('COMMIT');

        isClerkUserCreated = false;

        const sendEmail = await sendEmailService({
            to: studentEmail,
            path: "student-welcome",
            subject: "Welcome to MyASTUPC.",
            data: {
                FULL_NAME: studentName,
                USERNAME: sanitizeStudenUsername,
                DEFAULT_PASSWORD: generateRandomPassword,
                LOGIN_URL: env.FRONTEND,
                STUDENT_ID: studentId,
                STUDENT_CODE: studentCode,
                STUDENT_SECTION: studentSection,
                DEPARTMENT: studentDepartment,
                GENDER: studentGender,
                EMAIL: studentEmail,
                PHONE: studentPhone,
                REGISTERED_ON: createStudentProfile.created_at,
            },
        });

        return {
            success: true,
            message: "Student registeration success.",
        };
        
    } catch (error) {
        if (isClerkUserCreated)
            clerkClient.users.deleteUser(isClerkUserCreated);

        await client.query(`ROLLBACK`);
        console.error("Clerk/Service Error:", error.errors || error);
    
        const message = error.errors?.[0]?.longMessage || error.message;
        throw new AppError(message, error.status || 400);
    } finally {
        client.release();
    };
};

export const checkStudentExistService = async ({client, studentId, studentEmail, studentCode}) => {
    const studentExist = await GetStudentModel({db:client, studentId, studentEmail, studentCode});

    if (studentExist) {
        if (studentExist.findBy==="studentId")
            throw new Error("Student ID already existed.", 400);
        else if (studentExist.findBy==="studentCode")
            throw new Error("Student code already existed", 400);
        else if (studentExist.findBy==="studentEmail")
            throw new Error("This email is already linked to a student.", 400);
        else
            throw new Error("Student data already existed.", 400);
    };
};

export const createClerkUserService = async ({name, username, email, password, id, role}) => {
    const createClerkUser = await clerkClient.users.createUser({
        firstName: name,
        username,
        emailAddress: email,
        password,
        publicMetadata: {
            id,
            role,
        },
    });
    return createClerkUser;
};

export const createUserService = async ({client, clerkId, role, name, email, gender, phone}) => {
    const create = await CreateUserModel({db:client, clerkId:clerkId, role, name, email, gender, phone});
    return create;
};

export const createStudentProfileService = async ({client, userId, studentId, studentCode, section, department, createrId}) => {
    const create = await CreateStudentProfileModel({db:client, userId, studentId, studentCode, section, department, createrId});
    return create;
};