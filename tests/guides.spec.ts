import { test, expect } from "@playwright/test";
import { character } from "../lib/guides";
test("distinct inner page guides", () => {
  const routes = [
    "about",
    "projects",
    "skills",
    "experience",
    "achievements",
    "research",
    "gallery",
    "resume",
    "contact",
    "blog",
    "missing",
  ];
  expect(new Set(routes.map((k) => character("/" + k).name)).size).toBe(
    routes.length,
  );
});
test("guide preferences, controls and keyboard", async ({ page }) => {
  await page.goto("/contact");
  const guide = page.locator(".pageGuide");
  await expect(guide).toBeVisible();
  await expect(page.locator(".pageGuide svg")).toHaveCSS("width", "176px");
  await expect(guide).toHaveCSS("pointer-events", "none");
  await page.locator("form input").first().focus();
  await expect(guide).toBeHidden();
  await page.locator("form input").first().blur();
  await expect(guide).toBeVisible();
  await page.getByTitle("Open menu").click();
  await expect(guide).toBeHidden();
  await page.locator("dialog select").selectOption("lite");
  await page.getByRole("button", { name: /Character guide/ }).click();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-quality", "lite");
  await expect(page.locator("html")).toHaveAttribute("data-guide", "off");
  await expect(guide).toHaveCount(0);
});
test("motion preference, 404 recovery, no guide on private or home pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await page.waitForTimeout(800);
  await expect(page.locator(".pageGuide")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".pageGuide")).toBeVisible();
  await page.goto("/guide-test-missing");
  await expect(page.locator(".pageGuide")).toHaveAttribute(
    "data-character",
    "Moss",
  );
  await page.getByText(/Return home/).click();
  await expect(page).toHaveURL(/\/$/);
  for (const path of ["/", "/privacy", "/admin"]) {
    await page.goto(path);
    await page.waitForTimeout(500);
    await expect(page.locator(".pageGuide")).toHaveCount(0);
  }
});

test("menu links land at the page heading", async ({ page }) => {
  await page.goto("/about");
  for (const name of ["Work", "Resume", "About"]) {
    await page.getByTitle("Open menu").click();
    await page
      .locator("dialog .menu")
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page).toHaveURL(
      new RegExp(
        "/" + (name === "Work" ? "projects" : name.toLowerCase()) + "$",
      ),
    );
    await expect(page.locator("main h1")).toBeInViewport();
    await expect(page.locator(".pageGuide")).toBeVisible();
  }
});
