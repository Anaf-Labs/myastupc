import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { registerStudent } from "./controller/student.controller.js";

const router = Router();

router.post("/register-student", requirePermission("REGISTER_STUDENT"), registerStudent);

export default router;