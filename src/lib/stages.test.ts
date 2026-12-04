import { describe, expect, it } from "vitest";
import type { JobStatus } from "@/generated/prisma/enums";
import { getProgress } from "./stages";

const job = (status: JobStatus, history: JobStatus[]) => ({
  status,
  statusChanges: history.map((s) => ({ status: s })),
});

describe("getProgress", () => {
  it("starts at applied", () => {
    expect(getProgress(job("APPLIED", ["APPLIED"]))).toEqual({ reached: "APPLIED", rejected: false });
  });

  it("remembers the furthest stage after a rejection", () => {
    expect(getProgress(job("REJECTED", ["APPLIED", "INTERVIEW", "REJECTED"]))).toEqual({
      reached: "INTERVIEW",
      rejected: true,
    });
  });

  it("knows an offer", () => {
    expect(getProgress(job("OFFER", ["APPLIED", "INTERVIEW", "OFFER"])).reached).toBe("OFFER");
  });

  it("goes by the current status if the history is missing", () => {
    expect(getProgress(job("INTERVIEW", [])).reached).toBe("INTERVIEW");
  });
});
