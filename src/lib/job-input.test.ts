import { describe, expect, it } from "vitest";
import {
  isJobStatus,
  maxTextLength,
  parseJobId,
  parseJobUrl,
  parseNewJob,
  parseStatusUpdate,
} from "./job-input";

function form(fields: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }
  return formData;
}

describe("parseNewJob", () => {
  it("trims the text and keeps a valid link", () => {
    expect(
      parseNewJob(
        form({
          company: "  Acme  ",
          role: " Frontend Developer ",
          url: "https://jobs.example.com/123",
        }),
      ),
    ).toEqual({
      company: "Acme",
      role: "Frontend Developer",
      url: "https://jobs.example.com/123",
    });
  });

  it("saves no link when the field is empty", () => {
    expect(parseNewJob(form({ company: "Acme", role: "Dev", url: "" }))?.url).toBeNull();
  });

  it("needs both a company and a role", () => {
    expect(parseNewJob(form({ company: "Acme", role: "   " }))).toBeNull();
    expect(parseNewJob(form({ company: "", role: "Dev" }))).toBeNull();
    expect(parseNewJob(new FormData())).toBeNull();
  });

  it("stops text that is too long", () => {
    const long = "a".repeat(maxTextLength + 1);
    expect(parseNewJob(form({ company: long, role: "Dev" }))).toBeNull();
    expect(parseNewJob(form({ company: "Acme", role: long }))).toBeNull();
  });

  it("stops a link that isn't a web address", () => {
    expect(
      parseNewJob(form({ company: "Acme", role: "Dev", url: "javascript:alert(1)" })),
    ).toBeNull();
  });
});

describe("parseJobUrl", () => {
  it("allows http and https", () => {
    expect(parseJobUrl("http://example.com")).toBe("http://example.com/");
    expect(parseJobUrl("https://example.com/job")).toBe("https://example.com/job");
  });

  it("stops other protocols and plain text", () => {
    expect(parseJobUrl("javascript:alert(1)")).toBeNull();
    expect(parseJobUrl("ftp://example.com")).toBeNull();
    expect(parseJobUrl("not a link")).toBeNull();
  });
});

describe("parseJobId", () => {
  it("reads a positive whole number", () => {
    expect(parseJobId(form({ id: "42" }))).toBe(42);
  });

  it("stops missing, zero, negative and decimal ids", () => {
    expect(parseJobId(new FormData())).toBeNull();
    expect(parseJobId(form({ id: "0" }))).toBeNull();
    expect(parseJobId(form({ id: "-1" }))).toBeNull();
    expect(parseJobId(form({ id: "1.5" }))).toBeNull();
    expect(parseJobId(form({ id: "abc" }))).toBeNull();
  });
});

describe("parseStatusUpdate", () => {
  it("reads the id and a known status", () => {
    expect(parseStatusUpdate(form({ id: "7", status: "INTERVIEW" }))).toEqual({
      id: 7,
      status: "INTERVIEW",
    });
  });

  it("stops an unknown status", () => {
    expect(parseStatusUpdate(form({ id: "7", status: "HIRED" }))).toBeNull();
    expect(parseStatusUpdate(form({ id: "7", status: "interview" }))).toBeNull();
  });
});

describe("isJobStatus", () => {
  it("knows every status in the database", () => {
    for (const status of ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"]) {
      expect(isJobStatus(status)).toBe(true);
    }
  });
});
