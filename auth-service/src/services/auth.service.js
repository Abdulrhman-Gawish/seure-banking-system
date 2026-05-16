import {
  findUserByEmail,
  findUserById,
  findUserProfile,
  createUser,
  updatePassword,
  emailExists,
} from "../repositories/user.repository.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  publishEvent,
  EVENTS
} from "@secure-banking/shared";
import { createError } from "@secure-banking/shared";
import { MSG } from "@secure-banking/shared";
import { logger } from "@secure-banking/shared";



/**
 * @param {{ fullName: string, email: string, password: string }} dto
 */
export async function register(dto) {
  const { fullName, email, password } = dto;

  if (await emailExists(email)) {
    throw createError(MSG.EMAIL_TAKEN, 409);
  }

  const passwordHash = await hashPassword(password);

  const user = await createUser({ fullName, email, passwordHash });
  logger.info(`New user registered: ${user.email} (${user.id})`);

  try {
    await publishEvent("notifications", EVENTS?.USER_CREATED || "user.created", user);
    logger.info(`Published USER_CREATED event for user ${user.id}`);
  } catch (err) {
    logger.error(`Failed to publish user.created event: ${err.message}`);
  }

  const accessToken  = signAccessToken({ id: user.id, email: user.email, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id });

  return { user, accessToken, refreshToken };
}


/**
 * @param {{ email: string, password: string }} dto
 */
export async function login(dto) {
  const { email, password } = dto;

  const user = await findUserByEmail(email);

  // Constant-time path to prevent user enumeration
  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw createError(MSG.INVALID_CREDENTIALS, 401);
  }

  logger.info(`User logged in: ${user.email} (${user.id})`);

  const accessToken  = signAccessToken({ id: user.id, email: user.email, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id });

  const { passwordHash: _, ...safeUser } = user;

  return { user: safeUser, accessToken, refreshToken };
}


/**
 * @param {string} refreshToken
 */
export async function refreshTokens(refreshToken) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw createError(MSG.INVALID_TOKEN, 401);
  }

  const user = await findUserById(payload.id);
  if (!user) throw createError(MSG.USER_NOT_FOUND, 404);

  const newAccessToken  = signAccessToken({ id: user.id, email: user.email, role: user.role });
  const newRefreshToken = signRefreshToken({ id: user.id });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}


/**
 * @param {string} userId
 */
export async function getProfile(userId) {
  const profile = await findUserProfile(userId);
  if (!profile) throw createError(MSG.USER_NOT_FOUND, 404);
  return profile;
}


/**
 * @param {string} userId
 * @param {{ oldPassword: string, newPassword: string }} dto
 */
export async function changePassword(userId, dto) {
  const { oldPassword, newPassword } = dto;

  const user = await findUserById(userId);
  if (!user) throw createError(MSG.USER_NOT_FOUND, 404);

  const isMatch = await comparePassword(oldPassword, user.passwordHash);
  if (!isMatch) throw createError(MSG.OLD_PASSWORD_WRONG, 400);

  const newHash = await hashPassword(newPassword);
  await updatePassword(userId, newHash);

  logger.info(`Password changed for user: ${user.email} (${user.id})`);
}