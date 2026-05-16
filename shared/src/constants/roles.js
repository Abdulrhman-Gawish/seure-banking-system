export const ROLES = Object.freeze({
  ADMIN: "ADMIN",
  USER: "USER",
});

/** Ordered by privilege level (highest first) */
export const ROLE_HIERARCHY = [ROLES.ADMIN, ROLES.USER];