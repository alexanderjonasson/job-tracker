import { type Page, expect, test } from "@playwright/test";
import { signUp, setOwnAddress } from "./helpers";

const password = "a-long-password";

async function trySignIn(page: Page, email: string, pass: string) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(pass);
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
}

const alert = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text });

async function newAccount(page: Page) {
  const email = await signUp(page);
  await page.context().clearCookies();
  return email;
}

test("after 5 wrong passwords even the right one is refused for a while", async ({ page }) => {
  const email = await newAccount(page);
  for (let i = 0; i < 5; i++) {
    // Changing the case doesn't give new guesses
    await trySignIn(page, i % 2 ? email : email.toUpperCase(), "wrong-password");
    await expect(alert(page, "Invalid email or password")).toBeVisible();
  }
  await trySignIn(page, email, password);
  await expect(alert(page, "Too many failed sign-ins")).toBeVisible();
  await expect(page).toHaveURL("/sign-in");
});

test("guesses sent at the same moment can't get past the limit", async ({ page }) => {
  const email = await newAccount(page);
  const [guess] = await Promise.all([
    page.waitForRequest((request) => request.method() === "POST"),
    trySignIn(page, email, "wrong-password"),
  ]);
  await expect(alert(page, "Invalid email or password")).toBeVisible();

  // The same request 15 times at once. The first guess above was one of the 5.
  const headers = await guess.allHeaders();
  delete headers["content-length"];
  const answers = await Promise.all(
    Array.from({ length: 15 }, async () =>
      (await page.request.post(guess.url(), { headers, data: guess.postDataBuffer()! })).text(),
    ),
  );
  expect(answers.filter((text) => text.includes("Invalid email or password")).length).toBeLessThanOrEqual(4);
  expect(answers.filter((text) => text.includes("Too many failed sign-ins")).length).toBeGreaterThanOrEqual(11);
});

test("a successful sign-in clears earlier wrong passwords", async ({ page }) => {
  const email = await newAccount(page);
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 4; i++) {
      await trySignIn(page, email, "wrong-password");
      await expect(alert(page, "Invalid email or password")).toBeVisible();
    }
    await trySignIn(page, email, password);
    await expect(page).toHaveURL("/jobs");
    await page.context().clearCookies();
  }
});

test("one address can only make 5 accounts an hour, and the demo says so", async ({ page }) => {
  await setOwnAddress(page);
  const startDemo = async () => {
    await page.context().clearCookies();
    await page.goto("/");
    await page.getByRole("button", { name: "Try the demo" }).click();
  };
  for (let i = 0; i < 5; i++) {
    await startDemo();
    await expect(page).toHaveURL("/jobs");
  }
  await startDemo();
  await expect(alert(page, "Too many new accounts")).toBeVisible();
  await expect(page).toHaveURL("/");

  // Someone else is not affected
  await setOwnAddress(page);
  await startDemo();
  await expect(page).toHaveURL("/jobs");
});
