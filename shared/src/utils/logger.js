import { createLogger, format, transports } from "winston";
import "dotenv/config";

const { combine, timestamp, printf, colorize, errors, json } = format;

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordHash",
  "oldPassword",
  "newPassword",
  "confirmPassword",
  "accessToken",
  "refreshToken",
  "authorization",
  "cookie",
  "set-cookie",
  "internalServiceKey",
  "x-internal-service-key",
]);

function redact(value) {
  if (!value || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(redact);

  for (const key of Object.keys(value)) {
    value[key] = SENSITIVE_KEYS.has(key) ? "[REDACTED]" : redact(value[key]);
  }
  return value;
}

const redactSensitive = format((info) => redact(info));

// ─── Console format (development) ───────────────────────────────────────────
const consoleFormat = combine(
  redactSensitive(),
  colorize({ all: true }),
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  errors({ stack: true }),
  printf(({ timestamp, level, message, stack }) =>
    stack
      ? `[${timestamp}] ${level}: ${message}\n${stack}`
      : `[${timestamp}] ${level}: ${message}`
  )
);

// ─── File format (production) ────────────────────────────────────────────────
const fileFormat = combine(redactSensitive(), timestamp(), errors({ stack: true }), json());

export const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  transports: [
    new transports.Console({ format: consoleFormat }),

    new transports.File({
      filename: "src/logs/error.log",
      level: "error",
      format: fileFormat,
      maxsize: 5 * 1024 * 1024, // 5 MB
      maxFiles: 5,
    }),

    new transports.File({
      filename: "src/logs/combined.log",
      format: fileFormat,
      maxsize: 10 * 1024 * 1024, // 10 MB
      maxFiles: 10,
    }),
  ],
  exceptionHandlers: [
    new transports.File({ filename: "src/logs/exceptions.log" }),
  ],
  rejectionHandlers: [
    new transports.File({ filename: "src/logs/rejections.log" }),
  ],
});
