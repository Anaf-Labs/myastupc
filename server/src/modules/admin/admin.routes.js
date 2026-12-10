import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { registerDevice, registerStudent } from "./controller/student.controller.js";

const router = Router();

router.post("/register-student", requirePermission("REGISTER_STUDENT"), registerStudent);
router.post("/register-device", requirePermission("REGISTER_DEVICE"), registerDevice);

export default router;