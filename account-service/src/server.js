import app from "./app.js";
import { env } from "./config/env.js";
import { db } from "./config/db.js";
import { logger, connectRabbitMQ } from "@secure-banking/shared";
import { startAccountConsumers } from "./messaging/consumers/account.consumer.js";

const PORT = env.PORT;

async function bootstrap() {
  await db.connectDB();
  await connectRabbitMQ(env.RABBITMQ_URL);
  await startAccountConsumers();

  const server = app.listen(PORT, () => {
    logger.info(`🚀 Account-service running on port ${PORT} [${env.NODE_ENV}]`);
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully…`);
    server.close(async () => {
      await db.disconnectDB();
      logger.info("Server closed. Goodbye 👋");
      process.exit(0);
    });

    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  process.on("uncaughtException", (err) => {
    logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });
    process.exit(1);
  });

  process.on("unhandledRejection", (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
    process.exit(1);
  });
}

bootstrap();
