import { Router } from "express";
import loanController from "../controllers/loan.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";
import {
  validateCreateLoan,
  validateUpdateLoanStatus,
} from "../validators/loan.validator";
import { ROLES } from "../utils/constants";

const router = Router();

// All loan routes require authentication
router.use(authenticate);

// User & Admin: create loan request
router.post("/", validate(validateCreateLoan), loanController.create);

// User: view personal loans
router.get("/my-loans", loanController.getMyLoans);

// User: view personal fines
router.get("/fines", loanController.getFines);

// Specific loan details (owner or admin)
router.get("/:id", loanController.getById);

// Admin only: view all loans
router.get("/", authorize(ROLES.ADMIN), loanController.getAll);

// Admin only: approve / change loan status
router.put(
  "/:id/status",
  authorize(ROLES.ADMIN),
  validate(validateUpdateLoanStatus),
  loanController.updateStatus
);

// Admin only: return books and apply condition/fines
router.post("/:id/return", authorize(ROLES.ADMIN), loanController.returnBooks);

// Admin only: mark fine as paid
router.put("/fines/:id/pay", authorize(ROLES.ADMIN), loanController.payFine);

export default router;
