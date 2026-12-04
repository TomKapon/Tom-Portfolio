import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

const lab = "/projects/infrastructure-security-homelab";
const pipeline = "/projects/portfolio-ci-cd-testing";

async function revealPlot(viewer: Locator) {
  const plot = viewer.getByRole("region", { name: /scrollable/i }).first();
  await plot.evaluate((element) =>
    element.scrollIntoView({ block: "start", behavior: "instant" }),
  );
  await expect(plot).toHaveAttribute("data-playing", "");
  await expect(
    plot.locator(".diagram-svg:visible .diagram-trace").first(),
  ).toHaveCount(1);
  return plot;
}

function progress(plot: Locator) {
  return plot
    .locator(".diagram-svg:visible .diagram-trace")
    .first()
    .evaluate((element) =>
      Number(element.getAnimations()[0]?.currentTime ?? 0),
    );
}

test("shows timed flow while stationary on each homepage diagram", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const title of [
    "Homelab logical map",
    "Portfolio delivery pipeline",
    "How I use AI in the work",
  ]) {
    const viewer = page.locator(`[data-diagram="${title}"]`);
    const plot = await revealPlot(viewer);
    const initial = await progress(plot);
    const scroll = await page.evaluate(() => window.scrollY);
    await expect.poll(() => progress(plot)).toBeGreaterThan(initial + 100);
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  }
});

test("plays timed flows in every lab view and the CI case study", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(lab);
  for (const title of [
    "Home network",
    "Proxmox topology",
    "Services by machine",
    "Service publishing",
    "Observability",
  ]) {
    const plot = await revealPlot(page.locator(`[data-diagram="${title}"]`));
    const initial = await progress(plot);
    const scroll = await page.evaluate(() => window.scrollY);
    await expect.poll(() => progress(plot)).toBeGreaterThan(initial + 100);
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  }
  await page.goto(pipeline);
  const plot = await revealPlot(
    page.locator('[data-diagram="Portfolio delivery pipeline"]'),
  );
  const initial = await progress(plot);
  await expect.poll(() => progress(plot)).toBeGreaterThan(initial + 100);
});

test("pauses, replays, respects visibility, and animates inside the expanded dialog", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(lab);
  const viewer = page.locator('[data-diagram="Home network"]');
  const plot = await revealPlot(viewer);
  await expect.poll(() => progress(plot)).toBeGreaterThan(250);
  await viewer
    .getByRole("button", { name: "Pause", exact: true })
    .evaluate((button) => (button as HTMLButtonElement).click());
  await expect(plot).not.toHaveAttribute("data-playing", "");
  await expect
    .poll(() =>
      plot
        .locator(".diagram-svg:visible .diagram-trace")
        .first()
        .evaluate((element) => element.getAnimations()[0].playState),
    )
    .toBe("paused");
  const frozen = await progress(plot);
  await page.waitForTimeout(175);
  expect(await progress(plot)).toBeCloseTo(frozen, 0);
  await viewer
    .getByRole("button", { name: "Replay", exact: true })
    .evaluate((button) => (button as HTMLButtonElement).click());
  await expect.poll(() => progress(plot)).toBeLessThan(frozen);
  await expect.poll(() => progress(plot)).toBeGreaterThan(200);
  const scrollAt = await page.evaluate(() => window.scrollY);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(plot).not.toHaveAttribute("data-playing", "");
  await page.evaluate(
    (top) => window.scrollTo({ top, behavior: "instant" }),
    scrollAt,
  );
  await expect(plot).toHaveAttribute("data-playing", "");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(plot).not.toHaveAttribute("data-playing", "");
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(plot).toHaveAttribute("data-playing", "");
  await viewer.getByRole("button", { name: "Expand", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const expanded = await revealPlot(dialog);
  const before = await progress(expanded);
  await expect.poll(() => progress(expanded)).toBeGreaterThan(before + 100);
  await expect(dialog.locator(".flow-step")).toContainText("Step 2 of 3");
  const ids = await page
    .locator("svg [id]")
    .evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await page.keyboard.press("Escape");
  await expect(
    viewer.getByRole("button", { name: "Expand", exact: true }),
  ).toBeFocused();
});

for (const width of [390, 1024, 1440]) {
  test(`makes the inventory and manual flow visible with reduced motion at ${width}px`, async ({
    page,
  }) => {
    test.skip(
      test.info().project.name !== "chromium",
      "Responsive inventory uses the pinned Chromium layout environment.",
    );
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(lab);
    const cards = page.locator("#services .inventory-card");
    await expect(cards).toHaveCount(9);
    for (const card of await cards.all()) {
      await card.locator("summary").click();
      await expect(
        card.locator(".inventory-services li").first(),
      ).toBeVisible();
    }
    await expect(page.locator("#inventory-vm-101")).toContainText(
      "Stopped at final check",
    );
    await expect(
      page.locator("#inventory-vm-101 .inventory-services"),
    ).not.toContainText("Confirmed running");
    await expect(page.locator("#inventory-vm-104")).toContainText(
      "vtnet2 · vmbr2DMZ",
    );
    const services = page.locator('[data-diagram="Services by machine"]');
    await services
      .getByLabel("Illustrative flow")
      .selectOption({ label: "Guacamole dependencies" });
    await expect(services.locator(".flow-step")).toContainText("guacd");
    await services.getByRole("button", { name: "Next step" }).click();
    await expect(services.locator(".flow-step")).toContainText("PostgreSQL");
    await expect(page.locator(".diagram-trace")).toHaveCount(0);
    await page
      .locator("#inventory-vm-101")
      .getByRole("link", { name: "Locate in Proxmox topology" })
      .click();
    await expect(
      page.locator("#topology").getByLabel("Find a component"),
    ).toHaveValue("development");
    const dev = page.locator("#inventory-vm-101");
    await dev.locator("summary").click();
    await expect(dev).not.toHaveAttribute("open", "");
    await page
      .locator("#topology")
      .getByRole("link", { name: "View machine services" })
      .click();
    await expect(dev).toHaveAttribute("open", "");
    await expect(
      page.getByLabel("Find a machine and its services"),
    ).toHaveValue("vm-101");
  });
}
