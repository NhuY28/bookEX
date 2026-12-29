import { Router } from "express";
import dashboardController from "../controllers/dashboard.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { ROLES } from "../utils/constants";

const router = Router();

// Dashboard metrics for admins
router.get(
  "/stats",
  authenticate,
  authorize(ROLES.ADMIN),
  dashboardController.getStats
);

export default router;
