// Better Auth ships a lot of endpoints (change password, delete user, ...)
// that can be called over HTTP even without a page for them. On the demo
// everyone shares one account, so anything beyond signing up, in and out
// stays closed. It's an allow list so new endpoints in later versions start
// out closed too.
export const ALLOWED_AUTH_PATHS = [
  "/sign-up/email",
  "/sign-in/email",
  "/sign-out",
  "/get-session",
] as const;

export function isAllowedAuthPath(path: string): boolean {
  return (ALLOWED_AUTH_PATHS as readonly string[]).includes(path);
}
