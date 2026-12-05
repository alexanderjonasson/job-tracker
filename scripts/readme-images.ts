// Takes the screenshots in docs/ from a running app with demo data.
//
// Usage: start the app, then npm run readme-images. It signs in with the
//        demo button, so the example data is always the same.
import { chromium, type Page } from "@playwright/test";

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((t) => localStorage.setItem("theme", t), theme);
  await page.reload();
}

// Waits for the streamed content and the animations, and hides the Next.js dev tools badge
async function snap(page: Page, waitFor: string, path: string) {
  await page.getByText(waitFor).first().waitFor();
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  // Lets the entrance animations finish, so nothing is caught halfway
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  await page.screenshot({ path });
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });

  await page.goto(baseUrl);
  await setTheme(page, "light");
  await snap(page, "Know where every application stands", "docs/start.png");

  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.waitForURL("**/jobs");

  await setTheme(page, "light");
  await snap(page, "Answered", "docs/applications.png");

  await page.goto(`${baseUrl}/jobs?view=board`);
  await snap(page, "Granite Software", "docs/board.png");
  await page.goto(`${baseUrl}/jobs`);

  await page.getByRole("link", { name: "Oakline Bank" }).click();
  await page.getByRole("heading", { name: "Oakline Bank", level: 1 }).waitFor();
  await setTheme(page, "dark");
  await snap(page, "Timeline", "docs/details-dark.png");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/jobs?status=followup`);
  await snap(page, "days, no answer", "docs/mobile-dark.png");

  await browser.close();
}

main();
