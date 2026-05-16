import { db } from "../config/db.js";
import * as accountClient from "../clients/account.client.js";
import * as userClient from "../clients/user.client.js";
import { publishTransactionEvent } from "../messaging/publisher.js";
import { TRANSACTION_TYPES, TRANSACTION_STATUS, logger } from "@secure-banking/shared";

const resolveUserEmail = async (authUserId, role) => {
  if (!authUserId) return null;

  try {
    const user = await userClient.getUserById(authUserId);
    return user?.email ?? null;
  } catch (error) {
    logger.warn(`Failed to resolve ${role} email for authUserId=${authUserId}: ${error.message}`);
    return null;
  }
};

// ═══════════════════════════════════════════════════════════
//  TRANSFER  →  sender → receiver
// ═══════════════════════════════════════════════════════════

export const transfer = async ({
  senderAccountId,
  receiverAccountId,
  amount,
  userId,
}) => {
  const normalizedAmount = Number(amount);
  const [senderAccount, receiverAccount] = await Promise.all([
    accountClient.getAccount(senderAccountId),
    accountClient.getAccount(receiverAccountId),
  ]);

  accountClient.assertOwnership(senderAccount, userId);
  accountClient.assertNotLocked(senderAccount, "Sender account");
  accountClient.assertNotLocked(receiverAccount, "Receiver account");
  accountClient.assertSufficientBalance(senderAccount, normalizedAmount);

  const transaction = await db.transaction.create({
    data: {
      senderAccountId: senderAccount.id,
      receiverAccountId: receiverAccount.id,
      amount: normalizedAmount,
      type: TRANSACTION_TYPES.TRANSFER,
      status: TRANSACTION_STATUS.PENDING,
    },
  });

  try {
    // 1. Debit Sender
    await accountClient.debitAccount(senderAccount.id, normalizedAmount);
  } catch (err) {
    await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.FAILED },
    });
    throw err;
  }

  try {
    // 2. Credit Receiver
    await accountClient.creditAccount(receiverAccount.id, normalizedAmount);

    const completed = await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.COMPLETED },
    });

    const senderEmail = await resolveUserEmail(senderAccount.authUserId, "sender");
    const receiverEmail = await resolveUserEmail(receiverAccount.authUserId, "receiver");

    await publishTransactionEvent({
      type: TRANSACTION_TYPES.TRANSFER,
      transactionId: completed.id,
      amount: normalizedAmount.toString(),
      status: TRANSACTION_STATUS.COMPLETED,
      senderAccountId: senderAccount.id,
      receiverAccountId: receiverAccount.id,
      senderEmail,
      receiverEmail,
      createdAt: completed.createdAt,
    });

    return completed;
  } catch (err) {
    logger.error(`Transfer failed at credit stage. Rolling back debit for account ${senderAccountId}`);
    // Rollback: Refund sender
    try {
      await accountClient.creditAccount(senderAccount.id, normalizedAmount);
    } catch (rollbackErr) {
      logger.error(`CRITICAL: Rollback failed for account ${senderAccountId}: ${rollbackErr.message}`);
      // In a real system, this would go to a DLQ or manual intervention queue
    }

    await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.FAILED },
    });
    throw err;
  }
};

// ═══════════════════════════════════════════════════════════
//  DEPOSIT  →  external → account
// ═══════════════════════════════════════════════════════════

export const deposit = async ({ accountId, amount, userId }) => {
  const normalizedAmount = Number(amount);
  const account = await accountClient.getAccount(accountId);

  accountClient.assertOwnership(account, userId);
  accountClient.assertNotLocked(account);

  const transaction = await db.transaction.create({
    data: {
      receiverAccountId: account.id,
      senderAccountId: null,
      amount: normalizedAmount,
      type: TRANSACTION_TYPES.DEPOSIT,
      status: TRANSACTION_STATUS.PENDING,
    },
  });

  try {
    await accountClient.creditAccount(account.id, normalizedAmount);

    const completed = await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.COMPLETED },
    });

    const receiverEmail = await resolveUserEmail(account.authUserId, "receiver");

    await publishTransactionEvent({
      type: TRANSACTION_TYPES.DEPOSIT,
      transactionId: completed.id,
      amount: normalizedAmount.toString(),
      status: TRANSACTION_STATUS.COMPLETED,
      receiverEmail,
      accountId: account.id,
      createdAt: completed.createdAt,
    });

    return completed;
  } catch (err) {
    await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.FAILED },
    });
    throw err;
  }
};

// ═══════════════════════════════════════════════════════════
//  WITHDRAW  →  account → external
// ═══════════════════════════════════════════════════════════

export const withdraw = async ({ accountId, amount, userId }) => {
  const normalizedAmount = Number(amount);
  const account = await accountClient.getAccount(accountId);

  accountClient.assertOwnership(account, userId);
  accountClient.assertNotLocked(account);
  accountClient.assertSufficientBalance(account, normalizedAmount);

  const transaction = await db.transaction.create({
    data: {
      senderAccountId: account.id,
      receiverAccountId: null,
      amount: normalizedAmount,
      type: TRANSACTION_TYPES.WITHDRAW,
      status: TRANSACTION_STATUS.PENDING,
    },
  });

  try {
    await accountClient.debitAccount(account.id, normalizedAmount);

    const completed = await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.COMPLETED },
    });

    const senderEmail = await resolveUserEmail(account.authUserId, "sender");

    await publishTransactionEvent({
      type: TRANSACTION_TYPES.WITHDRAW,
      transactionId: completed.id,
      amount: normalizedAmount.toString(),
      status: TRANSACTION_STATUS.COMPLETED,
      senderEmail,
      accountId: account.id,
      createdAt: completed.createdAt,
    });

    return completed;
  } catch (err) {
    await db.transaction.update({
      where: { id: transaction.id },
      data: { status: TRANSACTION_STATUS.FAILED },
    });
    throw err;
  }
};

// ═══════════════════════════════════════════════════════════
//  HISTORY  →  list transactions for an account
// ═══════════════════════════════════════════════════════════

export const getHistory = async ({ accountId, userId, page = 1, limit = 20 }) => {
  const account = await accountClient.getAccount(accountId);
  accountClient.assertOwnership(account, userId);

  const skip = (page - 1) * limit;

  const [transactions, total] = await db.$transaction([
    db.transaction.findMany({
      where: {
        OR: [{ senderAccountId: account.id }, { receiverAccountId: account.id }],
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.transaction.count({
      where: {
        OR: [{ senderAccountId: account.id }, { receiverAccountId: account.id }],
      },
    }),
  ]);

  return {
    data: transactions,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAdminLogs = async ({ page = 1, limit = 50, status, type }) => {
  const skip = (page - 1) * limit;
  const where = {
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
  };

  const [transactions, total] = await db.$transaction([
    db.transaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.transaction.count({ where }),
  ]);

  return {
    data: transactions,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
