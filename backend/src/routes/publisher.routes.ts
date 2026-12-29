import { Router } from "express";
import publisherController from "../controllers/publisher.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { ROLES } from "../utils/constants";

const router = Router();

// Public: view publishers
router.get("/", publisherController.getAll);
router.get("/:id", publisherController.getById);

// Admin only: create, update, delete
router.post(
  "/",
  authenticate,
  authorize(ROLES.ADMIN),
  publisherController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  publisherController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  publisherController.delete
);

export default router;
