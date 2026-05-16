import { z } from "zod";

export const changeStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "CLOSED"]),
    reason: z.string().min(5).max(255).optional(),
  }),
});
