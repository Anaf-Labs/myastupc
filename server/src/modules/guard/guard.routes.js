import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getDevice, registerDeviceEvent } from "./controller/guard.controller.js";

const router = Router();

router.get("/device/:serialNumber", requirePermission("VIEW_DEVICE"), getDevice);
router.post("/device/:serialNumber", requirePermission("REGISTER_DEVICE_EVENT"), registerDeviceEvent);

export default router;