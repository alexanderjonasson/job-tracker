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

  await alice.reload();
  await expect(alice.getByRole("region", { name: "Timeline" }).getByText("Offer")).toHaveCount(0);
});

test("auth endpoints the app doesn't use are closed", async ({ request }) => {
  for (const path of ["change-password", "delete-user", "update-user"]) {
    const response = await request.post(`/api/auth/${path}`, { data: {} });
    expect(response.status(), path).toBe(404);
  }
});

// The nightly clean-up deletes every account on the demo domain, so a real
// account there would vanish after a day. Only "Try the demo" makes them.
test("nobody can sign up with a demo address", async ({ page, request }) => {
  const email = `Me-${crypto.randomUUID()}@Demo.Example.com`;
  const response = await request.post("/api/auth/sign-up/email", {
    data: { name: "Me", email, password: "a-long-password" },
  });
  expect(response.status()).toBe(400);

  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Me");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("That address is kept for demo accounts")).toBeVisible();
  await expect(page).toHaveURL("/sign-up");
});

test("nobody can undo a step in someone else's application", async ({ browser }) => {
  const openWithOffer = async (name: string) => {
    const page = await (await browser.newContext()).newPage();
    await signUp(page, name);
    await addJob(page, `${name} Corp`, "Developer");
    await page.getByRole("link", { name: `${name} Corp` }).click();
    await page.getByRole("combobox", { name: "Status" }).selectOption("OFFER");
    await expect(page.getByRole("button", { name: "Undo the last step" })).toBeVisible();
    return page;
  };
  const alice = await openWithOffer("Alice");
  const bob = await openWithOffer("Bob");

  const undo = bob.getByRole("button", { name: "Undo the last step" });
  const id = alice.url().split("/").pop()!;
  await undo.evaluate((el: HTMLButtonElement, value) => {
    el.form!.querySelector('input[name="id"]')!.setAttribute("value", value);
  }, id);
  const waiting = bob.waitForResponse((response) => response.request().method() === "POST");
  await undo.click();
  const answer = await waiting;
  await answer.finished();
  expect(answer.request().postData()).toMatch(new RegExp(`name="[^"]*id"\\s+${id}\\s`));

  await alice.reload();
  await expect(alice.getByRole("region", { name: "Timeline" }).getByText("Offer")).toBeVisible();
});
