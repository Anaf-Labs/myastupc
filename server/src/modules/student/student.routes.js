import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getAllDevice, getDeviceEvent, reportDevice, updateNameDevice } from "./controller/device.controller.js";
import { getStudentProfile } from "./controller/student.controller.js";

const router = Router();

router.get("/", requirePermission(), getStudentProfile);

router.get("/device", requirePermission("VIEW_OWN_DEVICE"), getAllDevice);
router.patch("/device", requirePermission("UPDATE_DEVICE"), updateNameDevice);
router.post("/device/report", requirePermission("REPORT_DEVICE"), reportDevice);
router.get("/device/event/:serialNumber", requirePermission("VIEW_OWN_EVENT_HISTORY"), getDeviceEvent);

export default router;