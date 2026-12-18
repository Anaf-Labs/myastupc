import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getDevice } from "./controller/device.controller.js";
import { getEventHistory, registerDeviceEvent } from "./controller/event.controller.js";

const router = Router();

router.get("/device/:serialNumber", requirePermission("VIEW_DEVICE"), getDevice);

router.get("/event", requirePermission("VIEW_OWN_EVENT_HISTORY"), getEventHistory)
router.post("/event/device/:serialNumber", requirePermission("REGISTER_DEVICE_EVENT"), registerDeviceEvent);

export default router;