export const DEMO_EMAIL = "demo@example.com";
export const DEMO_PASSWORD = "demo-password";

// Only the hosted demo sets DEMO_MODE=true, so the one-click sign-in can
// never be used on anyone else's install
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}
