import { test, expect, type Page } from "@playwright/test";
import { frameAt, stops, order } from "../lib/flight";

async function seek(page: Page, progress: number) {
  await page.locator(".flight.flying").evaluate(
    (a, p) =>
      scrollTo({
        top:
          scrollY +
          a.getBoundingClientRect().top +
          (a.clientHeight - a.firstElementChild!.clientHeight) * p,
        behavior: "instant",
      }),
    progress,
  );
  await expect(page.locator(".flight.lit")).toHaveCount(1, { timeout: 20000 });
}
test("camera is continuous and reversible", () => {
  const samples = Array.from({ length: 1001 }, (_, i) =>
    frameAt(i / 1000, stops),
  );
  expect(
    samples.every(
      (x, i) => !i || (x >= samples[i - 1] && x - samples[i - 1] < 1),
    ),
  ).toBeTruthy();
  expect(stops.map((p) => frameAt(p, stops))).toEqual([
    23, 47, 78, 102, 126, 150,
  ]);
});
test("six linked destinations, freeze, reverse and history", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const section = page.locator(".flight");
  for (const i of [0, 1, 2, 3, 4, 5, 2, 0, 4]) {
    await seek(page, stops[i]);
    await expect(section).toHaveAttribute("data-active", String(i));
    const dest = page.locator(".destination").nth(i);
    const link = dest.getByRole("link", { name: /View project/ });
    await expect(link).toBeInViewport();
    await expect(dest.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
      "href",
      /^https:\/\/github.com\/alfacodermbp\//,
    );
    if (i === 4 || i === 0) {
      await page.waitForTimeout(300);
      const before = await page.evaluate(() => scrollY);
      await link.click();
      await expect(page).toHaveURL(new RegExp("projects/" + order[i] + "$"));
      await page.goBack();
      await expect(section).toHaveAttribute("data-active", String(i));
      await expect
        .poll(async () =>
          Math.abs((await page.evaluate(() => scrollY)) - before),
        )
        .toBeLessThan(5);
    }
  }
  await page.reload();
  await expect(section).toHaveAttribute("data-active", "4");
  await expect(page.locator(".flight.lit .rooms")).toHaveCSS("opacity", "1");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(200);
  const frozen = await page.screenshot();
  await page.waitForTimeout(350);
  expect((await page.screenshot()).equals(frozen)).toBeTruthy();
  await page.getByRole("link", { name: /Skip timeline/ }).click();
  await expect(page.locator("#skills")).toBeInViewport();
  expect(errors).toEqual([]);
});
test("resizing keeps the destination readable", async ({ page }) => {
  await page.goto("/");
  await seek(page, 0.85);
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1366, 768],
    [1440, 900],
    [1536, 864],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(220);
    await expect(page.locator(".flight")).toHaveAttribute("data-active", "5");
    await expect(
      page
        .locator(".destination")
        .last()
        .getByRole("link", { name: /View project/ }),
    ).toBeInViewport({ ratio: 0.999 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
});
for (const mode of ["reduced", "noGL"]) {
  test("all projects accessible with " + mode, async ({ page }) => {
    if (mode === "reduced")
      await page.emulateMedia({ reducedMotion: "reduce" });
    else
      await page.addInitScript(() => {
        const old = HTMLCanvasElement.prototype.getContext;
        Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
          value: function (type: string, ...args: unknown[]) {
            return type === "webgl2"
              ? null
              : Reflect.apply(old, this, [type, ...args]);
          },
        });
      });
    await page.goto("/");
    await page.locator(".flight.resolved").scrollIntoViewIfNeeded();
    await expect(page.locator(".flight.flying")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /View project/ })).toHaveCount(
      6,
    );
  });
}

test("a published seventh project joins the flight automatically", async ({
  page,
  request,
  baseURL,
}) => {
  const action = (action: string, value: unknown) =>
    request.post("/api/admin", {
      headers: { origin: baseURL! },
      data: { action, value },
    });
  expect(
    (await action("login", process.env.TEST_ADMIN_SECRET)).ok(),
  ).toBeTruthy();
  const item = {
    id: "flight-test",
    kind: "Project",
    title: "Seventh destination",
    category: "Testing",
    tags: "React, TypeScript",
    summary:
      "An automatic timeline entry with a longer project description that should still fit into a phone-sized caption.",
    body: "A case study",
    image: "",
    repo: "",
    published: false,
  };
  try {
    expect((await action("save", item)).ok()).toBeTruthy();
    await page.goto("/");
    await expect(page.locator(".destination")).toHaveCount(6);
    expect(
      (await action("save", { ...item, published: true })).ok(),
    ).toBeTruthy();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.locator(".destination")).toHaveCount(7);
    await seek(page, 0.84);
    const added = page.locator(".destination").last();
    await expect(added.getByRole("heading")).toHaveText(item.title);
    await expect(added.getByRole("link")).toBeInViewport();
    expect((await added.locator("p").innerText()).length).toBeLessThanOrEqual(
      80,
    );
    await added.getByRole("link").click();
    await expect(page).toHaveURL(/projects\/flight-test$/);
  } finally {
    await action("delete", item.id);
    await action("logout", null);
  }
});

test("AI captions accept only source text and tolerate service failure", async () => {
  const { captionFor } = await import("../lib/caption");
  const prev = process.env.GEMINI_API_KEY;
  const original = globalThis.fetch;
  const source =
    "Offline-first inventory inspections let teams verify shipments with supporting photos and barcode scans.";
  try {
    process.env.GEMINI_API_KEY = "test-only";
    const phrase = "Offline-first inventory inspections";
    const reply = (text: string) => async () =>
      Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
    globalThis.fetch = reply(phrase);
    expect(await captionFor(source)).toEqual(phrase);
    globalThis.fetch = reply("This is an invented project description.");
    const fallback = await captionFor(source);
    expect(source.startsWith(fallback.slice(0, -1))).toBeTruthy();
    globalThis.fetch = async () => {
      throw new Error("unavailable");
    };
    expect(await captionFor(source)).toEqual(fallback);
  } finally {
    globalThis.fetch = original;
    if (prev === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prev;
  }
});
