import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

const lab = "/projects/infrastructure-security-homelab";
const pipeline = "/projects/portfolio-ci-cd-testing";

async function revealPlot(viewer: Locator) {
  const plot = viewer.getByRole("region", { name: /^Current flow step:/ });
  // Start the viewport test after the client flow controls and fonts are ready.
  await expect(
    viewer.getByRole("button", { name: "Pause animation", exact: true }),
  ).toBeVisible();
  await plot.evaluate(async (element) => {
    await document.fonts.ready;
    element.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await expect(plot).toBeInViewport({ ratio: 0.95 });
  await expect(plot).toHaveAttribute("data-playing", "");
  await expect(
    plot.locator(".diagram-svg:visible .diagram-trace").first(),
  ).toHaveCount(1);
  return plot;
}

async function expectPathInViewport(plot: Locator) {
  await expect
    .poll(() =>
      plot.locator(".diagram-trace").evaluateAll(
        (paths) =>
          paths.length > 0 &&
          paths.every((path) => {
            const box = path.getBoundingClientRect();
            return (
              (box.width > 0 || box.height > 0) &&
              box.top >= 0 &&
              box.bottom <= window.innerHeight &&
              box.left >= 0 &&
              box.right <= window.innerWidth
            );
          }),
      ),
    )
    .toBe(true);
}

function progress(plot: Locator) {
  return plot
    .locator(".diagram-svg:visible .diagram-trace")
    .first()
    .evaluate((element) =>
      Number(element.getAnimations()[0]?.currentTime ?? 0),
    );
}

function pausedProgress(plot: Locator) {
  return plot
    .locator(".diagram-trace")
    .first()
    .evaluate(async (marker) => {
      const animation = marker.getAnimations()[0];
      await animation.ready;
      return Number(animation.currentTime);
    });
}

function currentCaption(plot: Locator) {
  return plot.locator(".flow-step:not([aria-hidden])");
}

async function finishStep(plot: Locator) {
  await plot
    .locator(".diagram-trace")
    .first()
    .evaluate(async (trace) => {
      const animation = trace.getAnimations()[0];
      await animation.ready;
      animation.finish();
    });
}

test("shows timed flow after opening the homepage preview", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const viewer = page.locator('[data-diagram="Homelab logical map"]');
  await expect(viewer).toBeHidden();
  await page
    .getByText("Show an example network route", { exact: true })
    .click();
  const plot = await revealPlot(viewer);
  const initial = await progress(plot);
  const scroll = await page.evaluate(() => window.scrollY);
  await expect.poll(() => progress(plot)).toBeGreaterThan(initial + 100);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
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

test("pauses, resumes, respects visibility, and animates inside the expanded dialog", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(lab);
  const viewer = page.locator('[data-diagram="Home network"]');
  const plot = await revealPlot(viewer);
  await expect.poll(() => progress(plot)).toBeGreaterThan(250);
  await viewer
    .getByRole("button", { name: "Pause animation", exact: true })
    .click();
  await expect(plot).not.toHaveAttribute("data-playing", "");
  await expect
    .poll(() =>
      plot
        .locator(".diagram-svg:visible .diagram-trace")
        .first()
        .evaluate((element) => element.getAnimations()[0].playState),
    )
    .toBe("paused");
  const frozen = await pausedProgress(plot);
  const caption = await currentCaption(plot).textContent();
  await page.waitForTimeout(175);
  expect(await progress(plot)).toBeCloseTo(frozen, 0);
  await expect(currentCaption(plot)).toHaveText(caption!);
  await viewer.getByRole("button", { name: "Resume animation" }).click();
  await expect.poll(() => progress(plot)).toBeGreaterThan(frozen + 100);
  await expect(currentCaption(plot)).toHaveText(caption!);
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
  await viewer
    .getByRole("button", { name: "Expand diagram", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  const expanded = await revealPlot(dialog);
  const before = await progress(expanded);
  await expect.poll(() => progress(expanded)).toBeGreaterThan(before + 100);
  await finishStep(expanded);
  await expect(currentCaption(expanded)).toContainText("Step 2 of 3");
  const ids = await page
    .locator("svg [id]")
    .evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await page.keyboard.press("Escape");
  await expect(
    viewer.getByRole("button", { name: "Expand diagram", exact: true }),
  ).toBeFocused();
});

test("cycles complete sequences and keeps the mobile captions, paths, and layout in sync", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(pipeline);
  const delivery = page.locator('[data-diagram="Portfolio delivery pipeline"]');
  const plot = await revealPlot(delivery);
  const initialHeight = (await plot.boundingBox())!.height;
  const scroll = await page.evaluate(() => scrollY);
  await expect(delivery.getByRole("button", { name: /animation/ })).toHaveCount(
    1,
  );
  await expect(currentCaption(plot)).toContainText("Step 1 of 3.");
  await finishStep(plot);
  await expect(currentCaption(plot)).toContainText(
    "Step 2 of 3. Quality, tests and build",
  );
  await expect(plot.locator('[data-node-id="install"]')).toHaveCount(1);
  await finishStep(plot);
  await expect(currentCaption(plot)).toContainText(
    "Step 3 of 3. The Validation gate waits",
  );
  await expect(plot.locator('[data-node-id="validation"]')).toHaveCount(1);
  await expectPathInViewport(plot);
  expect((await plot.boundingBox())!.height).toBe(initialHeight);
  await finishStep(plot);
  await expect(currentCaption(plot)).toContainText("Step 1 of 3.");
  expect(await page.evaluate(() => scrollY)).toBe(scroll);

  await page.goto(lab);
  const services = page.locator('[data-diagram="Services by machine"]');
  const dependencies = await revealPlot(services);
  const sequence = [
    ["Step 1 of 2. The Authentik server", "auth-server"],
    ["Step 2 of 2. The Authentik worker", "auth-worker"],
    ["Step 1 of 2. In the recorded setup, Guacamole uses guacd", "guacd"],
    ["Step 2 of 2. Guacamole also uses", "guacamole-db"],
    ["Step 1 of 2. The Authentik server", "auth-server"],
  ];
  for (const [index, [description, node]] of sequence.entries()) {
    if (index) await finishStep(dependencies);
    await expect(currentCaption(dependencies)).toContainText(description);
    await expect(dependencies.locator(`[data-node-id="${node}"]`)).toHaveCount(
      1,
    );
  }
});

test("does not consume a mobile flow while only the tall topology is in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(lab);
  const viewer = page.locator('[data-diagram="Proxmox topology"]');
  const topology = viewer.getByRole("region", {
    name: "Scrollable Proxmox topology",
    exact: true,
  });
  const playback = viewer.getByRole("region", {
    name: "Current flow step: Proxmox topology",
    exact: true,
  });
  await topology.evaluate((element) =>
    element.scrollIntoView({ block: "start", behavior: "instant" }),
  );
  await expect(topology).toBeInViewport();
  await expect(playback).not.toBeInViewport();
  await expect(playback).not.toHaveAttribute("data-playing", "");
  const initial = await progress(playback);
  await page.waitForTimeout(2400);
  expect(await progress(playback)).toBeCloseTo(initial, 0);
  await expect(currentCaption(playback)).toContainText("Step 1 of");
});

test("locates a far-down mobile guest and focuses its visible topology node", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(lab);
  const machine = page.locator("#inventory-staging");
  await machine.locator("summary").click();
  await machine
    .getByRole("link", { name: "Locate in Proxmox topology" })
    .click();
  const topology = page.locator("#topology");
  const node = topology.locator(
    '.diagram-scroll .diagram-node[data-node-id="rhel"]:visible',
  );
  // Chromium rounds a fully visible transformed SVG slightly below 1.
  await expect(node).toBeInViewport({ ratio: 0.999 });
  await expect(node).toBeFocused();
  await expect(node).toHaveAttribute("aria-pressed", "true");
  await expect(topology.getByLabel("Find a component")).toHaveValue("rhel");
});

for (const width of [390, 1024, 1440]) {
  test(`makes the inventory and full transcript visible with reduced motion at ${width}px`, async ({
    page,
  }) => {
    test.skip(
      test.info().project.name !== "chromium",
      "Responsive inventory uses the pinned Chromium layout environment.",
    );
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(lab);
    await expect(page.locator("#services")).toContainText(
      "Snapshot from 3 December 2026",
    );
    const publishing = page.locator("#publishing");
    await expect(publishing.locator(".diagram-key").first()).toContainText(
      "Unverified",
    );
    await expect(
      publishing.locator(".diagram-relationships").first(),
    ).toContainText("Unverified");
    await expect(
      publishing.locator(".diagram-relationships").last(),
    ).toContainText("Historical");
    const cards = page.locator("#services .inventory-card");
    const openCards = page.locator("#services .inventory-card[open]");
    await expect(cards).toHaveCount(9);
    for (const card of await cards.all()) {
      await card.locator("summary").click();
      await expect(card).toHaveAttribute("open", "");
      await expect(openCards).toHaveCount(1);
      await expect(
        card.locator(".inventory-services li").first(),
      ).toBeVisible();
    }
    await expect(page.locator("#inventory-development")).toContainText(
      "Production",
    );
    await expect(
      page.locator("#inventory-development .inventory-services"),
    ).toContainText("Seen before shutdown");
    await expect(page.locator("#inventory-gateway")).toContainText(
      "Production · DMZ · Staging",
    );
    const services = page.locator('[data-diagram="Services by machine"]');
    await expect(
      services.getByRole("button", { name: /animation/ }),
    ).toHaveCount(0);
    const transcript = services.locator(".flow-transcript");
    await transcript.getByText("Read all steps").click();
    await expect(transcript).toContainText("Guacamole uses guacd");
    await expect(transcript).toContainText("uses its own PostgreSQL");
    await expect(transcript.getByRole("listitem")).toHaveCount(4);
    await expect(page.locator(".diagram-trace")).toHaveCount(0);
    await page
      .getByLabel("Find a machine and its services")
      .selectOption("development");
    await expect(openCards).toHaveCount(1);
    await page
      .locator("#inventory-development")
      .getByRole("link", { name: "Locate in Proxmox topology" })
      .click();
    await expect(
      page.locator("#topology").getByLabel("Find a component"),
    ).toHaveValue("development");
    const located = page.locator(
      '#topology .diagram-scroll .diagram-node[data-node-id="development"]:visible',
    );
    await expect(located).toBeInViewport({ ratio: 0.999 });
    await expect(located).toBeFocused();
    const dev = page.locator("#inventory-development");
    await dev.locator("summary").click();
    await expect(dev).not.toHaveAttribute("open", "");
    await page
      .locator("#topology")
      .getByRole("link", { name: "View machine services" })
      .click();
    await expect(dev).toHaveAttribute("open", "");
    await expect(openCards).toHaveCount(1);
    await expect(
      page.getByLabel("Find a machine and its services"),
    ).toHaveValue("development");
  });
}
