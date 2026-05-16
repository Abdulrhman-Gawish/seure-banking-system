import axios from "axios";
import { createError, logger } from "@secure-banking/shared";
import { env } from "../config/env.js";

const authApi = axios.create({
  baseURL: env.AUTH_SERVICE_URL,
  timeout: 5000,
  headers: {
    "x-internal-service": "transaction-service",
    "x-internal-service-key": env.INTERNAL_SERVICE_KEY,
  },
});

export const getUserById = async (userId) => {
  try {
    const response = await authApi.get(`/auth/internal/users/${userId}`);
    return response.data?.data ?? null;
  } catch (err) {
    logger.error(`Failed to fetch user ${userId} from auth-service: ${err.message}`);
    throw createError("User service lookup failed", 503);
  }
};
