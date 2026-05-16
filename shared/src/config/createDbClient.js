import { logger } from "../utils/logger.js";

/**
 * Creates and configures a Prisma client instance with standardized logging.
 * 
 * @param {any} PrismaClientClass The PrismaClient class imported from @prisma/client
 * @param {string} nodeEnv The current NODE_ENV
 * @returns {object} The configured Prisma client
 */
export function createDbClient(PrismaClientClass, nodeEnv) {
  const globalForPrisma = globalThis;

  const db = globalForPrisma.prisma ?? new PrismaClientClass({
    log: nodeEnv === "development"
      ? [
          { emit: "event", level: "query" },
          { emit: "event", level: "error" },
          { emit: "event", level: "warn" },
        ]
      : [{ emit: "event", level: "error" }],
  });

  if (nodeEnv === "development") {
    db.$on("query", (e) => {
      logger.debug(`Query: ${e.query} | Params: ${e.params} | ${e.duration}ms`);
    });
  }

  db.$on("error", (e) => {
    logger.error(`Prisma error: ${e.message}`);
  });

  if (nodeEnv !== "production") {
    globalForPrisma.prisma = db;
  }

  db.connectDB = async () => {
    try {
      await db.$connect();
      logger.info("✅ Database connected successfully");
    } catch (error) {
      logger.error(`❌ Database connection failed: ${error.message}`);
      process.exit(1);
    }
  };

  db.disconnectDB = async () => {
    await db.$disconnect();
    logger.info("Database disconnected");
  };

  return db;
}
