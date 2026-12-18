import { Router } from "express";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { getAllDevice } from "./controller/device.controller.js";

const router = Router();

router.get("/device", requirePermission("VIEW_OWN_DEVICE"), getAllDevice);

export default router;