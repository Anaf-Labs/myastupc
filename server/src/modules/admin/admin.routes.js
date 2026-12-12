import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { registerDevice, registerStudent } from "./controller/student.controller.js";

const router = Router();

router.post("/student", requirePermission("REGISTER_STUDENT"), registerStudent);
router.post("/device", requirePermission("REGISTER_DEVICE"), registerDevice);

export default router;