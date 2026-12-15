import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js"; 
import { checkRole } from "./controller/guest.controller.js";

const router = Router();

router.get("/check-role", requirePermission(), checkRole);

export default router;