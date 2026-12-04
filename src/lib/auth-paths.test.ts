import { describe, expect, it } from "vitest";
import { isAllowedAuthPath } from "./auth-paths";

describe("isAllowedAuthPath", () => {
  it("allows signing up, in and out", () => {
    for (const path of ["/sign-up/email", "/sign-in/email", "/sign-out", "/get-session"]) {
      expect(isAllowedAuthPath(path)).toBe(true);
    }
  });

  it("closes everything else", () => {
    for (const path of ["/change-password", "/delete-user", "/change-email", "/update-user", "/reset-password"]) {
      expect(isAllowedAuthPath(path)).toBe(false);
    }
  });
});
