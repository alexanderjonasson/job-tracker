import { expect, test } from "@playwright/test";
import { addJob, addJobForm, signUp, setOwnAddress } from "./helpers";

// React ignores events for a moment while a view transition starts, and a test is fast
// enough to pick a status right then. Without the animation there is no such moment.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(Document.prototype, "startViewTransition"));
});

test("add an application, write notes and move it to interview", async ({ page }) => {
  await signUp(page);
  await expect(page.getByText("Nothing here yet.")).toBeVisible();

  await addJob(page, "Acme", "Frontend Developer");
  await page.getByRole("link", { name: "Acme" }).click();
  await expect(page.getByRole("heading", { name: "Acme", level: 1 })).toBeVisible();

  await page.getByRole("textbox", { name: /Notes/ }).fill("Recruiter is called Anna");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("INTERVIEW");
  const timeline = page.getByRole("region", { name: "Timeline" });
  await expect(timeline.getByText("Interview")).toBeVisible();
  await expect(timeline.getByText("Applied")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Status", exact: true })).toHaveValue("INTERVIEW");

  await page.reload();
  await expect(page.getByRole("textbox", { name: /Notes/ })).toHaveValue("Recruiter is called Anna");

  await page.getByRole("link", { name: "All applications" }).click();
  await expect(page.getByRole("definition").filter({ hasText: "100%" })).toBeVisible();
});

test("arrow keys browse the statuses and only the chosen one is saved", async ({ page }) => {
  await signUp(page);
  await addJob(page, "Acme", "Developer");
  await page.getByRole("link", { name: "Acme" }).click();

  const status = page.getByRole("combobox", { name: "Status", exact: true });
  await status.focus();
  await status.press("ArrowDown");
  await status.press("ArrowDown");
  await expect(status).toBeFocused();
  await status.press("Enter");
  await expect(status).toBeFocused();

  const timeline = page.getByRole("region", { name: "Timeline" });
  await expect(timeline.getByText("Offer")).toBeVisible();
  // React resets uncontrolled fields after an action; the select must keep the new status
  await expect(status).toHaveValue("OFFER");
  await page.reload();
  await expect(timeline.getByRole("listitem")).toHaveCount(2);
  await expect(timeline.getByText("Interview")).toHaveCount(0);
});

test("a bad link is explained and what was typed is kept", async ({ page }) => {
  await signUp(page);
  // With no applications yet the form is already open
  const form = addJobForm(page);
  await form.getByLabel("Company").fill("Acme");
  await form.getByLabel("Role").fill("Developer");
  // type="url" would stop this in the browser, so remove it to test the server
  await form.getByLabel(/Link to the job ad/).evaluate((el) => el.setAttribute("type", "text"));
  await form.getByLabel(/Link to the job ad/).fill("javascript:alert(1)");
  await form.getByRole("button", { name: "Add application" }).click();

  await expect(page.getByText("The link has to start with http:// or https://.")).toBeVisible();
  // The focus moves to the message instead of being lost when the form is rebuilt
  await expect(page.locator("p:focus")).toHaveText("The link has to start with http:// or https://.");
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

test("move applications between columns on the board", async ({ page }) => {
  await signUp(page);
  await addJob(page, "Acme", "Frontend Developer");
  await addJob(page, "Globex", "Backend Developer");

  await page.getByRole("link", { name: "Board" }).click();
  await expect(page).toHaveURL("/jobs?view=board");
  const column = (name: string) => page.getByRole("region", { name: new RegExp(`^${name}`) });

  // Dragging a card moves it
  await page.getByRole("listitem").filter({ hasText: "Acme" }).dragTo(column("Interview"));
  await expect(column("Interview").getByRole("link", { name: "Acme" })).toBeVisible();

  // The select on a card does the same without a mouse
  await page.getByRole("combobox", { name: "Status for Globex" }).selectOption("OFFER");
  await expect(column("Offer").getByRole("link", { name: "Globex" })).toBeVisible();

  // From the keyboard, focus follows the card into its new column
  const acme = page.getByRole("combobox", { name: "Status for Acme" });
  await acme.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(column("Offer").getByRole("link", { name: "Acme" })).toBeVisible();
  await expect(acme).toBeFocused();
  await page.getByRole("combobox", { name: "Status for Acme" }).selectOption("INTERVIEW");
  // Saved before the page is loaded again
  await expect(column("Interview").getByRole("link", { name: "Acme" })).toBeVisible();

  await page.reload();
  await expect(column("Interview").getByRole("link", { name: "Acme" })).toBeVisible();
  await expect(column("Offer").getByRole("link", { name: "Globex" })).toBeVisible();
});

test("undo a mistaken move, on the board and from the timeline", async ({ page }) => {
  // Room for the whole board: having to scroll first breaks Playwright's drag
  await page.setViewportSize({ width: 1280, height: 1200 });
  await signUp(page);
  await addJob(page, "Acme", "Developer");
  await page.getByRole("link", { name: "Board" }).click();
  await expect(page).toHaveURL("/jobs?view=board");
  const column = (name: string) => page.getByRole("region", { name: new RegExp(`^${name}`) });
  const status = page.getByRole("combobox", { name: "Status for Acme" });

  await page.getByRole("listitem").filter({ hasText: "Acme" }).dragTo(column("Offer"));
  await expect(page.getByText("Acme moved to Offer.")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(column("Applied").getByRole("link", { name: "Acme" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);

  await status.selectOption("INTERVIEW");
  await expect(page.getByText("Acme moved to Interview.")).toBeVisible();
  await status.selectOption("REJECTED");
  await expect(page.getByText("Acme moved to Rejected.")).toBeVisible();

  // Only the last step goes; the interview was real
  await page.getByRole("link", { name: "Acme" }).click();
  await page.getByRole("button", { name: "Undo the last step" }).click();
  const timeline = page.getByRole("region", { name: "Timeline" });
  await expect(timeline.getByRole("listitem")).toHaveText([/Applied/, /Interview/]);
  await page.getByRole("button", { name: "Undo the last step" }).click();
  await expect(timeline.getByRole("listitem")).toHaveText([/Applied/]);
  await expect(page.getByRole("button", { name: /^Undo/ })).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Status", exact: true })).toHaveValue("APPLIED");
});

test("delete an application after confirming", async ({ page }) => {
  await signUp(page);
  await addJob(page, "Acme", "Developer");

  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Delete Acme" }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "Acme" })).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete Acme" }).click();
  await expect(page.getByText("Nothing here yet.")).toBeVisible();
});

test("delete from the details page after confirming", async ({ page }) => {
  await signUp(page);
  await addJob(page, "Acme", "Developer");
  await page.getByRole("link", { name: "Acme" }).click();

  let question = "";
  page.once("dialog", (dialog) => {
    question = dialog.message();
    return dialog.accept();
  });
  await page.getByRole("button", { name: "Delete application" }).click();
  await expect(page).toHaveURL("/jobs");
  expect(question).toContain("Acme");
  await expect(page.getByText("Nothing here yet.")).toBeVisible();
});

test("the demo opens a fresh account with example data", async ({ page }) => {
  await setOwnAddress(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL("/jobs");
  await expect(page.getByText("You're in a demo account")).toBeVisible();
  await expect(page.getByRole("link", { name: "Northwind Systems" })).toBeVisible();

  // Each visitor gets an account of their own, so changes here touch no one else
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete Northwind Systems" }).click();
  await expect(page.getByRole("link", { name: "Northwind Systems" })).toHaveCount(0);
});

test("the list fits beside the sidebar on a small laptop", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await signUp(page);
  await addJob(page, "Northwind Systems", "Junior Full-stack Developer");

  const table = page.getByRole("table");
  const fits = await table.evaluate((t) => t.parentElement!.scrollWidth <= t.parentElement!.clientWidth);
  expect(fits).toBe(true);
  await expect(page.getByRole("button", { name: "Delete Northwind Systems" })).toBeInViewport({ ratio: 1 });
});
