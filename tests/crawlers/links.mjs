// 🔗 Crawler 1: links
// Starts on the dashboard with every day open and follows every link it can see, breadth first, until no new page is left.
// Checks:
//   · every #hash link goes to a page the router has (an unknown hash silently falls back to the dashboard)
//   · slide and activity links point inside the day (Day 4 has 85 slides, 5 activities ...)
//   · every file link exists (blueprint.html, kb.html ...)
//   · every outside link opens in a new tab, except the LSH Academy Index, which opens in the same tab on purpose
//   · every outside website answers. A 404 / 410 / dead domain fails; sites that refuse automated visits (uscis.gov and
//     state.gov answer robots with 403) are listed as warnings to click by hand.
// Usage: node tests/crawlers/links.mjs [--no-external]
import fs from "node:fs";
import path from "node:path";
import { serve, chromium, reporter, ROOT, VALID_ROUTE, PROGRESS_KEY, unlockedProgress, course } from "./lib.mjs";

const SAME_TAB_OK = (l) => /LSH Academy Index/.test(l.t); // the LSH Academy Index opens in the same tab on purpose, as in every LSH course
const R = reporter("links");
const { days } = course();
const counts = Object.fromEntries(days.map((d) => [d.day, { slides: d.slides.length, acts: d.practiceLab.activities.length }]));
const srv = await serve();
const browser = await (await chromium()).launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
let here = "overview";
R.watch(page, () => "#" + here);
await page.goto(srv.url + "#overview");
await page.evaluate(([k, v]) => localStorage.setItem(k, v), [PROGRESS_KEY, unlockedProgress()]);
await page.reload();

const seen = new Set(), queue = ["overview", "admin", "admin-control", "admin-open", "updates", "guide", "attendance"], ext = new Map();
let links = 0;
while (queue.length) {
  const h = queue.shift(); if (seen.has(h)) continue; seen.add(h); here = h;
  await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(150);
  // the bar's menus are in the page even while closed, so their links count too
  const L = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ h: a.getAttribute("href"), t: (a.textContent || a.title || a.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 60), tgt: a.target })));
  for (const l of L) {
    links++;
    const where = `#${h} → "${l.t}"`;
    if (l.h.startsWith("#")) {
      const t = l.h.slice(1); if (!t) continue;
      if (!VALID_ROUTE(t)) { R.fail("link goes to a real page", `${where} → ${l.h}`); continue; }
      const m = t.match(/^day-(\d)-(?:s(\d+)|lab-(\d))$/), c = m && counts[m[1]];
      if (c && m[2] && +m[2] > c.slides) R.fail("slide link inside the day", `${where} → ${l.h} (Day ${m[1]} has ${c.slides} slides)`);
      if (c && m[3] && +m[3] > c.acts) R.fail("activity link inside the day", `${where} → ${l.h} (Day ${m[1]} has ${c.acts} activities)`);
      if (!/^day-\d-s\d+$/.test(t) && !seen.has(t)) queue.push(t);
    } else if (/^https?:/i.test(l.h)) {
      if (!ext.has(l.h)) ext.set(l.h, where);
      if (l.tgt !== "_blank" && !SAME_TAB_OK(l)) R.fail("outside link opens in a new tab", `${where} → ${l.h}`);
    } else if (!/^(mailto|tel|javascript):/i.test(l.h)) {
      const f = path.join(ROOT, l.h.split(/[?#]/)[0]);
      R.expect(fs.existsSync(f), "linked file exists", `${where} → ${l.h}`);
    }
  }
}
R.ok(`crawled ${seen.size} pages and ${links} links`);
console.log(`crawled ${seen.size} pages, ${links} links, ${ext.size} outside websites`);

// every slide image, Revision Log original and data file the course names
for (const d of days) for (let n = 1; n <= d.slides.length; n++)
  if (!fs.existsSync(path.join(ROOT, `assets/slides/day${d.day}/${n}.webp`))) R.fail("slide image exists", `Day ${d.day} slide ${n}`);
for (const d of days) for (const u of d.updates || []) for (const n of u.slides)
  if (!fs.existsSync(path.join(ROOT, `assets/slides/original/day${d.day}/${n}.webp`))) R.warn("Revision Log original archived", `Day ${d.day} slide ${n} (${u.title})`);
R.ok("slide images checked");

if (!process.argv.includes("--no-external")) {
  const BOT_WALLS = /(^|\.)(uscis\.gov|state\.gov|travel\.state\.gov|federalregister\.gov|justice\.gov|ice\.gov|cbp\.gov|dhs\.gov|clarkcountynv\.gov|linkedin\.com)$/;
  const check = async (u) => {
    for (let i = 0; i < 2; i++) {
      try {
        const res = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (LSH course link check)", accept: "text/html,*/*" } });
        return { status: res.status, final: res.url };
      } catch (e) { if (i) return { error: e.cause?.code || e.name || String(e) }; }
    }
  };
  const list = [...ext.keys()];
  for (let i = 0; i < list.length; i += 8) {
    await Promise.all(list.slice(i, i + 8).map(async (u) => {
      const r = await check(u), host = new URL(u).hostname, where = ext.get(u);
      if (r.error) (/ENOTFOUND|EAI_AGAIN/.test(r.error) && !BOT_WALLS.test(host) ? R.fail : R.warn)("outside website answers", `${u} (${r.error}) · ${where}`);
      else if (r.status === 404 || r.status === 410) R.fail("outside website answers", `${r.status} ${u} · ${where}`);
      else if (r.status >= 400) R.warn("outside website answers", `${r.status} ${u} (the site may refuse automated visits; click it once) · ${where}`);
      else R.ok(`outside website answers · ${u}`);
    }));
  }
}

await browser.close(); srv.close();
R.done();
