import { Router } from "express";
import userController from "../controllers/user.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { ROLES } from "../utils/constants";

const router = Router();

// All user management routes require admin privileges
router.use(authenticate, authorize(ROLES.ADMIN));

router.get("/", userController.getAll);
router.get("/:id", userController.getById);
router.put("/:id", userController.update);
router.put("/:id/status", userController.updateStatus);
router.put("/:id/role", userController.updateRole);

export default router;
