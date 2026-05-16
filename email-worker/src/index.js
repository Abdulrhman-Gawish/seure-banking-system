import { sendEmail } from "./resend.client.js";
import { transferSenderHtml, transferReceiverHtml } from "./templates/transfer.template.js";
import { depositHtml } from "./templates/deposit.template.js";
import { withdrawHtml } from "./templates/withdraw.template.js";
import { TRANSACTION_TYPES, logger } from "@secure-banking/shared";

// ═══════════════════════════════════════════════════════
//  TRANSFER  —  notify both sender AND receiver
// ═══════════════════════════════════════════════════════
const handleTransfer = async (payload) => {
  const {
    transactionId,
    amount,
    senderAccountId,
    receiverAccountId,
    senderEmail,
    receiverEmail,
    createdAt,
  } = payload;

  const jobs = [];

  if (senderEmail) {
    jobs.push(
      sendEmail({
        to: senderEmail,
        subject: `You sent ${formatCurrency(amount)}`,
        html: transferSenderHtml({
          transactionId,
          amount,
          receiverAccountId,
          createdAt,
        }),
      }),
    );
  }

  if (receiverEmail) {
    jobs.push(
      sendEmail({
        to: receiverEmail,
        subject: `You received ${formatCurrency(amount)}`,
        html: transferReceiverHtml({
          transactionId,
          amount,
          senderAccountId,
          createdAt,
        }),
      }),
    );
  }

  const results = await Promise.allSettled(jobs);
  logResults("TRANSFER", transactionId, results);
};

// ═══════════════════════════════════════════════════════
//  DEPOSIT  —  notify account owner
// ═══════════════════════════════════════════════════════
const handleDeposit = async (payload) => {
  const { transactionId, amount, accountId, receiverEmail, createdAt } = payload;

  if (!receiverEmail) {
    logger.warn(`[Handler] DEPOSIT ${transactionId} — no receiverEmail, skipping`);
    return;
  }

  await sendEmail({
    to: receiverEmail,
    subject: `Deposit of ${formatCurrency(amount)} received`,
    html: depositHtml({ transactionId, amount, accountId, createdAt }),
  });

  logger.info(`[Handler] DEPOSIT email sent → ${receiverEmail}`);
};

// ═══════════════════════════════════════════════════════
//  WITHDRAW  —  notify account owner
// ═══════════════════════════════════════════════════════
const handleWithdraw = async (payload) => {
  const { transactionId, amount, accountId, senderEmail, createdAt } = payload;

  if (!senderEmail) {
    logger.warn(`[Handler] WITHDRAW ${transactionId} — no senderEmail, skipping`);
    return;
  }

  await sendEmail({
    to: senderEmail,
    subject: `Withdrawal of ${formatCurrency(amount)} processed`,
    html: withdrawHtml({ transactionId, amount, accountId, createdAt }),
  });

  logger.info(`[Handler] WITHDRAW email sent → ${senderEmail}`);
};

// ═══════════════════════════════════════════════════════
//  DISPATCHER  —  routes by event type
// ═══════════════════════════════════════════════════════
export const dispatch = async (payload) => {
  const { type } = payload;

  switch (type) {
    case TRANSACTION_TYPES.TRANSFER:
      return handleTransfer(payload);
    case TRANSACTION_TYPES.DEPOSIT:
      return handleDeposit(payload);
    case TRANSACTION_TYPES.WITHDRAW:
      return handleWithdraw(payload);
    default:
      throw new Error(`Unknown transaction type: "${type}"`);
  }
};

// ── Helpers ──────────────────────────────────────────────
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

const logResults = (type, txId, results) => {
  results.forEach((r, i) => {
    if (r.status === "fulfilled") {
      logger.info(`[Handler] ${type} email[${i}] sent → id=${r.value?.id}`);
    } else {
      logger.error(`[Handler] ${type} email[${i}] failed → ${r.reason?.message}`);
    }
  });
};
