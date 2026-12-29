import { Router } from "express";
import bookController from "../controllers/book.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";
import {
  validateCreateBook,
  validateUpdateBook,
} from "../validators/book.validator";
import { ROLES } from "../utils/constants";

const router = Router();

// Public: view books
router.get("/", bookController.getAll);
router.get("/:id", bookController.getById);

// Authenticated users: reviews & reservations
router.post("/:id/reviews", authenticate, bookController.addReview);
router.post("/:id/reservations", authenticate, bookController.reserveBook);

// Admin only: create, update, delete books
router.post(
  "/",
  authenticate,
  authorize(ROLES.ADMIN),
  validate(validateCreateBook),
  bookController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  validate(validateUpdateBook),
  bookController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  bookController.delete
);

export default router;
