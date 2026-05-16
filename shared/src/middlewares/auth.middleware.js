import { verifyAccessToken, extractBearerToken } from "../utils/jwt.js";
import { sendError } from "../utils/response.js";
import { MSG } from "../constants/messages.js";
import { logger } from "../utils/logger.js";

/**
 * Protect routes: verifies the Bearer access token in the Authorization header.
 * On success, attaches `req.user = { id, email, role }`.
 */
export function authenticate(req, res, next) {
  try {
    const token = extractBearerToken(req.headers.authorization);

    if (!token) {
      return sendError(res, 401, MSG.UNAUTHORIZED);
    }

    const payload = verifyAccessToken(token);

    req.user = {
      id:    payload.id,
      email: payload.email,
      role:  payload.role,
    };

    next();
  } catch (error) {
    logger.warn(`Auth middleware — invalid token: ${error.message}`);
    return sendError(res, 401, MSG.INVALID_TOKEN);
  }
}

/**
 * Optional auth: attaches req.user when a valid token exists, but never blocks.
 * Useful for endpoints that behave differently for authenticated vs anonymous users.
 */
export function optionalAuthenticate(req, res, next) {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (token) {
      const payload = verifyAccessToken(token);
      req.user = { id: payload.id, email: payload.email, role: payload.role };
    }
  } catch {
    // swallow — token invalid or missing, continue as anonymous
  }
  next();
}