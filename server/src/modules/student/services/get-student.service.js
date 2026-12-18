import { GetStudentModel } from "../models/student.models.js";


export const getStudentProfileService = async ({user}) => {
    const student = await GetStudentModel({userId:user.system.id});
    const { id, user_, created_by_, deleted_at, ...safeStudent } = student;

    safeStudent["name"] = user.system.name;
    safeStudent["phone"] = user.system.phone;
    safeStudent["role"] = user.system.role;
    safeStudent["email"] = user.system.email;
    safeStudent["img"] = user.system.img;
    
    return {
        success: true,
        message: "Student profile",
        data: safeStudent,
    };
};