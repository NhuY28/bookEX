import { Router } from "express";
import uploadController from "../controllers/upload.controller";
import authenticate from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { ROLES } from "../utils/constants";

const router = Router();

// Admin only: signed params for direct browser-to-Cloudinary upload
router.get(
  "/signature",
  authenticate,
  authorize(ROLES.ADMIN),
  uploadController.getSignature
);

export default router;
