import { describe, expect, it } from "vitest";
import type { JobStatus } from "@/generated/prisma/enums";
import { getStats } from "./stats";

const job = (status: JobStatus, history: JobStatus[] = []) => ({
  status,
  statusChanges: ["APPLIED" as JobStatus, ...history].map((s) => ({ status: s })),
});

describe("getStats", () => {
  it("is all zeros without applications", () => {
    expect(getStats([])).toEqual({ total: 0, answered: 0, responseRate: 0, interviews: 0, offers: 0 });
  });

  it("counts an interview that later became a rejection", () => {
    const stats = getStats([job("REJECTED", ["INTERVIEW", "REJECTED"]), job("APPLIED")]);
    expect(stats.interviews).toBe(1);
    expect(stats.offers).toBe(0);
  });

  it("counts every answer, rejections included, in the response rate", () => {
    const stats = getStats([
      job("APPLIED"),
      job("APPLIED"),
      job("REJECTED", ["REJECTED"]),
      job("OFFER", ["INTERVIEW", "OFFER"]),
    ]);
    expect(stats).toEqual({ total: 4, answered: 2, responseRate: 50, interviews: 1, offers: 1 });
  });

  it("rounds the response rate", () => {
    expect(getStats([job("OFFER"), job("APPLIED"), job("APPLIED")]).responseRate).toBe(33);
  });
});
