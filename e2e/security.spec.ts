import { expect, type Locator, test } from "@playwright/test";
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

  // Bob sends Alice's id from the forms on his own pages. Each answer is awaited, or the
  // check below could run before the server has done anything.
  await bob.goto("/jobs");
  await addJob(bob, "Bob's job", "Developer");
  const sendAliceId = async (control: Locator, send: () => Promise<unknown>) => {
    await control.evaluate((el: HTMLButtonElement | HTMLSelectElement, value) => {
      el.form!.querySelector('input[name="id"]')!.setAttribute("value", value);
    }, id);
    const waiting = bob.waitForResponse((response) => response.request().method() === "POST");
    await send();
    const answer = await waiting;
    await answer.finished();
    // Alice's id really was sent, so the test can't pass by asking for Bob's own job
    expect(answer.request().postData()).toMatch(new RegExp(`name="[^"]*id"\\s+${id}\\s`));
  };
  bob.on("dialog", (dialog) => dialog.accept());

  const status = bob.getByRole("combobox", { name: "Status for Bob's job" });
  await sendAliceId(status, () => status.selectOption("OFFER"));
  await bob.goto("/jobs");
  const remove = bob.getByRole("button", { name: "Delete Bob's job" });
  await sendAliceId(remove, () => remove.click());
  await bob.goto("/jobs");
  await bob.getByRole("link", { name: "Bob's job" }).click();
  // Exact and by role: the list's search box ("Search company…") stays in the page, hidden
  await bob.getByRole("textbox", { name: "Company", exact: true }).fill("Bob was here");
  const save = bob.getByRole("button", { name: "Save changes" });
  await sendAliceId(save, () => save.click());

  await alice.reload();
  await expect(alice.getByRole("heading", { name: "Secret Corp", level: 1 })).toBeVisible();
  await expect(alice.getByRole("region", { name: "Timeline" }).getByText("Offer")).toHaveCount(0);
});

test("a number too large to be an id gives the normal 404", async ({ page }) => {
  await signUp(page);
  await page.goto("/jobs/9999999999");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
});

// Signing in and up this way would skip the limits on attempts
test("nothing can be changed through Better Auth's own endpoints", async ({ request }) => {
  for (const path of ["sign-in/email", "sign-up/email", "change-password", "delete-user", "update-user"]) {
    const response = await request.post(`/api/auth/${path}`, { data: {} });
    expect(response.status(), path).toBe(405);
  }
});

// The nightly clean-up deletes every account on the demo domain, so a real
// account there would vanish after a day. Only "Try the demo" makes them.
test("nobody can sign up with a demo address", async ({ page }) => {
  const email = `Me-${crypto.randomUUID()}@Demo.Example.com`;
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
    await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("OFFER");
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
