import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getAllDevice, reportDevice, updateNameDevice } from "./controller/device.controller.js";

const router = Router();

router.get("/device", requirePermission("VIEW_OWN_DEVICE"), getAllDevice);
router.patch("/device", requirePermission("UPDATE_DEVICE"), updateNameDevice);
router.post("/device/report", requirePermission("REPORT_DEVICE"), reportDevice);

export default router;