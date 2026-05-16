import * as transactionService from "../services/transaction.service.js";
import { sendSuccess, MSG } from "@secure-banking/shared";

// ── POST /transactions/transfer ───────────────────────────────────────
export const transfer = async (req, res, next) => {
  try {
    const { senderAccountId, receiverAccountId, amount } = req.body;
    const userId = req.user.id;

    const result = await transactionService.transfer({
      senderAccountId,
      receiverAccountId,
      amount,
      userId,
    });

    return sendSuccess(res, 201, MSG.TRANSFER_SUCCESS, result);
  } catch (err) {
    next(err);
  }
};

// ── POST /transactions/deposit ────────────────────────────────────────
export const deposit = async (req, res, next) => {
  try {
    const { accountId, amount } = req.body;
    const userId = req.user.id;

    const result = await transactionService.deposit({ accountId, amount, userId });

    return sendSuccess(res, 201, MSG.DEPOSIT_SUCCESS, result);
  } catch (err) {
    next(err);
  }
};

// ── POST /transactions/withdraw ───────────────────────────────────────
export const withdraw = async (req, res, next) => {
  try {
    const { accountId, amount } = req.body;
    const userId = req.user.id;

    const result = await transactionService.withdraw({ accountId, amount, userId });

    return sendSuccess(res, 201, MSG.WITHDRAW_SUCCESS, result);
  } catch (err) {
    next(err);
  }
};

// ── GET /transactions/:accountId ─────────────────────────
export const getHistory = async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const userId = req.user.id;
    const page  = req.validated?.query?.page ?? 1;
    const limit = req.validated?.query?.limit ?? 20;

    const result = await transactionService.getHistory({
      accountId,
      userId,
      page,
      limit,
    });

    return sendSuccess(res, 200, "Transaction history retrieved successfully", result);
  } catch (err) {
    next(err);
  }
};

// GET /transactions/admin/logs
export const getAdminLogs = async (req, res, next) => {
  try {
    const page = req.validated?.query?.page ?? 1;
    const limit = req.validated?.query?.limit ?? 50;
    const status = req.validated?.query?.status;
    const type = req.validated?.query?.type;

    const result = await transactionService.getAdminLogs({
      page,
      limit,
      status,
      type,
    });

    return sendSuccess(res, 200, "Transaction logs retrieved successfully", result);
  } catch (err) {
    next(err);
  }
};
