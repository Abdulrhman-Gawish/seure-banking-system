import { logger } from "../utils/logger.js";
import "dotenv/config";

/**
 * Centralised Express error handler.
 * Must be registered LAST in app.js.
 *
 * @type {import('express').ErrorRequestHandler}
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const requestId = req.requestId;

  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    logger.warn(`Malformed request body [${req.method} ${req.path}]: ${err.message}`);
    return res.status(400).json({
      success: false,
      message: "Malformed JSON request body",
      requestId,
    });
  }
  // ── Operational / known errors ─────────────────────────────────────────────
  if (err.isOperational) {
    logger.warn(`Operational error [${req.method} ${req.path}]: ${err.message}`);
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message,
      requestId,
    });
  }

  // ── Prisma client known errors ─────────────────────────────────────────────
  if (err.code === "P2002") {
    // Unique constraint violation
    const field = err.meta?.target?.[0] ?? "field";
    logger.warn(`Prisma unique constraint on "${field}"`);
    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists`,
      requestId,
    });
  }

  if (err.code === "P2025") {
    // Record not found
    return res.status(404).json({
      success: false,
      message: "Record not found",
      requestId,
    });
  }

  // ── JWT errors (shouldn't reach here if auth middleware is correct) ─────────
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ success: false, message: "Invalid or expired token", requestId });
  }

  // ── Unknown / unexpected errors ────────────────────────────────────────────
  logger.error(`Unhandled error [${req.method} ${req.path}]: ${err.message}`, {
    stack: err.stack,
  });

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred",
    requestId,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

/**
 * Convenience: create an operational error with a status code.
 * @param {string} message
 * @param {number} statusCode
 */
export function createError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.isOperational = true;
  return err;
}
