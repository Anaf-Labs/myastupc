import { getStudentProfileService } from "../services/get-student.service.js";


export const getStudentProfile = async (req, res, next) => {
    const user = req.user;

    const student = await getStudentProfileService({user});

    res.status(200).json(student);
};