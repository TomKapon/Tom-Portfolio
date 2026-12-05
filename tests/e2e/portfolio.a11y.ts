import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const route of [
  "/",
  "/projects",
  "/about",
  "/projects/infrastructure-security-homelab",
  "/projects/portfolio-ci-cd-testing",
  "/missing",
]) {
  test(`meets automated WCAG AA rules at ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.getByRole("heading", { level: 1 }).waitFor();
    const result = await new AxeBuilder({ page })
      .withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
        "wcag22aa",
        "best-practice",
      ])
      .analyze();
    expect(
      result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
    ).toEqual([]);
  });
}

test("keeps the mobile expanded diagram accessible after selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/infrastructure-security-homelab");
  await page
    .locator("#topology")
    .getByRole("button", { name: "Expand diagram", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^OPNsense VM 104/ })
    .click();
  const result = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    .analyze();
  expect(
    result.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target }) => target),
    })),
  ).toEqual([]);
});
