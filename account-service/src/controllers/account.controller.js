import * as accountService from "../services/account.service.js";
import { sendSuccess, createError } from "@secure-banking/shared";

export const getMyAccount = async (req, res, next) => {
  try {
    const account = await accountService.getOrCreateAccountByUserId(req.user.id);
    if (!account) {
      throw createError("Account not found", 404);
    }
    sendSuccess(res, 200, "Account retrieved successfully", account);
  } catch (error) {
    next(error);
  }
};

export const getAccountById = async (req, res, next) => {
  try {
    const account = await accountService.getAccountById(req.params.id);
    if (!account) {
      throw createError("Account not found", 404);
    }
    sendSuccess(res, 200, "Account retrieved successfully", account);
  } catch (error) {
    next(error);
  }
};

export const getInternalAccount = async (req, res, next) => {
  try {
    const account = await accountService.getAccountById(req.params.id);
    if (!account) {
      throw createError("Account not found", 404);
    }
    // Return full details including authUserId for internal services
    res.json(account); 
  } catch (error) {
    next(error);
  }
};

export const updateBalance = async (req, res, next) => {
  try {
    const { operation, amount } = req.body;
    const account = await accountService.updateBalance(req.params.id, operation, amount);
    sendSuccess(res, 200, `Balance updated successfully`, account);
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    const account = await accountService.updateAccountStatus(
      req.params.id, 
      status, 
      reason, 
      `ADMIN:${req.user.id}`
    );
    sendSuccess(res, 200, `Account status updated to ${status}`, account);
  } catch (error) {
    next(error);
  }
};

export const getAllAccounts = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filters = status ? { status } : {};
    const accounts = await accountService.getAllAccounts(filters);
    sendSuccess(res, 200, "Accounts retrieved successfully", accounts);
  } catch (error) {
    next(error);
  }
};

export const freezeAccount = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const account = await accountService.updateAccountStatus(
      req.params.id, 
      "FROZEN", 
      reason, 
      `ADMIN:${req.user.id}`
    );
    sendSuccess(res, 200, "Account frozen successfully", account);
  } catch (error) {
    next(error);
  }
};
