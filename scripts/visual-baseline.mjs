import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const OUT_DIR = path.resolve(process.cwd(), ".audit/baseline");
const BRAVE_PATH =
  process.env.BROWSER_PATH ||
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";
const PROFILE_DIR = path.resolve(process.cwd(), ".audit/brave-profile");

const VIEWPORTS = [
  { name: "375x812", width: 375, height: 812 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

const ROUTES = [
  { name: "home", path: "/" },
  { name: "work", path: "/work" },
  { name: "project-detail", path: "/work/observations" },
  { name: "archive", path: "/archive" },
  { name: "photo-detail", path: "/photo/doorway-2256" },
  { name: "trails", path: "/trails" },
  { name: "trail-delhi", path: "/trails/delhi" },
  { name: "journal", path: "/journal" },
  { name: "journal-essay", path: "/journal/the-geometry-of-silence" },
  { name: "about", path: "/about" },
  { name: "information", path: "/information" },
  { name: "contact", path: "/contact" },
];

// Full-page screenshots captured for every route at primary desktop & mobile sizes,
// plus overflow checks across all 6 viewports on every route.
const SCREENSHOT_VIEWPORTS = new Set(["390x844", "1440x900"]);
const HOME_ALL_VIEWPORTS = true;

async function main() {
  if (!fs.existsSync(BRAVE_PATH)) {
    throw new Error(`Brave browser executable not found at: ${BRAVE_PATH}`);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PROFILE_DIR, { recursive: true });

  console.log(`Launching Brave (isolated profile): ${BRAVE_PATH}`);
  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    executablePath: BRAVE_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu-sandbox", "--disable-dev-shm-usage"],
  });

  const page = await context.newPage();
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    browser: BRAVE_PATH,
    results: [],
  };

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const route of ROUTES) {
      const consoleErrors = [];
      const consoleWarnings = [];
      const networkFailures = [];

      const onConsole = (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
        if (msg.type() === "warning") consoleWarnings.push(msg.text());
      };
      const onResponse = (res) => {
        if (res.status() >= 400) {
          networkFailures.push(`${res.status()} ${res.url()}`);
        }
      };

      page.on("console", onConsole);
      page.on("response", onResponse);

      const url = `${BASE_URL}${route.path}`;
      let navOk = true;
      let errorMsg = null;

      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 25000 });
        // Allow initial entrance animations / fonts to settle
        await page.waitForTimeout(800);
      } catch (err) {
        navOk = false;
        errorMsg = String(err);
      }

      const metrics = navOk
        ? await page.evaluate(() => {
            const imgs = Array.from(document.querySelectorAll("img"));
            const brokenImgs = imgs
              .filter((img) => img.complete && img.naturalWidth === 0)
              .map((img) => img.getAttribute("src") || "(no src)");
            const nav = performance.getEntriesByType("navigation")[0];
            return {
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
              hasOverflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              scrollHeight: document.documentElement.scrollHeight,
              imgCount: imgs.length,
              brokenImgs,
              loadMs: nav ? Math.round(nav.loadEventEnd) : null,
              domContentLoadedMs: nav
                ? Math.round(nav.domContentLoadedEventEnd)
                : null,
            };
          })
        : null;

      const shouldScreenshot =
        navOk &&
        (SCREENSHOT_VIEWPORTS.has(vp.name) ||
          (HOME_ALL_VIEWPORTS && route.name === "home"));

      let screenshotPath = null;
      if (shouldScreenshot) {
        const vpDir = path.join(OUT_DIR, vp.name);
        fs.mkdirSync(vpDir, { recursive: true });
        screenshotPath = path.join(vpDir, `${route.name}.png`);
        await page.screenshot({
          path: screenshotPath,
          fullPage: true,
        });

        // Capture opening hero viewport (above-the-fold) on home
        if (route.name === "home" && vp.name === "1440x900") {
          await page.screenshot({
            path: path.join(vpDir, "home-opening.png"),
            fullPage: false,
          });
          // Footer capture
          await page.evaluate(() =>
            window.scrollTo(0, document.documentElement.scrollHeight)
          );
          await page.waitForTimeout(500);
          await page.screenshot({
            path: path.join(vpDir, "footer.png"),
            fullPage: false,
          });
          // Navigation menu open capture
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(300);
          const menuBtn = page.locator(
            'button[aria-label*="menu" i], button[aria-label*="nav" i], .nav-toggle, .menu-toggle'
          ).first();
          if (await menuBtn.count()) {
            await menuBtn.click();
            await page.waitForTimeout(700);
            await page.screenshot({
              path: path.join(vpDir, "navigation-open.png"),
              fullPage: false,
            });
            await page.keyboard.press("Escape");
            await page.waitForTimeout(300);
          }
        }
      }

      page.off("console", onConsole);
      page.off("response", onResponse);

      const entry = {
        viewport: vp.name,
        route: route.path,
        ok: navOk,
        error: errorMsg,
        metrics,
        consoleErrors,
        consoleWarnings,
        networkFailures,
        screenshot: screenshotPath
          ? path.relative(process.cwd(), screenshotPath)
          : null,
      };
      report.results.push(entry);

      const overflowFlag = metrics?.hasOverflow ? " OVERFLOW" : "";
      const errFlag = consoleErrors.length
        ? ` ERRORS(${consoleErrors.length})`
        : "";
      const brokenFlag = metrics?.brokenImgs?.length
        ? ` BROKEN_IMG(${metrics.brokenImgs.length})`
        : "";
      console.log(
        `[${vp.name}] ${route.path.padEnd(32)} ${navOk ? "OK" : "FAIL"}${overflowFlag}${errFlag}${brokenFlag}`
      );
    }
  }

  fs.writeFileSync(
    path.join(OUT_DIR, "report.json"),
    JSON.stringify(report, null, 2)
  );
  await context.close();
  console.log(`\nBaseline complete. Report saved to .audit/baseline/report.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
