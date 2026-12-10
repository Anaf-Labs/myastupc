import { registerStudentService } from "../services/admin.service.js";
import { RegisterStudentSchema } from "../validators/admin.schema.js";


export const registerStudent = async (req, res, next) => {
    const user = req.user;
    const { id:studentId, email:studentEmail, name:studentName, phone:studentPhone, gender:studentGender, department:studentDepartment } = RegisterStudentSchema.parse(req.body);

    const registerService = await registerStudentService({studentId, studentEmail, studentName, studentPhone, studentGender, studentDepartment});

};