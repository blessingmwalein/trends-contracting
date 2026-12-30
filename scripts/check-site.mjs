/** Crawls every public page: status codes, broken links/images, console errors, overflow and screenshots. */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.BASE_URL || "http://localhost:3000";
const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });

const browser = await chromium.launch();
// Reduced motion turns off scroll reveals, which would leave off-screen cards blank in full-page captures.
const page = await browser.newPage({ viewport: { width: 1536, height: 864 }, reducedMotion: "reduce" });
const problems = [];
let current = "";
page.on("console", (m) => m.type() === "error" && problems.push(`${current}: console ${m.text().slice(0, 200)}`));
page.on("pageerror", (e) => problems.push(`${current}: ${e.message.slice(0, 200)}`));
page.on("response", (r) => r.status() >= 400 && problems.push(`${current}: ${r.status()} ${r.url()}`));

const queue = ["/"];
const seen = new Set(queue);
for (let i = 0; i < queue.length; i++) {
  current = queue[i];
  await page.goto(base + current, { waitUntil: "load" });
  await page.waitForTimeout(150);
  const info = await page.evaluate(() => ({
    links: [...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")),
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content,
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    h1: document.querySelectorAll("h1").length,
  }));
  if (!info.description) problems.push(`${current}: no meta description`);
  if (!info.canonical) problems.push(`${current}: no canonical`);
  if (info.h1 !== 1) problems.push(`${current}: ${info.h1} h1 elements`);
  for (const href of info.links) {
    const path = href.split("#")[0].split("?")[0];
    if (path && !seen.has(path) && !/\.(pdf|webp)$/.test(path) && !path.startsWith("/_next")) {
      seen.add(path);
      queue.push(path);
    }
  }
}
console.log(`Crawled ${queue.length} pages`);

for (const [name, width, height] of [["desktop", 1536, 864], ["tablet", 820, 1180], ["mobile", 390, 844]]) {
  await page.setViewportSize({ width, height });
  for (const path of ["/", "/services/plant-hire", "/about", "/contact", "/projects", "/team", "/equipment/excavator"]) {
    current = `${name} ${path}`;
    await page.goto(base + path, { waitUntil: "load" });
    // Scroll through so lazy images load before the screenshot.
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += height) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(80);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForLoadState("networkidle");
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) problems.push(`${current}: horizontal overflow ${over}px`);
    if (out) await page.screenshot({ path: `${out}/${name}${path.replace(/\//g, "_") || "_home"}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
  }
}
console.log(problems.length ? [...new Set(problems)].join("\n") : "No problems found");
await browser.close();
