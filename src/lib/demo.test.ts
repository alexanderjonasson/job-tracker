import { describe, expect, it } from "vitest";
import { demoEmail, demoExpiryCutoff, demoJobs, isDemoEmail } from "./demo";
import { needsFollowUp } from "./follow-up";

const now = new Date("2026-12-04T12:00:00Z");

describe("demo accounts", () => {
  it("recognises demo emails and nothing else", () => {
    expect(isDemoEmail(demoEmail("abc"))).toBe(true);
    expect(isDemoEmail("someone@example.com")).toBe(false);
    expect(isDemoEmail("demo-abc@demo.example.com.evil.com")).toBe(false);
    expect(isDemoEmail("Someone@DEMO.example.com")).toBe(true);
  });

  it("expires accounts after 24 hours", () => {
    expect(demoExpiryCutoff(now)).toEqual(new Date("2026-12-03T12:00:00Z"));
  });

  it("ends each history on the application's status, in date order", () => {
    for (const job of demoJobs("user", now)) {
      expect(job.statusChanges.at(-1)?.status).toBe(job.status);
      const times = job.statusChanges.map((change) => change.changedAt.getTime());
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(Math.max(...times)).toBeLessThanOrEqual(now.getTime());
    }
  });

  it("shows every part of the app: each status and a follow-up", () => {
    const jobs = demoJobs("user", now);
    expect(new Set(jobs.map((job) => job.status))).toEqual(
      new Set(["APPLIED", "INTERVIEW", "OFFER", "REJECTED"]),
    );
    expect(jobs.some((job) => needsFollowUp(job, now))).toBe(true);
  });
});
