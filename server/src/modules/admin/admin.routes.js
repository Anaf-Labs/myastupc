import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getStudent, registerStudent } from "./controller/student.controller.js";
import { getDevice, registerDevice } from "./controller/device.controller.js";
import { getDeviceEventHistory, getEventHistory } from "./controller/event.controller.js";

const router = Router();

router.get("/student", requirePermission("VIEW_STUDENT"), getStudent);
router.post("/student", requirePermission("REGISTER_STUDENT"), registerStudent);

router.get("/device", requirePermission("VIEW_DEVICE"), getDevice);
router.post("/device", requirePermission("REGISTER_DEVICE"), registerDevice);

router.get("/event/device/:serialNumber", requirePermission("VIEW_ALL_EVENT_HISTORY"), getDeviceEventHistory);
router.get("/event/:year/:month", requirePermission("VIEW_ALL_EVENT_HISTORY"), getEventHistory);

export default router;