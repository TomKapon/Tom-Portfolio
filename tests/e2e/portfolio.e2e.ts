import { expect, test } from "@playwright/test";

test("renders the portfolio and navigates to verified work and background", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const home = await page.goto("/");
  expect(home?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Tom Kapon" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explore the homelab" }),
  ).toBeVisible();
  const portrait = page.locator(".portrait-image");
  await expect(portrait).toHaveJSProperty("complete", true);
  expect(
    await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await page.getByRole("link", { name: "Explore the homelab" }).click();
  await expect(page).toHaveURL(/infrastructure-security-homelab$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Infrastructure & Security Homelab",
    }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page.getByRole("heading", { name: "Experience" })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Source" })
    .click();
  await expect(
    page.locator("footer").getByRole("link", { name: "View the repository" }),
  ).toHaveAttribute("href", "https://github.com/TomKapon/Tom-Portfolio");
  expect(pageErrors).toEqual([]);
});

test("supports keyboard selection, reset, dialog and expanded description", async ({
  page,
}) => {
  await page.goto("/projects/infrastructure-security-homelab");
  const topology = page.locator("#topology").getByRole("region", {
    name: "Scrollable Proxmox topology",
    exact: true,
  });
  const node = topology.getByRole("button", {
    name: /^OPNsense VM 104/,
  });
  await node.focus();
  await page.keyboard.press("Enter");
  await expect(node).toHaveAttribute("aria-pressed", "true");
  await expect(
    page
      .getByText("All four interfaces belong to this VM.", { exact: false })
      .filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(node).toHaveAttribute("aria-pressed", "false");
  const expand = page
    .locator("#topology")
    .getByRole("button", { name: "Expand", exact: true });
  await expand.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "Proxmox topology" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(expand).toBeFocused();
  await page
    .locator("#topology")
    .getByText("Read diagram description", { exact: true })
    .click();
  await expect(page.locator("#topology .diagram-relationships")).toContainText(
    "Plex.",
  );
});

test("fits mobile, offers touch-sized navigation and honors reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const primary = page.getByRole("navigation", { name: "Primary" });
  await expect(primary.getByRole("link", { name: "Work" })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await expect(page.locator(".diagram-trace")).toHaveCount(0);
  await expect(
    page
      .locator('[data-diagram="Homelab logical map"]')
      .getByText("Illustrative flow"),
  ).toBeVisible();
  await primary.getByRole("link", { name: "Work" }).click();
  await expect(page.getByRole("heading", { name: "Projects." })).toBeVisible();
});

test("keeps the homelab diagrams readable and selectable on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/infrastructure-security-homelab");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);

  const plots = page.locator(".diagram-scroll .diagram-svg:visible");
  expect(await plots.count()).toBe(5);
  const sizing = await plots.evaluateAll((elements) =>
    elements.map((element) => {
      const svg = element as SVGSVGElement;
      const box = svg.getBoundingClientRect();
      const label = svg.querySelector(".diagram-label");
      return {
        left: box.left,
        right: box.right,
        labelSize:
          (Number.parseFloat(getComputedStyle(label!).fontSize) * box.width) /
          svg.viewBox.baseVal.width,
      };
    }),
  );
  for (const plot of sizing) {
    expect(plot.left).toBeGreaterThanOrEqual(0);
    expect(plot.right).toBeLessThanOrEqual(390);
    expect(plot.labelSize).toBeGreaterThanOrEqual(13.5);
  }

  const topology = page.locator("#topology").getByRole("region", {
    name: "Scrollable Proxmox topology",
    exact: true,
  });
  const production = topology.getByRole("button", {
    name: /^vmbr1 /,
  });
  await production.click();
  await expect(production).toHaveAttribute("aria-pressed", "true");
  await expect(
    topology.locator(".diagram-edge-label:visible").first(),
  ).toBeVisible();
  await page
    .locator("#topology")
    .getByRole("button", { name: "Reset", exact: true })
    .click();
  await expect(production).toHaveAttribute("aria-pressed", "false");
});

test("keeps historical URLs usable and all internal content links reachable", async ({
  page,
  request,
}) => {
  const old = await request.get("/projects/portfolio-ci", { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect(old.headers().location).toContain("/projects/portfolio-ci-cd-testing");
  for (const path of [
    "/",
    "/projects",
    "/about",
    "/projects/infrastructure-security-homelab",
    "/projects/portfolio-ci-cd-testing",
  ]) {
    await page.goto(path);
    const routes = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        Array.from(
          new Set(
            links.map(
              (link) => new URL((link as HTMLAnchorElement).href).pathname,
            ),
          ),
        ),
      );
    for (const route of routes)
      expect((await request.get(route)).ok(), route).toBe(true);
  }
  const response = await page.goto("/projects/missing");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found." }),
  ).toBeVisible();
});

test("validates production CSP and the independent Express service", async ({
  request,
}) => {
  const first = await request.get("/");
  const second = await request.get("/");
  const policy = first.headers()["content-security-policy"];
  expect(policy).toContain("'strict-dynamic'");
  expect(policy).not.toContain("'unsafe-inline'");
  expect(policy).not.toContain("'unsafe-eval'");
  expect(policy).not.toBe(second.headers()["content-security-policy"]);
  expect((await request.get("http://127.0.0.1:4000/health")).status()).toBe(
    200,
  );
  const response = await request.get(
    "http://127.0.0.1:4000/v1/projects?category=software",
  );
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    projects: [{ slug: "portfolio-ci-cd-testing" }],
  });
});
