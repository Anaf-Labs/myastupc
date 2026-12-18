import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js"; 
import { checkRole, getDevice } from "./controller/guest.controller.js";

const router = Router();

router.get("/check-role", requirePermission(), checkRole);

router.get("/device/:serialNumber", getDevice);

export default router;