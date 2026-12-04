import { expect, test } from "@playwright/test";
import { addJob, signUp } from "./helpers";

test("add an application, write notes and move it to interview", async ({ page }) => {
  await signUp(page);
  await expect(page.getByText("No applications yet")).toBeVisible();

  await addJob(page, "Acme", "Frontend Developer");
  await page.getByRole("link", { name: "Acme" }).click();
  await expect(page.getByRole("heading", { name: "Acme", level: 1 })).toBeVisible();

  await page.getByRole("textbox", { name: /Notes/ }).fill("Recruiter is called Anna");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.getByRole("combobox", { name: "Status" }).selectOption("INTERVIEW");
  await page.getByRole("button", { name: "Update" }).click();
  const timeline = page.getByRole("region", { name: "Timeline" });
  await expect(timeline.getByText("Interview")).toBeVisible();
  await expect(timeline.getByText("Applied")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("textbox", { name: /Notes/ })).toHaveValue("Recruiter is called Anna");

  await page.getByRole("link", { name: "All applications" }).click();
  await expect(page.getByRole("definition").filter({ hasText: "100%" })).toBeVisible();
});

test("a bad link is explained and what was typed is kept", async ({ page }) => {
  await signUp(page);
  const form = page.locator("details");
  await form.getByLabel("Company").fill("Acme");
  await form.getByLabel("Role").fill("Developer");
  // type="url" would stop this in the browser, so remove it to test the server
  await form.getByLabel(/Link to the job ad/).evaluate((el) => el.setAttribute("type", "text"));
  await form.getByLabel(/Link to the job ad/).fill("javascript:alert(1)");
  await form.getByRole("button", { name: "Add application" }).click();

  await expect(page.getByText("The link has to start with http:// or https://.")).toBeVisible();
  await expect(form.getByLabel("Company")).toHaveValue("Acme");
});

test("search and status filters", async ({ page }) => {
  await signUp(page);
  await addJob(page, "Acme", "Frontend Developer", "Remote friendly");
  await addJob(page, "Globex", "Backend Developer");

  await page.getByRole("searchbox").fill("remote");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("link", { name: "Acme" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Globex" })).toHaveCount(0);

  await page.goto("/jobs?status=OFFER");
  await expect(page.getByText("Nothing matches.")).toBeVisible();
});

test("delete an application", async ({ page }) => {
  await signUp(page);
  await addJob(page, "Acme", "Developer");
  await page.getByRole("button", { name: "Delete Acme" }).click();
  await expect(page.getByText("No applications yet")).toBeVisible();
});
