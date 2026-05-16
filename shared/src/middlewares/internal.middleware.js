import crypto from "crypto";
import { sendError } from "../utils/response.js";
import { logger } from "../utils/logger.js";

function timingSafeEqualString(left, right) {
  const leftBuffer = Buffer.from(left || "", "utf8");
  const rightBuffer = Buffer.from(right || "", "utf8");

  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function authenticateInternal(req, res, next) {
  const configuredKey = process.env.INTERNAL_SERVICE_KEY;
  const providedKey = req.headers["x-internal-service-key"];
  const serviceName = req.headers["x-internal-service"] || "unknown";

  if (!configuredKey || configuredKey.length < 32) {
    logger.error("INTERNAL_SERVICE_KEY is missing or too short");
    return sendError(res, 500, "Internal service authentication is not configured");
  }

  if (typeof providedKey !== "string" || !timingSafeEqualString(providedKey, configuredKey)) {
    logger.warn(`Rejected internal request from ${serviceName}`);
    return sendError(res, 401, "Invalid internal service credentials");
  }

  req.internalService = serviceName;
  next();
}
