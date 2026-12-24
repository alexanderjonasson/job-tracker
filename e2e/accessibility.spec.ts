import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { setOwnAddress } from "./helpers";

// axe-core checks contrast, labels, landmarks and more, in both themes
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });

    test("the start page and sign in have no accessibility problems", async ({ page }) => {
      for (const path of ["/", "/sign-in"]) {
        await page.goto(path);
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      }
    });

    test("the list and the board have no accessibility problems", async ({ page }) => {
      await setOwnAddress(page);
      await page.goto("/");
      await page.getByRole("button", { name: "Try the demo" }).click();
      await expect(page.getByRole("heading", { name: "Applications", level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

      await page.goto("/jobs?view=board");
      await expect(page.getByText("Granite Software")).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  });
}
