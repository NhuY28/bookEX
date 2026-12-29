import { Router } from "express";
import categoryController from "../controllers/category.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { ROLES } from "../utils/constants";

const router = Router();

// Public: view categories
router.get("/", categoryController.getAll);
router.get("/:id", categoryController.getById);

// Admin only: create, update, delete
router.post(
  "/",
  authenticate,
  authorize(ROLES.ADMIN),
  categoryController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  categoryController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  categoryController.delete
);

export default router;
