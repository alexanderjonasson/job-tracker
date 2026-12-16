import { describe, expect, it } from "vitest";
import { isCronRequest } from "./cron";

describe("isCronRequest", () => {
  it("accepts the secret as a bearer token", () => {
    expect(isCronRequest("Bearer s3cret-value", "s3cret-value")).toBe(true);
  });

  it("refuses a wrong, partial, longer or missing token", () => {
    for (const header of ["Bearer wrong-value", "Bearer s3cret", "Bearer s3cret-value!", "s3cret-value", null]) {
      expect(isCronRequest(header, "s3cret-value")).toBe(false);
    }
  });

  it("refuses everything when no secret is set", () => {
    expect(isCronRequest("Bearer ", undefined)).toBe(false);
    expect(isCronRequest("Bearer ", "")).toBe(false);
  });
});
