import axios from "axios";
import { createError, MSG, logger } from "@secure-banking/shared";
import { env } from "../config/env.js";

const accountApi = axios.create({
  baseURL: env.ACCOUNT_SERVICE_URL,
  timeout: 5000,
  headers: {
    "x-internal-service": "transaction-service",
    "x-internal-service-key": env.INTERNAL_SERVICE_KEY,
  },
});

// ── Helpers ──────────────────────────────────────────────

export const getAccount = async (accountId) => {
  try {
    const { data } = await accountApi.get(`/accounts/${accountId}/internal`);
    return data;
  } catch (err) {
    if (err.response?.status === 404) {
      throw createError(`Account ${accountId} not found`, 404);
    }
    logger.error(`Account service error: ${err.message}`);
    throw createError("Account Service unreachable", 503);
  }
};

export const assertOwnership = (account, userId) => {
  if (account.userId !== userId && account.authUserId !== userId) {
    throw createError(MSG.FORBIDDEN, 403);
  }
};

export const assertNotLocked = (account, label = "Account") => {
  if (account.status !== "ACTIVE") {
    throw createError(`${label} must be ACTIVE before it can perform transactions`, 403);
  }
};

export const assertSufficientBalance = (account, amount) => {
  if (parseFloat(account.balance) < parseFloat(amount)) {
    throw createError(MSG.INSUFFICIENT_BALANCE, 400);
  }
};

export const debitAccount = async (accountId, amount) => {
  try {
    await accountApi.patch(`/accounts/${accountId}/balance`, {
      operation: "debit",
      amount: parseFloat(amount),
    });
  } catch (err) {
    logger.error(`Failed to debit account ${accountId}: ${err.message}`);
    throw createError(`Failed to debit account ${accountId}`, 500);
  }
};

export const creditAccount = async (accountId, amount) => {
  try {
    await accountApi.patch(`/accounts/${accountId}/balance`, {
      operation: "credit",
      amount: parseFloat(amount),
    });
  } catch (err) {
    logger.error(`Failed to credit account ${accountId}: ${err.message}`);
    throw createError(`Failed to credit account ${accountId}`, 500);
  }
};
