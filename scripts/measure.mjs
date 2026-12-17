import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { writeFile } from "node:fs/promises";
const chrome = await launch({
  chromeFlags: ["--headless=new", "--disable-extensions", "--no-first-run"],
});
try {
  const { lhr } = await lighthouse("http://127.0.0.1:3015/", {
    port: chrome.port,
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    logLevel: "error",
  });
  const report = {
    time: lhr.fetchTime,
    version: lhr.lighthouseVersion,
    scores: Object.fromEntries(
      Object.entries(lhr.categories).map(([k, c]) => [
        k,
        Math.round(c.score * 100),
      ]),
    ),
    metrics: Object.fromEntries(
      [
        "largest-contentful-paint",
        "cumulative-layout-shift",
        "total-blocking-time",
        "first-contentful-paint",
        "speed-index",
        "total-byte-weight",
      ].map((k) => [k, lhr.audits[k].displayValue]),
    ),
    flags: Object.values(lhr.audits)
      .filter((a) => a.score !== null && a.score < 0.9)
      .map((a) => ({
        id: a.id,
        description: a.displayValue,
        items: [
          "color-contrast",
          "errors-in-console",
          "button-name",
          "heading-order",
          "link-name",
          "label",
          "target-size",
        ].includes(a.id)
          ? a.details.items.slice(0, 5)
          : undefined,
      })),
  };
  await writeFile("docs/lighthouse.json", JSON.stringify(report, null, 2));
  console.log(report.scores, report.metrics);
} finally {
  await chrome.kill();
}
