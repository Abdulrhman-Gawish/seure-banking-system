import { z } from "zod";

const accountIdField = z.string().min(1, "Account identifier is required");

const amountField = z.coerce
  .number()
  .positive("Amount must be positive")
  .max(1000000, "Amount exceeds maximum allowed");

export const transferSchema = z.object({
  body: z.object({
    senderAccountId: accountIdField,
    receiverAccountId: accountIdField,
    amount: amountField,
  }).refine(data => data.senderAccountId !== data.receiverAccountId, {
    message: "senderAccountId and receiverAccountId must be different",
    path: ["receiverAccountId"],
  })
});

export const depositSchema = z.object({
  body: z.object({
    accountId: accountIdField,
    amount: amountField,
  })
});

export const withdrawSchema = z.object({
  body: z.object({
    accountId: accountIdField,
    amount: amountField,
  })
});

export const historySchema = z.object({
  params: z.object({
    accountId: accountIdField,
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const adminLogsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    status: z.enum(["PENDING", "COMPLETED", "FAILED"]).optional(),
    type: z.enum(["TRANSFER", "DEPOSIT", "WITHDRAW"]).optional(),
  }),
});
