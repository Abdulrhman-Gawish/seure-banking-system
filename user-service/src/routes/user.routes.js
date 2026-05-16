import { Router } from "express";
import { authenticate, authorize, ROLES, validate } from "@secure-banking/shared";
import * as userController from "../controllers/user.controller.js";
import { updateProfileSchema } from "../validators/profile.validator.js";
import { secureUpload } from "../middlewares/secure-upload.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/profile", userController.getProfile);
router.put("/profile", validate(updateProfileSchema), userController.updateProfile);
router.post("/profile/kyc-document", secureUpload.single("document"), userController.uploadKycDocument);

// Admin routes
router.get("/:userId/profile", authorize(ROLES.ADMIN), userController.getProfileById);

export default router;
