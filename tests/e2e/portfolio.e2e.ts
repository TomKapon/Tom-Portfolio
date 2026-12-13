import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("explains why contact is disabled and keeps navigation usable", async ({
    page,
  }) => {
    let posts = 0;
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/contact"
      )
        posts++;
    });
    await page.goto("/#contact");
    const form = page.locator("footer form");
    const explanation = form.getByRole("status");
    await expect(explanation).toBeVisible();
    await expect(explanation).toHaveText("This form requires JavaScript.");
    for (const field of ["name", "email", "message", "website"]) {
      await expect(form.locator(`[name=${field}]`)).toBeDisabled();
    }
    const send = form.getByRole("button", { name: "Send message" });
    await expect(send).toBeDisabled();
    // Send an actual pointer click without waiting for Playwright's enabled check.
    await send.click({ force: true });
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "About" })
      .click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(posts).toBe(0);
  });
});

test("contact links reach the form and errors preserve entered text", async ({
  page,
}, info) => {
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": "192.0.2." + info.project.name.length,
  });
  await page.goto("/");
  const hero = page.getByRole("region", { name: "Tom Kapon" });
  await hero.getByRole("link", { name: "Contact me" }).click();
  await expect(page).toHaveURL(/#contact$/);
  const form = page.locator("footer form");
  await expect(form).toHaveAttribute("method", "post");
  await expect(form).toHaveAttribute("action", "/contact");
  await form.getByRole("textbox", { name: "Name" }).fill("Ada Lovelace");
  await form.getByRole("textbox", { name: "Email" }).fill("ada@example.org");
  await form
    .getByRole("textbox", { name: "Message" })
    .fill("Reject this delivery please.");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Your message could not be sent. Please try again.",
  );
  await expect(form.getByRole("textbox", { name: "Message" })).toHaveValue(
    "Reject this delivery please.",
  );
  const message = form.getByRole("textbox", { name: "Message" });
  await message.fill("界".repeat(4000));
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("status")).toContainText("12,000 bytes");
  await message.fill("Please retry this message.");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Thanks. Your message was sent.",
  );
  await expect(form.getByRole("textbox", { name: "Message" })).toBeEmpty();
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", {
      name: "Contact",
    }),
  ).toHaveAttribute("href", "/#contact");
  await expect(
    page.getByRole("navigation", { name: "Footer" }).getByRole("link", {
      name: "Contact me",
    }),
  ).toHaveAttribute("href", "/#contact");
});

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
  const action = page.getByRole("link", { name: "View my work" });
  await expect(action).toHaveAttribute("href", "#work");
  const portrait = page.locator(".portrait-image");
  await expect(portrait).toHaveAttribute("alt", "Tom Kapon");
  await expect(portrait).toHaveJSProperty("complete", true);
  expect(
    await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await action.click();
  await expect(page).toHaveURL(/#work$/);
  const selectedWork = page.getByRole("region", { name: "Selected work" });
  await expect(selectedWork.getByRole("article")).toHaveCount(2);
  await expect(selectedWork.getByRole("heading", { level: 3 })).toHaveText([
    "Running my infrastructure lab",
    "Automating software tests and security checks",
  ]);
  await expect(
    page.getByText(
      /Fixing DNS timeouts on a lab server|corrected the firewall permissions for the service/i,
    ),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "See the lab topology", exact: true }),
  ).toHaveCount(0);
  await expect(
    selectedWork.locator(
      'a[href="/projects/infrastructure-security-homelab#topology"]',
    ),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Explore the full topology" }).click();
  await expect(page).toHaveURL(/infrastructure-security-homelab#topology$/);
  await expect(
    page.getByRole("heading", { name: "Proxmox topology" }),
  ).toBeInViewport();
  await expect(
    page.getByText(
      /Fixing DNS timeouts on a lab server|Troubleshooting account/i,
    ),
  ).toHaveCount(0);
  await expect(page.locator("#dns-troubleshooting")).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Infrastructure & Security Homelab",
    }),
  ).toBeVisible();
  for (const [label, route] of [
    ["Explore the lab", "/projects/infrastructure-security-homelab"],
    ["See the pipeline and results", "/projects/portfolio-ci-cd-testing"],
    ["See my experience timeline", "/about#experience-title"],
  ] as const) {
    await page.goto("/");
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(route);
  }
  await expect(
    page.getByRole("heading", { name: "Experience" }),
  ).toBeInViewport();
  const primary = page.getByRole("navigation", { name: "Primary" });
  await expect(primary.getByRole("link", { name: "Homelab" })).toHaveAttribute(
    "href",
    "/projects/infrastructure-security-homelab",
  );
  await expect(primary.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/TomKapon",
  );
  await expect(
    page.locator("footer").getByRole("link", { name: "Portfolio source" }),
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
    name: /^OPNsense VM/,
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
    .getByRole("button", { name: "Expand diagram", exact: true });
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

test("keeps guest selection exclusive across summaries, the selector and inventory links", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/infrastructure-security-homelab#inventory-proxy");
  const finder = page.getByLabel("Find a machine and its services");
  const cards = page.locator("#services .inventory-grid > .inventory-card");
  const openCards = page.locator(
    "#services .inventory-grid > .inventory-card[open]",
  );
  async function expectMachine(machine: string) {
    await expect(openCards).toHaveCount(machine ? 1 : 0);
    if (machine)
      await expect(page.locator(`#inventory-${machine}`)).toHaveAttribute(
        "open",
        "",
      );
    await expect(finder).toHaveValue(machine);
  }

  await expect(cards).toHaveCount(9);
  await expectMachine("proxy");
  const equipment = page.locator(".physical-inventory .inventory-card");
  await equipment.locator("summary").click();
  await expect(equipment).toHaveAttribute("open", "");

  await finder.selectOption("development");
  await expectMachine("development");
  await expect(page.locator("#inventory-development summary")).toBeFocused();
  const summary = page.locator("#inventory-deployment summary");
  await summary.click();
  await expectMachine("deployment");
  await summary.click();
  await expectMachine("");
  await summary.press("Space");
  await expectMachine("deployment");
  await finder.selectOption({ label: "Close selected guest" });
  await expectMachine("");

  await page.evaluate(() => {
    window.location.hash = "#inventory-staging";
  });
  await expectMachine("staging");
  await page
    .locator("#inventory-staging")
    .getByRole("link", { name: "Locate in Proxmox topology" })
    .click();
  const topology = page.locator("#topology");
  await expect(topology.getByLabel("Find a component")).toHaveValue("rhel");
  await expect(
    topology.locator('.diagram-scroll [data-node-id="rhel"]:visible'),
  ).toBeFocused();
  const servicesLink = topology.getByRole("link", {
    name: "View machine services",
  });
  await servicesLink.click();
  await expectMachine("staging");

  await finder.selectOption("proxy");
  await expectMachine("proxy");
  await expect(page).toHaveURL(/#inventory-staging$/);
  await servicesLink.click();
  await expectMachine("staging");
  await expect(equipment).toHaveAttribute("open", "");
  await expect(page.getByText("Household client inventory")).toHaveCount(0);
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
  const preview = page.getByText("Show an example network route", {
    exact: true,
  });
  await preview.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".diagram-trace")).toHaveCount(0);
  await expect(
    page
      .locator('[data-diagram="Homelab logical map"]')
      .getByText("Read all steps"),
  ).toBeVisible();
  await primary.getByRole("link", { name: "Work" }).click();
  await expect(page.getByRole("heading", { name: "Projects." })).toBeVisible();
});

