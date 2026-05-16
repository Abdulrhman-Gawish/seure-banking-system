import { Router } from "express";
import { authenticate } from "@secure-banking/shared";
import { authorise } from "@secure-banking/shared";
import { ROLES, validate, auditLog } from "@secure-banking/shared";
import { changeStatusSchema } from "../validators/admin.validator.js";
import * as userController from "../controllers/user.controller.js";

const router = Router();

router.use(authenticate, authorise(ROLES.ADMIN));

router.get("/", userController.getAllProfiles);

router.get("/:id", userController.getProfileById);

router.patch("/:id/status", validate(changeStatusSchema), auditLog("user.status.update"), userController.changeStatus);

export default router;
