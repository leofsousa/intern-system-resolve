export const authSessionCookieName = "intern-resolve-session";
export const oauthStateCookieName = "intern-resolve-oauth-state";

/**
 * Authentication is intentionally opt-in while the login flow is being finished.
 * Set AUTH_REQUIRED=true before exposing the application outside local development.
 */
export function isAuthRequired() {
  return process.env.AUTH_REQUIRED === "true";
}