test("puts the complete introduction and actions in the initial viewport", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.getByRole("region", { name: "Tom Kapon" });
  const actions = hero.locator(".hero-actions");
  const portrait = hero.getByRole("img", { name: "Tom Kapon" });

  for (const { width, height } of [
    { width: 1366, height: 768 },
    { width: 390, height: 844 },
    { width: 375, height: 667 },
  ]) {
    await page.setViewportSize({ width, height });
    for (const part of [
      hero.getByRole("heading", { name: "Tom Kapon" }),
      hero.locator(".hero-headline"),
      hero.locator(".hero-description"),
      hero.locator(".hero-opportunity"),
      hero.locator(".hero-location"),
      actions,
    ]) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
    for (const action of await actions.getByRole("link").all()) {
      expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
    }
    if (width < 720) {
      const box = (await actions.boundingBox())!;
      expect((await portrait.boundingBox())!.y).toBeGreaterThan(
        box.y + box.height,
      );
    }
  }

  for (const width of [320, 768, 805, 860, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.setViewportSize({ width: 320, height: 650 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(hero.getByRole("link", { name: "View my work" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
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
    name: /^Production bridge /,
  });
  await production.click();
  await expect(production).toHaveAttribute("aria-pressed", "true");
  const unrelated = topology.getByRole("button", { name: /^RHEL staging/i });
  await expect(unrelated).toHaveAttribute("data-dimmed", "true");
  await expect(unrelated).toHaveCSS("opacity", "1");
  await expect(unrelated.locator(".diagram-label")).toHaveCSS(
    "fill",
    "rgb(241, 244, 246)",
  );
  await unrelated.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(unrelated).toBeFocused();
  await expect(unrelated.locator("rect").first()).toHaveCSS(
    "stroke",
    "rgb(255, 241, 218)",
  );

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
  await page.emulateMedia({ reducedMotion: "reduce" });
  const publicOrigin = "https://www.kapon-myportfolio.com";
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
    const canonical = path === "/" ? publicOrigin : publicOrigin + path;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      canonical,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      canonical,
    );
    const person = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(person ?? "{}")).toMatchObject({
      url: publicOrigin + "/",
    });
    if (path === "/projects/portfolio-ci-cd-testing") {
      const map = page.getByRole("region", {
        name: "Domain and hosting",
        exact: true,
      });
      await expect(map.locator(".domain-attachment-note")).toContainText(
        "Custom domain connected",
      );
      await map.getByText("View DNS configuration", { exact: true }).click();
      await expect(map.locator(".domain-records")).toContainText(
        "coco.ns.cloudflare.com",
      );
      await expect(map.locator(".domain-records")).toContainText(
        "martin.ns.cloudflare.com",
      );
      await expect(map.locator(".domain-records")).toContainText(
        "216.198.79.1",
      );
      await expect(map.locator(".domain-records")).toContainText(
        "DNS-only routing",
      );
      await expect(map).toContainText("HTTP 308");
      await expect(map.locator(".diagram-key")).toContainText("Inferred");
      await expect(map.locator(".diagram-relationships")).toContainText(
        "Illustrative",
      );
      await page.evaluate(() => document.fonts.ready);
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
        const diagram = map.locator(".diagram-scroll .diagram-svg:visible");
        await expect(diagram.locator("[data-node-id]")).toHaveCount(5);
        await expect(map.locator(".domain-attachment-note")).toBeVisible();
        if (test.info().project.name === "chromium" && width !== 320) {
          const screenshot = test.info().outputPath(`domain-map-${width}.png`);
          await map.screenshot({ path: screenshot, animations: "disabled" });
          await test.info().attach(`Domain map at ${width}px`, {
            path: screenshot,
            contentType: "image/png",
          });
        }
      }
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    }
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
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain(
    `<loc>${publicOrigin}/projects/portfolio-ci-cd-testing</loc>`,
  );
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${publicOrigin}/sitemap.xml`);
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

test("a delayed confirmation preserves edits and blocks a second submit", async ({
  page,
}, info) => {
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": "192.0.2." + (info.project.name.length + 10),
  });
  await page.goto("/#contact");
  const form = page.locator("footer form");
  const name = form.locator("[name=name]");
  const message = form.locator("textarea");
  await name.fill("Ada");
  await form.locator("[name=email]").fill("ada@example.org");
  await message.fill("Delay this delivery please.");
  let attempts = 0;
  page.on("request", (req) => {
    if (req.url().endsWith("/contact") && req.method() === "POST") attempts++;
  });
  await form.getByRole("button").click();
  await expect(form.getByRole("button")).toBeDisabled();
  await form.evaluate((form) => (form as HTMLFormElement).requestSubmit());
  await name.fill("New name");
  await message.fill("My new draft");
  await expect(form.getByRole("status")).toContainText("still a draft");
  expect(attempts).toBe(1);
  await expect(name).toHaveValue("New name");
  await expect(message).toHaveValue("My new draft");
});
test("the running Next route rejects foreign origins and catches the honeypot", async ({
  request,
}) => {
  for (const [origin, status] of [
    ["https://other.example", 403],
    ["http://localhost:3000", 403],
    ["http://127.0.0.1:3000", 400],
  ] as const) {
    const response = await request.post("/contact", {
      headers: { origin },
      data: {
        name: "Ada",
        email: "ada@example.org",
        message: "A test message",
        website: "filled",
      },
    });
    expect(response.status()).toBe(status);
  }
});
