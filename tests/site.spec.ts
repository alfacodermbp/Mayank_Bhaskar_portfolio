import { test, expect } from "@playwright/test";
import { seed } from "../lib/content";
import { search } from "../lib/search";
import { PDFDocument } from "pdf-lib";
test("retrieves approved evidence", () => {
  expect(search(seed, "Explain FieldProof AI")[0].url).toBe(
    "/projects/fieldproof",
  );
  expect(search(seed, "MongoDB")[0].url).toBe("/projects/ride");
});
test("responsive hero and motion", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1200);
  await expect(page.locator(".loading")).toHaveCount(0);
  const actor = page.locator(".actor img");
  const before = await actor.boundingBox();
  await page.waitForTimeout(550);
  expect((await actor.boundingBox())?.y).not.toBe(before?.y);
  for (const width of [
    320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920,
    2560, 844, 667,
  ]) {
    const height =
      width === 844
        ? 390
        : width === 667
          ? 375
          : width < 450
            ? Math.max(640, Math.round(width * 2.1))
            : width < 900
              ? 1050
              : Math.round(width * 0.62);
    await page.setViewportSize({ width, height });
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBeLessThanOrEqual(width);
    const cta = await page.getByText("Explore My Work").boundingBox();
    expect(cta!.y + cta!.height, String(width)).toBeLessThanOrEqual(height + 1);
    if ([390, 1440, 768, 320, 844].includes(width))
      await page.screenshot({ path: "docs/home-" + width + ".png" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTitle("Open menu").click();
  await page.getByText("Reduce motion").click();
  await page.keyboard.press("Escape");
  await page.getByTitle("Toggle sound").click();
  await page.getByTitle("Open menu").click();
  await page.getByTitle("Toggle theme").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(page.getByTitle("Toggle sound")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/light.png" });
});
test("pages, screenshots, project filters, browser history", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of [
    "about",
    "projects",
    "skills",
    "experience",
    "achievements",
    "research",
    "gallery",
    "blog",
    "resume",
    "contact",
    "admin",
    "privacy",
    ...seed
      .filter((e) => e.kind === "Project" || e.kind === "Blog")
      .map((e) => (e.kind === "Blog" ? "blog/" : "projects/") + e.id),
  ]) {
    const r = await page.goto("/" + route);
    expect(r?.status(), route).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    if (
      [
        "about",
        "skills",
        "projects",
        "contact",
        "projects/fieldproof",
        "projects/campuspulse",
      ].includes(route)
    ) {
      await page.waitForTimeout(600);
      await page.screenshot({
        path: "docs/" + route.replace("/", "-") + ".png",
      });
    }
    await page.setViewportSize({ width: 360, height: 760 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(360);
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  await page.goto("/projects");
  await page.getByRole("button", { name: "Android" }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByTitle("Next screen").click();
  await expect(page.locator(".phone img")).toHaveAttribute("src", /scanner/);
  await page.getByText("View case study").click();
  await expect(page).toHaveURL(/fieldproof/);
  await page.goBack();
  await expect(page).toHaveURL(/projects$/);
  expect((await page.goto("/missing-page"))?.status()).toBe(404);
  expect(errors).toEqual([]);
});
test("search, terminal and assistant", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(650);
  await page.keyboard.press("Control+k");
  await page.locator("dialog input").fill("campuspulse");
  await expect(page.locator(".results")).toContainText("CampusPulse AI");
  await page.keyboard.press("Escape");
  await page.getByTitle("Open menu").click();
  await page.getByText("Terminal", { exact: true }).click();
  await page.locator("dialog input").fill("help");
  await page.locator("dialog input").press("Enter");
  await expect(page.locator(".results")).toContainText("education");
  await page.keyboard.press("Escape");
  await page.getByTitle("Open menu").click();
  await page.getByRole("button", { name: "Ask Mayank AI" }).click();
  await page.getByText("Explain FieldProof AI").click();
  await expect(page.locator(".results")).toContainText(
    "Local portfolio search",
  );
  await page.getByText("Reset", { exact: true }).click();
});
test("server checks, PDF and GitHub", async ({ request, baseURL }) => {
  const headers = { origin: baseURL! };
  expect((await request.get("/api/admin")).status()).toBe(401);
  expect(
    (
      await request.post("/api/admin", {
        headers,
        data: { action: "save", value: {} },
      })
    ).status(),
  ).toBe(401);
  expect(
    (
      await request.post("/api/contact", { headers, data: { name: "test" } })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/contact", {
        headers: { origin: "https://example.org" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  const pdf = await PDFDocument.load(
    await (await request.get("/resume.pdf")).body(),
  );
  expect(pdf.getPageCount()).toBe(1);
  expect(
    (await (await request.get("/api/github")).json()).count,
  ).toBeGreaterThan(0);
});
test("isolated local admin, inbox, draft, publication and deletion", async ({
  request,
  baseURL,
  page,
}) => {
  test.skip(!process.env.TEST_ADMIN_SECRET);
  const headers = { origin: baseURL! };
  const action = (action: string, value: unknown) =>
    request.post("/api/admin", { headers, data: { action, value } });
  expect((await action("login", process.env.TEST_ADMIN_SECRET)).status()).toBe(
    200,
  );
  const data = {
    name: "Local Test",
    email: "local@example.org",
    subject: "Local preview",
    message: "Local verification " + Date.now(),
  };
  const first = await request.post("/api/contact", { headers, data });
  expect((await first.json()).message).toContain("local preview");
  expect((await request.post("/api/contact", { headers, data })).status()).toBe(
    409,
  );
  const inbox = await (await request.get("/api/admin")).json();
  const m = inbox.messages.find(
    (e: { data: { message: string } }) => e.data.message === data.message,
  );
  expect((await action("discard", m._id.slice(9))).ok()).toBeTruthy();
  const upload = await request.post("/api/media", {
    headers: { ...headers, "content-type": "image/webp" },
    data: await (await request.get("/sky.webp")).body(),
  });
  const image = (await upload.json()).image;
  expect(image).toMatch(/^\/media\//);
  const entry = {
    ...seed[0],
    id: "temporary-test",
    kind: "Gallery",
    title: "Local test image",
    image,
    published: false,
  };
  expect((await action("save", entry)).ok()).toBeTruthy();
  expect((await page.request.get(image)).status()).toBe(404);
  expect(
    (await action("save", { ...entry, published: true })).ok(),
  ).toBeTruthy();
  await page.goto("/gallery");
  await page.getByAltText("Local test image").first().click();
  await expect(page.locator("dialog.preview")).toBeVisible();
  await page.keyboard.press("Escape");
  expect((await action("delete", entry.id)).ok()).toBeTruthy();
  await action("logout", null);
  expect((await request.get("/api/admin")).status()).toBe(401);
});

test("touch hero readiness and navigation", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
  });
  await page.goto("/");
  await expect(page.locator(".loading")).toHaveCount(0);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: "docs/mobile-touch.png" });
  await page.touchscreen.tap(218, 325);
  await page.getByRole("link", { name: "Explore My Work" }).tap();
  await expect(page).toHaveURL(/projects$/);
  await page.close();
});
test("blog, resume, skills and form validation", async ({ page }) => {
  await page.goto("/blog");
  await page.getByText(/Why FieldProof counts/).click();
  await expect(page).toHaveURL(/counts$/);
  await page.goto("/skills");
  await page.getByRole("button", { name: "MongoDB" }).click();
  await expect(page.locator(".evidence")).toContainText("Drive");
  await page.goto("/contact");
  await page.getByText("Send message").click();
  await expect(page.locator("input[name=name]:invalid")).toHaveCount(1);
  await page.goto("/resume");
  const download = page.waitForEvent("download");
  await page.getByText("Download PDF").click();
  expect((await download).suggestedFilename()).toMatch(
    /Mayank-Bhaskar-Pathak.pdf/,
  );
});
