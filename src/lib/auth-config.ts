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
 * Temporarily disabled so authenticated accounts use the full admin view during testing.
 * Change back to `true` once the test account is promoted to admin.
 */
export function isAdminRoleEnforced() {
  return false;
}
