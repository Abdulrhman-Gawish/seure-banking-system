import { Router } from "express";
import { auth, authorize, ROLES, validate } from "@secure-banking/shared";
import {
  adminLogsSchema,
  depositSchema,
  historySchema,
  transferSchema,
  withdrawSchema,
} from "../validators/transaction.validator.js";
import * as controller from "../controllers/transaction.controller.js";

const router = Router();

// All routes require a valid JWT
router.use(auth);

// ── Transactions ─────────────────────────────────────────

router.post("/transfer", validate(transferSchema), controller.transfer);
router.post("/deposit", validate(depositSchema), controller.deposit);
router.post("/withdraw", validate(withdrawSchema), controller.withdraw);
router.get("/admin/logs", authorize(ROLES.ADMIN), validate(adminLogsSchema), controller.getAdminLogs);
router.get("/:accountId", validate(historySchema), controller.getHistory);

export default router;
