import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const base = "http://localhost:3000";
const output = path.resolve("docs/design/phase07-review");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  headless: true,
  args: ["--no-sandbox"],
});
const routes = [
  ["trails", "/trails"],
  ["trail-detail", "/trails/delhi"],
  ["journal", "/journal"],
  ["journal-detail", "/journal/the-geometry-of-silence"],
];
const widths = [320, 390, 768, 1440, 1920];
const results = [];
for (const width of widths) {
  const page = await browser.newPage({
    viewport: { width, height: width <= 390 ? 844 : 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const errors = [];
  let trailDetailRoute = null;
  let journalDetailRoute = null;
  let trailUnavailable = false;
  let journalUnavailable = false;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.location().url.endsWith("/favicon.ico")) {
      errors.push(`${message.text()} ${message.location().url}`);
    }
  });
  for (const [name, route] of routes) {
    if (name === "trail-detail" && !trailDetailRoute && !trailUnavailable) {
      results.push({ width, route, skipped: "No published trail to inspect" });
      continue;
    }
    if (name === "journal-detail" && !journalDetailRoute && !journalUnavailable) {
      results.push({ width, route, skipped: "No published essay to inspect" });
      continue;
    }
    const targetRoute = name === "trail-detail" ? trailDetailRoute || route : name === "journal-detail" ? journalDetailRoute || route : route;
    const response = await page.goto(base + targetRoute, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.locator("main").first().waitFor({ timeout: 15000 });
    const report = await page.evaluate(() => ({
      title: document.title,
      heading: document.querySelector("main h1")?.textContent,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      images: Array.from(document.querySelectorAll("main img")).map((image) => ({
        loaded: image.complete && image.naturalWidth > 0,
        naturalRatio:
          image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : null,
        renderedRatio: image.width && image.height ? image.width / image.height : null,
      })),
      navLinks: document.querySelectorAll("main a[href]").length,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      fixtureLinks: document.querySelectorAll('main a[href="/trails/delhi"], main a[href="/journal/the-geometry-of-silence"]').length,
      unavailable: document.querySelector(".trails-index__empty, .journal-index__empty")?.textContent?.toLowerCase().includes("temporarily unavailable") ?? false,
      text: document.querySelector("main")?.textContent?.slice(0, 180),
    }));
    const pageErrors = errors.splice(0);
    results.push({ width, route: targetRoute, status: response?.status(), ...report, errors: pageErrors });
    if (name === "trails") {
      const links = page.locator('main a[href^="/trails/"]');
      trailDetailRoute = (await links.count()) ? await links.first().getAttribute("href") : null;
      trailUnavailable = report.unavailable;
    }
    if (name === "journal") {
      const links = page.locator('main a[href^="/journal/"]');
      journalDetailRoute = (await links.count()) ? await links.first().getAttribute("href") : null;
      journalUnavailable = report.unavailable;
    }
    if (response?.status() !== 200 || report.overflow || !report.reducedMotion || pageErrors.length) {
      throw new Error(`Browser check failed: ${route} at ${width}px ${JSON.stringify({ status: response?.status(), overflow: report.overflow, reducedMotion: report.reducedMotion, errors: pageErrors })}`);
    }
    if (width === 390 || width === 1440)
      await page.screenshot({ path: path.join(output, `${name}-${width}.png`), fullPage: false });
    if (width === 1440 && (name === "trails" || name === "journal"))
      await page.screenshot({ path: path.join(output, `${name}-full.png`), fullPage: true });
  }
  await page.close();
}
await writeFile(path.join(output, "browser-results.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
await browser.close();
