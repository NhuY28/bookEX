import { Router } from "express";
import authController from "../controllers/auth.controller";
import authenticate from "../middlewares/auth.middleware";
import validate from "../middlewares/validate.middleware";
import {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateUpdateProfile,
} from "../validators/auth.validator";

const router = Router();

router.post("/register", validate(validateRegister), authController.register);

router.post("/login", validate(validateLogin), authController.login);

router.get("/me", authenticate, authController.getProfile);
router.get("/profile", authenticate, authController.getProfile);

router.put(
  "/profile",
  authenticate,
  validate(validateUpdateProfile),
  authController.updateProfile
);

router.post(
  "/change-password",
  authenticate,
  validate(validateChangePassword),
  authController.changePassword
);

router.post("/logout", authenticate, authController.logout);

export default router;
