import { expect, test } from "@playwright/test";

test("homepage composition", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".portrait-image")).toHaveJSProperty(
    "complete",
    true,
  );
  await expect(page).toHaveScreenshot("homepage.png", { fullPage: true });
});

test("homelab diagrams and case-study composition", async ({ page }) => {
  await page.goto("/projects/infrastructure-security-homelab");
  await page.evaluate(() => document.fonts.ready);
  await expect(
    page.getByRole("heading", { name: "Proxmox topology", level: 2 }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("homelab.png", { fullPage: true });
});
