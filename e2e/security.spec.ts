import { expect, test } from "@playwright/test";
import { addJob, signUp } from "./helpers";

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/jobs");
  await expect(page).toHaveURL("/sign-in");
});

test("nobody can see or change someone else's application", async ({ browser }) => {
  const alice = await browser.newPage();
  await signUp(alice, "Alice");
  await addJob(alice, "Secret Corp", "Developer");
  await alice.getByRole("link", { name: "Secret Corp" }).click();
  await expect(alice.getByRole("heading", { name: "Secret Corp", level: 1 })).toBeVisible();
  const aliceUrl = alice.url();
  const id = aliceUrl.split("/").pop()!;

  // A fresh browser context, so Bob has his own cookies
  const bob = await (await browser.newContext()).newPage();
  await signUp(bob, "Bob");
  await expect(bob.getByText("Secret Corp")).toHaveCount(0);

  await bob.goto(`/jobs/${id}`);
  await expect(bob.getByRole("heading", { name: "Not found" })).toBeVisible();

  // Bob sends a status change for Alice's id from his own list page
  await bob.goto("/jobs");
  await addJob(bob, "Bob's job", "Developer");
  await bob.locator('input[name="id"]').first().evaluate((el, value) => el.setAttribute("value", value), id);
  await bob.getByRole("combobox").first().selectOption("OFFER");
  await bob.getByRole("button", { name: "Update" }).first().click();

  await alice.reload();
  await expect(alice.getByRole("region", { name: "Timeline" }).getByText("Offer")).toHaveCount(0);
});

test("auth endpoints the app doesn't use are closed", async ({ request }) => {
  for (const path of ["change-password", "delete-user", "update-user"]) {
    const response = await request.post(`/api/auth/${path}`, { data: {} });
    expect(response.status(), path).toBe(404);
  }
});
