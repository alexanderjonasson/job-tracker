import { expect, test } from "@playwright/test";

// Delete and the status select act on one click, so no other site may load
// the app in a frame and trick someone into clicking them
test("pages can't be framed by other sites", async ({ request }) => {
  for (const path of ["/", "/sign-in", "/jobs"]) {
    const headers = (await request.get(path, { maxRedirects: 0 })).headers();
    expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
  }
});
