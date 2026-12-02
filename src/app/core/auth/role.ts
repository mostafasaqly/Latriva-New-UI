export const ROLES = ['student', 'teacher', 'parent', 'admin'] as const;

export type Role = (typeof ROLES)[number];
// Display names: translation keys `roles.<role>` in public/i18n/<lang>.json.

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

/** URL prefix of each role's area. Every role lives under its own top-level path. */
export const ROLE_HOME: Readonly<Record<Role, string>> = {
  student: '/student',
  teacher: '/teacher',
  parent: '/parent',
  admin: '/admin',
};

/**
 * Where to go after signing in: the `returnUrl` the guard saved, but only when it points
 * inside the user's own area (never an external URL or another role's pages).
 */
export function homeAfterSignIn(role: Role, returnUrl: string | null | undefined): string {
  const home = ROLE_HOME[role];
  return returnUrl === home || returnUrl?.startsWith(home + '/') ? returnUrl : home;
}

/**
 * TEMPORARY until the auth API exists: the role of an account is guessed from its email
 * (`teacher@…`, `parent@…`, `admin@…`, anything else is a student) so every area can be reached.
 */
export function mockRoleFor(email: string): Role {
  const name = email.trim().toLowerCase().split('@')[0];
  return isRole(name) ? name : 'student';
}
