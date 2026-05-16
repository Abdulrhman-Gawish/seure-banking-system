import { ZodError } from "zod";
import { sendError } from "../utils/response.js";
import { MSG } from "../constants/messages.js";

/**
 * Factory: returns an Express middleware that validates req against a Zod schema.
 * The schema should have keys matching one or more of: body, params, query.
 *
 * @param {import('zod').ZodSchema} schema
 */
export function validate(schema) {
  return (req, res, next) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      req.validated = {
        ...(req.validated || {}),
        ...parsed,
      };

      // Replace request parts with sanitised/coerced values. Express 5 exposes
      // req.query as a getter, so mutate it instead of replacing the object.
      if (parsed.body)   req.body   = parsed.body;
      if (parsed.params) req.params = parsed.params;
      if (parsed.query)  Object.assign(req.query, parsed.query);

      next();
    } catch (error) {
      if (error instanceof ZodError || error.name === "ZodError") {
        const errors = (error.issues || error.errors || []).map((e) => ({
          field: e.path.filter((p) => p !== "body" && p !== "params" && p !== "query").join("."),
          message: e.message,
        }));
        return sendError(res, 422, MSG.VALIDATION_ERROR, errors);
      }
      next(error);
    }
  };
}
