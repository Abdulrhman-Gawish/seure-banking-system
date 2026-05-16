import { z } from "zod";
import { createEnvConfig } from "@secure-banking/shared";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3002),
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  ALLOWED_ORIGINS: z.string().default("http://localhost:3000"),
  INTERNAL_SERVICE_KEY: z.string().min(32, "INTERNAL_SERVICE_KEY must be at least 32 characters"),
  RABBITMQ_URL: z.string().url(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
});

export const env = createEnvConfig(envSchema);
