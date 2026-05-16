import { z } from "zod";

const uuidField = z.string().uuid("Must be a valid UUID");
const amountField = z.coerce
  .number()
  .positive("Amount must be positive")
  .max(1000000, "Amount exceeds the maximum per-operation limit");

export const accountIdParamSchema = z.object({
  params: z.object({ id: z.string().min(1, "Identifier is required") }),
});

export const updateBalanceSchema = z.object({
  params: z.object({ id: uuidField }),
  body: z.object({
    operation: z.enum(["credit", "debit"]),
    amount: amountField,
    transactionId: z.string().uuid().optional(),
  }),
});

export const updateStatusSchema = z.object({
  params: z.object({ id: uuidField }),
  body: z.object({
    status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "FROZEN", "CLOSED"]),
    reason: z.string().min(5).max(255),
  }),
});

export const freezeAccountSchema = z.object({
  params: z.object({ id: uuidField }),
  body: z.object({
    reason: z.string().min(5).max(255),
  }),
});
