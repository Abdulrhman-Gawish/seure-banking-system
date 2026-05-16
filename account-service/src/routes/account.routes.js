import { Router } from "express";
import { 
  getMyAccount, 
  getAccountById, 
  updateStatus, 
  freezeAccount,
  getInternalAccount,
  updateBalance,
  getAllAccounts
} from "../controllers/account.controller.js";
import { auth, authorize, ROLES } from "@secure-banking/shared";
import { authenticateInternal, validate, auditLog } from "@secure-banking/shared";
import {
  accountIdParamSchema,
  freezeAccountSchema,
  updateBalanceSchema,
  updateStatusSchema,
} from "../validators/account.validator.js";

const router = Router();

// Internal routes are reachable only by trusted services on the private network.
router.get("/:id/internal", authenticateInternal, validate(accountIdParamSchema), getInternalAccount);
router.patch(
  "/:id/balance",
  authenticateInternal,
  validate(updateBalanceSchema),
  auditLog("account.balance.update"),
  updateBalance
);

// Public API routes require end-user authentication.
router.use(auth);

// User routes
router.get("/me", getMyAccount);

// Admin routes
router.get("/", authorize(ROLES.ADMIN), getAllAccounts);
router.get("/:id", authorize(ROLES.ADMIN), validate(accountIdParamSchema), getAccountById);
router.patch(
  "/:id/status",
  authorize(ROLES.ADMIN),
  validate(updateStatusSchema),
  auditLog("account.status.update"),
  updateStatus
);
router.post(
  "/:id/freeze",
  authorize(ROLES.ADMIN),
  validate(freezeAccountSchema),
  auditLog("account.freeze"),
  freezeAccount
);

export default router;
