import { registerDeviceService } from "../services/device-service/device-registeration.service.js";
import { getDeviceService } from "../services/device-service/get-device.service.js";
import { getEventHistoryService } from "../services/event-service/get-event-history.service.js";
import { getStudentService } from "../services/student-service/get-student.service.js";
import { registerStudentService } from "../services/student-service/student-registeration.service.js";
import { RegisterDeviceSchema, RegisterStudentSchema, YearAndMonthSchema } from "../validators/admin.schema.js";

export const getStudent = async (req, res, next) => {
    const user = req.user;

    const studetns = await getStudentService();

    res.status(200).json(studetns);
};

export const registerStudent = async (req, res, next) => {
    const user = req.user;
    // add student code here if included
    const { id:studentId, email:studentEmail, name:studentName, phone:studentPhone, gender:studentGender, section:studentSection, department:studentDepartment } = RegisterStudentSchema.parse(req.body);

    const registerService = await registerStudentService({user, studentId, studentEmail, studentName, studentCode: null, studentPhone, studentGender, studentSection, studentDepartment});

    res.status(201).json(registerService);
};

export const getDevice = async (req, res, next) => {
    const user = req.user;

    const devices = await getDeviceService({user});

    res.status(200).json(devices);
};

export const registerDevice = async (req, res, next) => {
    const user = req.user;

    const { id:studentId, model, name, serialNumber } = RegisterDeviceSchema.parse(req.body);

    const register = await registerDeviceService({user, studentId, model, name, serialNumber});

    res.status(201).json(register);
};

export const getEventHistory = async (req, res, next) => {
    const user = req.user;

    const { year, month, limit } = YearAndMonthSchema.parse({...req.params, limit: req.query.limit||null});

    const events = await getEventHistoryService({user, year, month, limit});

    res.status(200).json(events);
};