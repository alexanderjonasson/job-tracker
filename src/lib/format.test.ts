import { describe, expect, it } from "vitest";
import { formatDate } from "./format";

describe("formatDate", () => {
  it("uses Swedish time, not the server's", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Stockholm
    expect(formatDate(new Date("2026-12-31T23:30:00Z"))).toBe("1 Jan 2027");
  });
});
