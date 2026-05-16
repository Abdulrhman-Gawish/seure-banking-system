import { prisma } from "../config/db.js";
import { createError, logger } from "@secure-banking/shared";
import { generateAccountNumber } from "../utils/account.generator.js";

/**
 * Creates a bank account when a user is created in Auth Service.
 * Implements idempotency using IdempotencyKey table.
 */
export async function createAccountFromEvent(userData) {
  const { id: authUserId } = userData;
  const idempotencyKey = `user.created:${authUserId}`;

  try {
    return await prisma.$transaction(async (tx) => {
      // 1. Check idempotency
      const existingKey = await tx.idempotencyKey.findUnique({
        where: { key: idempotencyKey }
      });

      if (existingKey) {
        logger.warn(`Event already processed: ${idempotencyKey}`);
        return null;
      }

      // 2. Generate unique account number
      const accountNumber = generateAccountNumber();

      // 3. Create bank account
      const account = await tx.bankAccount.create({
        data: {
          authUserId,
          accountNumber,
          status: "PENDING",
          balance: 0.00,
        },
        include: { auditLogs: { take: 5, orderBy: { timestamp: 'desc' } } }
      });

      // 4. Log audit trail
      await tx.accountAudit.create({
        data: {
          accountId: account.id,
          changeType: "ACCOUNT_CREATED",
          newValue: "PENDING",
          reason: "Automatic creation from user registration, awaiting admin review",
          performedBy: "SYSTEM"
        }
      });

      // 5. Mark event as processed
      await tx.idempotencyKey.create({
        data: { key: idempotencyKey }
      });

      logger.info(`✅ Bank account created for user ${authUserId}: ${accountNumber}`);
      return account;
    });
  } catch (err) {
    logger.error(`Error in createAccountFromEvent: ${err.message}`);
    throw err;
  }
}

export async function createAccountForUser(authUserId) {
  const existingAccount = await prisma.bankAccount.findUnique({ where: { authUserId } });
  if (existingAccount) return existingAccount;

  const accountNumber = generateAccountNumber();

  return await prisma.$transaction(async (tx) => {
    const account = await tx.bankAccount.create({
      data: {
        authUserId,
        accountNumber,
        status: "PENDING",
        balance: 0.00,
      },
      include: { auditLogs: { take: 5, orderBy: { timestamp: 'desc' } } }
    });

    await tx.accountAudit.create({
      data: {
        accountId: account.id,
        changeType: "ACCOUNT_CREATED",
        newValue: "PENDING",
        reason: "Fallback account creation for authenticated user",
        performedBy: "SYSTEM"
      }
    });

    return account;
  });
}

export async function getOrCreateAccountByUserId(userId) {
  const account = await getAccountByUserId(userId);
  return account ?? await createAccountForUser(userId);
}

export async function getAccountByUserId(userId) {
  return await prisma.bankAccount.findUnique({
    where: { authUserId: userId },
    include: { auditLogs: { take: 5, orderBy: { timestamp: 'desc' } } }
  });
}

export async function updateAccountStatus(accountId, status, reason, performedBy) {
  return await prisma.$transaction(async (tx) => {
    const oldAccount = await tx.bankAccount.findUnique({ where: { id: accountId } });
    if (!oldAccount) throw createError("Account not found", 404);
    
    const updatedAccount = await tx.bankAccount.update({
      where: { id: accountId },
      data: { status }
    });

    await tx.accountAudit.create({
      data: {
        accountId,
        changeType: "STATUS_CHANGE",
        oldValue: oldAccount.status,
        newValue: status,
        reason,
        performedBy
      }
    });

    return updatedAccount;
  });
}

export async function getAccountById(accountIdOrNumber) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(accountIdOrNumber);
  
  if (isUuid) {
    return await prisma.bankAccount.findUnique({
      where: { id: accountIdOrNumber }
    });
  } else {
    return await prisma.bankAccount.findUnique({
      where: { accountNumber: accountIdOrNumber }
    });
  }
}

export async function getAllAccounts(filters = {}) {
  return await prisma.bankAccount.findMany({
    where: filters,
    orderBy: { createdAt: 'desc' }
  });
}

export async function updateBalance(accountId, operation, amount) {
  return await prisma.$transaction(async (tx) => {
    const account = await tx.bankAccount.findUnique({ where: { id: accountId } });
    if (!account) throw createError("Account not found", 404);
    if (account.status !== "ACTIVE") {
      throw createError("Only ACTIVE accounts can be used for transactions", 403);
    }

    const currentBalance = parseFloat(account.balance);
    let newBalance;

    if (operation === "credit") {
      newBalance = currentBalance + amount;
    } else if (operation === "debit") {
      if (currentBalance < amount) throw createError("Insufficient balance", 400);
      newBalance = currentBalance - amount;
    } else {
      throw createError("Invalid operation", 400);
    }

    const updated = await tx.bankAccount.update({
      where: { id: accountId },
      data: { balance: newBalance }
    });

    await tx.accountAudit.create({
      data: {
        accountId,
        changeType: "BALANCE_CHANGE",
        oldValue: currentBalance.toString(),
        newValue: newBalance.toString(),
        reason: `Transaction: ${operation}`,
        performedBy: "SYSTEM"
      }
    });

    return updated;
  });
}
