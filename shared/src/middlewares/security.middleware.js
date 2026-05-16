import crypto from "crypto";
import { logger } from "../utils/logger.js";

export function requestContext(req, res, next) {
  const requestId = req.headers["x-request-id"] || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);
  next();
}

export function auditLog(action) {
  return (req, _res, next) => {
    logger.info("audit_event", {
      action,
      actorId: req.user?.id || req.internalService || "anonymous",
      role: req.user?.role,
      method: req.method,
      path: req.originalUrl,
      requestId: req.requestId,
    });
    next();
  };
}
