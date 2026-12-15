import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getDevice } from "./controller/guard.controller.js";

const router = Router();

router.get("/device/:serialNumber", requirePermission("VIEW_DEVICE"), getDevice);

export default router;