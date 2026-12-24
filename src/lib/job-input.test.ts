import { describe, expect, it } from "vitest";
import {
  isJobStatus,
  maxNotesLength,
  maxSearchLength,
  maxTextLength,
  parseFilters,
  parseJobDetails,
  parseJobId,
  parseJobUrl,
  parseStatusUpdate,
} from "./job-input";

function form(fields: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }
  return formData;
}

describe("parseJobDetails", () => {
  it("trims the text and keeps a valid link and notes", () => {
    expect(
      parseJobDetails(
        form({
          company: "  Acme  ",
          role: " Frontend Developer ",
          url: "https://jobs.example.com/123",
          notes: " Talked to Anna \n",
        }),
      ),
    ).toEqual({
      ok: true,
      value: {
        company: "Acme",
        role: "Frontend Developer",
        url: "https://jobs.example.com/123",
        notes: "Talked to Anna",
      },
    });
  });

  it("saves empty link and notes as null", () => {
    const result = parseJobDetails(form({ company: "Acme", role: "Dev", url: "", notes: "  " }));
    expect(result).toEqual({
      ok: true,
      value: { company: "Acme", role: "Dev", url: null, notes: null },
    });
  });

  it("needs both a company and a role", () => {
    expect(parseJobDetails(form({ company: "Acme", role: "   " })).ok).toBe(false);
    expect(parseJobDetails(form({ company: "", role: "Dev" })).ok).toBe(false);
    expect(parseJobDetails(new FormData()).ok).toBe(false);
  });

  it("stops text that is too long", () => {
    const long = "a".repeat(maxTextLength + 1);
    expect(parseJobDetails(form({ company: long, role: "Dev" })).ok).toBe(false);
    expect(parseJobDetails(form({ company: "Acme", role: long })).ok).toBe(false);
    expect(
      parseJobDetails(form({ company: "Acme", role: "Dev", notes: "a".repeat(maxNotesLength + 1) }))
        .ok,
    ).toBe(false);
  });

  it("explains why a link was stopped", () => {
    const result = parseJobDetails(
      form({ company: "Acme", role: "Dev", url: "javascript:alert(1)" }),
    );
    expect(result).toEqual({ ok: false, error: expect.stringContaining("http") });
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
    expect(parseJobId("42")).toBe(42);
    expect(parseJobId("2147483647")).toBe(2147483647);
  });

  it("stops missing, zero, negative, decimal and odd ids", () => {
    for (const value of [null, undefined, "", "0", "-1", "1.5", "abc", "1e3", " 7", "2147483648", "99999999999999999999"]) {
      expect(parseJobId(value)).toBeNull();
    }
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

describe("parseFilters", () => {
  it("reads a status and a search", () => {
    expect(parseFilters({ status: "OFFER", q: "  acme " })).toEqual({
      status: "OFFER",
      search: "acme",
    });
    expect(parseFilters({ status: "followup" }).status).toBe("followup");
  });

  it("ignores unknown statuses, repeated params and missing values", () => {
    expect(parseFilters({})).toEqual({ status: null, search: "" });
    expect(parseFilters({ status: "HIRED" }).status).toBeNull();
    expect(parseFilters({ status: ["OFFER", "APPLIED"], q: ["a", "b"] })).toEqual({
      status: null,
      search: "",
    });
  });

  it("cuts a very long search", () => {
    expect(parseFilters({ q: "a".repeat(500) }).search).toHaveLength(maxSearchLength);
  });
});

describe("isJobStatus", () => {
  it("knows every status in the database", () => {
    for (const status of ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"]) {
      expect(isJobStatus(status)).toBe(true);
    }
  });
});
