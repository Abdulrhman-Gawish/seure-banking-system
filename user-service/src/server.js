import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { logger, connectRabbitMQ } from "@secure-banking/shared";
import { startUserConsumer } from "./messaging/consumers/user.consumer.js";

const PORT = env.PORT;

async function bootstrap() {
  await connectDB();
  await connectRabbitMQ(env.RABBITMQ_URL);
  await startUserConsumer();

  const server = app.listen(PORT, () => {
    logger.info(`🚀  User-service running on port ${PORT} [${env.NODE_ENV}]`);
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