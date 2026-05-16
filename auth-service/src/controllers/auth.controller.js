import * as authService from "../services/auth.service.js";
import { sendSuccess, sendError } from "@secure-banking/shared";
import { MSG } from "@secure-banking/shared";
import { logger } from "@secure-banking/shared";

export async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return sendSuccess(res, 201, MSG.REGISTER_SUCCESS, result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return sendSuccess(res, 200, MSG.LOGIN_SUCCESS, result);
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return sendError(res, 400, MSG.REFRESH_TOKEN_MISSING);
    }

    const tokens = await authService.refreshTokens(refreshToken);
    return sendSuccess(res, 200, MSG.TOKEN_REFRESHED, tokens);
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    /**
     * Stateless JWT logout.
     * Token revocation (blacklist) should be implemented with Redis
     * if you need immediate server-side invalidation.
     * For now we rely on short access-token TTL + client-side deletion.
     */
    logger.info(`User logged out: ${req.user?.email} (${req.user?.id})`);
    return sendSuccess(res, 200, MSG.LOGOUT_SUCCESS);
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const profile = await authService.getProfile(req.user.id);
    return sendSuccess(res, 200, MSG.PROFILE_FETCHED, profile);
  } catch (error) {
    next(error);
  }
}

export async function getInternalUserProfile(req, res, next) {
  try {
    const profile = await authService.getProfile(req.params.id);
    return sendSuccess(res, 200, "Internal user retrieved successfully", profile);
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    await authService.changePassword(req.user.id, req.body);
    return sendSuccess(res, 200, MSG.PASSWORD_CHANGED);
  } catch (error) {
    next(error);
  }
}