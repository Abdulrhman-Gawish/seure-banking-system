import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { logger, connectRabbitMQ } from "@secure-banking/shared";

const PORT = env.PORT;

async function bootstrap() {
  await connectDB();
  await connectRabbitMQ(env.RABBITMQ_URL || "amqp://localhost:5672");

  const server = app.listen(PORT, () => {
    logger.info(`🚀  Auth-service running on port ${PORT} [${env.NODE_ENV}]`);
  });

  // ─── Graceful Shutdown ─────────────────────────────────────────────────────
  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully…`);

    server.close(async () => {
      await disconnectDB();
      logger.info("Server closed. Goodbye 👋");
      process.exit(0);
    });

    // Force exit after 10 s if connections don't close
    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10_000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT",  () => shutdown("SIGINT"));

  process.on("uncaughtException",  (err) => {
    logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });
    process.exit(1);
  });

  process.on("unhandledRejection", (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
    process.exit(1);
  });
}

bootstrap();