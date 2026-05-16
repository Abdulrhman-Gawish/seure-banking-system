import jwt from "jsonwebtoken";
import "dotenv/config";

/**
 * Sign a short-lived access token.
 * @param {{ id: string, email: string, role: string }} payload
 */
export function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
    issuer: "auth-service",
  });
}

/**
 * Sign a long-lived refresh token.
 * @param {{ id: string }} payload
 */
export function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    issuer: "auth-service",
  });
}

/**
 * Verify an access token and return the decoded payload.
 * Throws JsonWebTokenError | TokenExpiredError on failure.
 * @param {string} token
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET, { issuer: "auth-service" });
}

/**
 * Verify a refresh token and return the decoded payload.
 * @param {string} token
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET, { issuer: "auth-service" });
}

/**
 * Decode a token without verifying (useful for logging / debugging).
 * @param {string} token
 */
export function decodeToken(token) {
  return jwt.decode(token);
}

/**
 * Parse the Bearer token from an Authorization header value.
 * @param {string | undefined} authHeader
 * @returns {string | null}
 */
export function extractBearerToken(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7).trim() || null;
}