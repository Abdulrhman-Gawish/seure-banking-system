import "dotenv/config";
import { start } from "./consumer.js";
import { logger, connectRabbitMQ } from "@secure-banking/shared";

// ── Validate required env vars ────────────────────────────
const fromEmail = process.env.FROM_EMAIL || process.env.EMAIL_FROM;
const required  = ["RABBITMQ_URL", "RESEND_API_KEY"];
const missing   = required.filter((k) => !process.env[k]);

if (!fromEmail) {
  missing.push("FROM_EMAIL or EMAIL_FROM");
}

if (missing.length) {
  logger.error(`[Worker] Missing required env vars: ${missing.join(", ")}`);
  process.exit(1);
}

// ── Boot ──────────────────────────────────────────────────
logger.info("[Worker] Email Worker starting...");

connectRabbitMQ(process.env.RABBITMQ_URL)
  .then(() => start())
  .catch((err) => {
    logger.error(`[Worker] Fatal error: ${err.message}`);
    process.exit(1);
  });

// ── Graceful shutdown ─────────────────────────────────────
process.on("SIGTERM", () => {
  logger.info("[Worker] SIGTERM — shutting down");
  process.exit(0);
});

process.on("SIGINT", () => {
  logger.info("[Worker] SIGINT — shutting down");
  process.exit(0);
});