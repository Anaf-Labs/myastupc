import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getDevice, getStudent, registerDevice, registerStudent } from "./controller/student.controller.js";

const router = Router();

router.get("/student", requirePermission("VIEW_STUDENT"), getStudent);
router.post("/student", requirePermission("REGISTER_STUDENT"), registerStudent);

router.get("/device", requirePermission("VIEW_DEVICE"), getDevice);
router.post("/device", requirePermission("REGISTER_DEVICE"), registerDevice);

export default router;