import { expect, test } from "@playwright/test";
import { profileAnswer } from "../lib/answers";
import { seed } from "../lib/content";

test("Mayank answers use the published profile and project context", () => {
  for (const [question, value] of [
    ["Who is Mayank?", "Bhaskar Pathak"],
    ["Which college?", "Rungta"],
    ["What are his roles?", "Google Student Ambassador"],
    ["What is his insta?", "@pathakmayank20"],
    ["Resume?", "PDF"],
  ]) {
    expect(profileAnswer(seed, question)?.answer).toContain(value);
  }
  expect(
    profileAnswer(seed, "What is its stack?", "fieldproof")?.answer,
  ).toContain("Kotlin");
  expect(
    profileAnswer(
      seed.map((e) => ({ ...e, published: false })),
      "Explain FieldProof AI",
    ),
  ).toBeUndefined();
});
test("assistant validates requests and responds with a safe profile link", async ({
  request,
  baseURL,
}) => {
  const headers = { origin: baseURL! };
  const ask = (data: object) => request.post("/api/ask", { headers, data });
  expect(
    (
      await request.post("/api/ask", {
        headers: { origin: "https://example.invalid" },
        data: { q: "Hello" },
      })
    ).status(),
  ).toBe(403);
  expect((await ask({ q: "a".repeat(401) })).status()).toBe(400);
  expect((await ask({ q: "Hello", context: "invalid context" })).status()).toBe(
    400,
  );
  const response = await ask({ q: "Instagram?" });
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect((await response.json()).links[0].url).toBe(
    "https://www.instagram.com/pathakmayank20/",
  );
  const page = await request.get("/about");
  expect(page.headers()["x-frame-options"]).toBe("DENY");
  expect(page.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
});
test("cursor runner follows a mouse and stays off the hero", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".runner")).toHaveCount(0);
  await page.goto("/about");
  await expect(page.locator(".pageGuide")).toBeVisible();
  await page.mouse.move(720, 345);
  await expect(page.locator(".runner")).toBeVisible();
  await expect(page.locator(".runner")).toHaveCSS("pointer-events", "none");
  await page.getByTitle("Open menu").click();
  await expect(page.locator(".runner")).toBeHidden();
  await page.keyboard.press("Escape");
  await page.goto("/contact");
  await expect(page.locator("a[href*='instagram.com']").first()).toBeVisible();
  await page.getByRole("button", { name: "Ask Mayank AI" }).click();
  await page.getByText("What’s his Instagram?").click();
  await expect(page.locator(".askResults")).toContainText("@pathakmayank20");
});
