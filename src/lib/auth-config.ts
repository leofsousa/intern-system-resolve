export const authSessionCookieName = "intern-resolve-session";
export const oauthStateCookieName = "intern-resolve-oauth-state";

/**
 * Authentication is enabled by default.
 * Set AUTH_REQUIRED=false only for isolated local UI development without Appwrite sessions.
 */
export function isAuthRequired() {
  return process.env.AUTH_REQUIRED !== "false";
}

/**
 * Role-based menu and route restrictions are enforced for admin-only features.
 */
export function isAdminRoleEnforced() {
  return true;
}
