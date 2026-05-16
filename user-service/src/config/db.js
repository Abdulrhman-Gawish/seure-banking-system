import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";
import { logger } from "@secure-banking/shared";

const globalForPrisma = globalThis;

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      env.NODE_ENV === "development"
        ? [
            { emit: "event", level: "query" },
            { emit: "event", level: "error" },
            { emit: "event", level: "warn" },
          ]
        : [{ emit: "event", level: "error" }],
  });

if (env.NODE_ENV === "development") {
  db.$on("query", (e) => {
    logger.debug(`Query: ${e.query} | Params: ${e.params} | ${e.duration}ms`);
  });
}

db.$on("error", (e) => {
  logger.error(`Prisma error: ${e.message}`);
});

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

export async function connectDB() {
  try {
    await db.$connect();
    logger.info("✅  Database connected successfully");
  } catch (error) {
    logger.error(`❌  Database connection failed: ${error.message}`);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await db.$disconnect();
  logger.info("Database disconnected");
}