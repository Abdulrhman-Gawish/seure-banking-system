import { db } from "../config/db.js";

// ─── Read ──────────────────────────────────────────────────────────────────────

/**
 * Find a user by their primary key.
 * @param {string} id
 */
export async function findUserById(id) {
  return db.user.findUnique({ where: { id } });
}

/**
 * Find a user by email (case-insensitive due to the toLowerCase() in validators).
 * @param {string} email
 */
export async function findUserByEmail(email) {
  return db.user.findUnique({ where: { email } });
}

/**
 * Return the public-safe profile of a user (strips passwordHash).
 * @param {string} id
 */
export async function findUserProfile(id) {
  return db.user.findUnique({
    where: { id },
    select: {
      id:        true,
      email:     true,
      fullName:  true,
      role:      true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

// ─── Write ─────────────────────────────────────────────────────────────────────

/**
 * Create a new user record.
 * @param {{ email: string, passwordHash: string, fullName: string }} data
 */
export async function createUser(data) {
  return db.user.create({
    data,
    select: {
      id:        true,
      email:     true,
      fullName:  true,
      role:      true,
      createdAt: true,
    },
  });
}

/**
 * Update a user's password hash.
 * @param {string} id
 * @param {string} passwordHash
 */
export async function updatePassword(id, passwordHash) {
  return db.user.update({
    where: { id },
    data:  { passwordHash },
    select: { id: true, updatedAt: true },
  });
}

/**
 * Check whether an email is already registered.
 * @param {string} email
 * @returns {Promise<boolean>}
 */
export async function emailExists(email) {
  const count = await db.user.count({ where: { email } });
  return count > 0;
}