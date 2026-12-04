import { describe, expect, it } from "vitest";
import { daysBetween, followUpAfterDays, needsFollowUp } from "./follow-up";

const now = new Date("2026-12-04T12:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

describe("daysBetween", () => {
  it("counts whole days", () => {
    expect(daysBetween(daysAgo(3), now)).toBe(3);
    expect(daysBetween(new Date("2026-12-04T00:00:00Z"), now)).toBe(0);
  });
});

describe("needsFollowUp", () => {
  it("flags an application that has waited long enough", () => {
    expect(needsFollowUp({ status: "APPLIED", appliedAt: daysAgo(followUpAfterDays) }, now)).toBe(true);
  });

  it("leaves recent applications alone", () => {
    expect(needsFollowUp({ status: "APPLIED", appliedAt: daysAgo(followUpAfterDays - 1) }, now)).toBe(false);
  });

  it("leaves applications that got an answer alone", () => {
    for (const status of ["INTERVIEW", "OFFER", "REJECTED"] as const) {
      expect(needsFollowUp({ status, appliedAt: daysAgo(60) }, now)).toBe(false);
    }
  });
});
