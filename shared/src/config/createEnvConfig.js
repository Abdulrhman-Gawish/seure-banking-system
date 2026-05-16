import { z } from "zod";
import "dotenv/config";
import { logger } from "../utils/logger.js";

/**
 * Creates and validates an environment configuration object using a Zod schema.
 * Exits the process if validation fails.
 * 
 * @param {import("zod").ZodObject} schema The Zod schema to validate against
 * @returns {Object} The validated environment variables
 */
export function createEnvConfig(schema) {
  const parsed = schema.safeParse(process.env);

  if (!parsed.success) {
    logger.error("❌ Invalid environment variables:");
    logger.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
    process.exit(1);
  }

  return parsed.data;
}
