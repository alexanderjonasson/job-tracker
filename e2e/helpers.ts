import { type Page, expect } from "@playwright/test";

// The app limits new accounts per address, and here every test comes from the same
// one. Call it before making an account, so tests don't use up each other's limit.
export async function setOwnAddress(page: Page) {
  const part = () => Math.floor(Math.random() * 256);
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `10.${part()}.${part()}.${part()}` });
}

export async function signUp(page: Page, name = "Test User") {
  await setOwnAddress(page);
  const email = `${name.toLowerCase().replace(/\W+/g, "-")}-${crypto.randomUUID()}@example.com`;
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/jobs");
  return email;
}

export function addJobForm(page: Page) {
  return page.getByRole("region", { name: "Add application" });
}

export async function addJob(page: Page, company: string, role: string, notes = "") {
  const form = addJobForm(page);
  if (!(await form.isVisible())) {
    await page.getByRole("button", { name: "Add application" }).click();
  }
  await form.getByLabel("Company").fill(company);
  await form.getByLabel("Role").fill(role);
  if (notes) await form.getByLabel(/Notes/).fill(notes);
  await form.getByRole("button", { name: "Add application" }).click();
  await expect(page.getByRole("link", { name: company })).toBeVisible();
}
