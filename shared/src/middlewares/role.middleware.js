import { sendError } from "../utils/response.js";
import { MSG } from "../constants/messages.js";

/**
 * Restrict access to users whose role is in the allowed list.
 * Must be used AFTER `authenticate` middleware.
 *
 * @param {...string} allowedRoles   e.g. authorise(ROLES.ADMIN, ROLES.USER)
 */
export function authorise(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, MSG.UNAUTHORIZED);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 403, MSG.FORBIDDEN);
    }

    next();
  };
}