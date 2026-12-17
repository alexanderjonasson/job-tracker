import { expect, test } from "@playwright/test";

// The start page's board works without an account and saves nothing
test("the start page board moves a card and updates the numbers", async ({ page }) => {
  await page.goto("/");
  const offers = page.getByText("Offers", { exact: true }).locator("xpath=following-sibling::dd");
  const offerColumn = page.getByRole("region", { name: /^Offer/ });
  const select = page.getByRole("combobox", { name: "Status for Kestrel Games" });
  await expect(offers).toHaveText("1");

  // By keyboard: the arrow key only browses, Enter makes the move, and focus
  // follows the card to its new column
  await select.focus();
  await page.keyboard.press("ArrowDown");
  await expect(offerColumn.getByText("Kestrel Games")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(offerColumn.getByText("Kestrel Games")).toBeVisible();
  await expect(select).toBeFocused();
  await expect(offers).toHaveText("2");
  await expect(page.getByRole("status")).toHaveText("Kestrel Games moved to Offer.");

  // With the mouse the pick moves the card at once
  await page.getByRole("combobox", { name: "Status for Northwind Systems" }).selectOption("REJECTED");
  await expect(page.getByRole("region", { name: /^Rejected/ }).getByText("Northwind Systems")).toBeVisible();

  // Nothing was saved
  await page.reload();
  await expect(offerColumn.getByText("Kestrel Games")).toHaveCount(0);
});

test("the start page flags applications that need a follow-up", async ({ page }) => {
  await page.goto("/");
  const applied = page.getByRole("region", { name: /^Applied/ });
  // Fjord Logistics (18 days) and Brightpath (24 days) are past two weeks
  await expect(applied.getByText("Time to follow up")).toHaveCount(2);
});
