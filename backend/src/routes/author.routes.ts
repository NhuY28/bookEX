import { Router } from "express";
import authorController from "../controllers/author.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { ROLES } from "../utils/constants";

const router = Router();

// Public: view authors
router.get("/", authorController.getAll);
router.get("/:id", authorController.getById);

// Admin only: create, update, delete
router.post("/", authenticate, authorize(ROLES.ADMIN), authorController.create);
router.put("/:id", authenticate, authorize(ROLES.ADMIN), authorController.update);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  authorController.delete
);

export default router;
