/** Roles supported by the API (see server/src/utils/constants.js). */
export const ROLES = ['citizen', 'moderator', 'admin'];

/** Every signed-in role may use the citizen dashboard. */
export const CITIZEN_ROLES = ROLES;

/** Moderation endpoints are available to moderators and admins. */
export const STAFF_ROLES = ['moderator', 'admin'];

/** User management and operational settings are admin-only. */
export const ADMIN_ROLES = ['admin'];

export const canAccess = (roles, role) => !roles || roles.includes(role);
