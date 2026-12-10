import { Router } from "express";
import { requireRole } from "../../middleware/auth.middleware.js";
import { registerStudent } from "./controller/admin.controller.js";

const router = Router();

router.post("/register-student", registerStudent);

export default router;