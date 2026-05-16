/**
 * Send a successful JSON response.
 *
 * @param {import('express').Response} res
 * @param {number}  statusCode  HTTP status (default 200)
 * @param {string}  message     Human-readable message
 * @param {*}       data        Payload (optional)
 */
export function sendSuccess(res, statusCode = 200, message = "Success", data = null) {
  const body = { success: true, message };
  if (data !== null && data !== undefined) body.data = data;
  return res.status(statusCode).json(body);
}

/**
 * Send an error JSON response.
 *
 * @param {import('express').Response} res
 * @param {number}  statusCode  HTTP status (default 500)
 * @param {string}  message     Human-readable message
 * @param {*}       errors      Validation errors or extra detail (optional)
 */
export function sendError(res, statusCode = 500, message = "Internal Server Error", errors = null) {
  const body = { success: false, message };
  if (errors !== null && errors !== undefined) body.errors = errors;
  return res.status(statusCode).json(body);
}

/**
 * Tiny wrapper used in catch-blocks to keep controllers clean.
 * @param {import('express').Response} res
 * @param {Error} error
 */
export function sendServerError(res, error) {
  return sendError(res, 500, error.message || "Internal Server Error");
}