import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(100).trim().optional(),
    phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone format").optional(),
    address: z.string().max(255).optional(),
    nationalId: z.string().length(14, "National ID must be exactly 14 digits").optional(),
  }),
});
