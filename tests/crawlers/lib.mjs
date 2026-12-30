// Shared by the three crawlers: a static server for the course, the browser, progress seeding and the report.
//
// Each crawler records checks with ok(name) / fail(name, detail) / warn(name, detail). At the end it prints a summary,
// writes tests/crawlers/out/<crawler>.json and .md, and exits 1 if anything failed: a GitHub Actions job goes red, and
// the summary says exactly which page and which check.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const OUT = path.join(ROOT, "tests/crawlers/out");
export const PROGRESS_KEY = "lsh-immig-progress-v2";
export const VIEWPORTS = [[1366, 768], [1440, 900], [390, 844]]; // the LSH Academy one-screen sizes, and a phone

// Playwright: the project's own copy if installed, else the machine's (the CI job installs it with --no-save)
export async function chromium() {
  try { return (await import("playwright")).chromium; }
  catch { const { createRequire } = await import("node:module"); return createRequire(import.meta.url)("playwright").chromium; }
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2" };

// Serves the repository the way the Worker's assets do (unknown paths fall back to index.html), on a free port.
// api(request, path): answers /api/ itself (the staff records, worker/staff.js); without it there is no Worker here.
export function serve(api) {
  const srv = http.createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (api && p.startsWith("/api/staff/")) {
      const parts = []; for await (const c of req) parts.push(c);
      const r = await api(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: req.method === "POST" ? Buffer.concat(parts) : undefined }), p);
      res.writeHead(r.status, { "content-type": "application/json" }); return res.end(await r.text());
    }
    if (p.startsWith("/api/")) { res.writeHead(404, { "content-type": "application/json" }); return res.end('{"ok":false,"error":"no_worker_here"}'); }
    let f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    if (p.endsWith("/")) f = path.join(f, "index.html");
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(ROOT, "index.html");
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() })));
}

// The course data, read the way the page reads it
export function course() {
  const g = {}; new Function("window", fs.readFileSync(path.join(ROOT, "data/course.js"), "utf8"))(g);
  const w = {}; new Function("window", fs.readFileSync(path.join(ROOT, "data/websims.js"), "utf8"))(w);
  const r = {}; new Function("window", fs.readFileSync(path.join(ROOT, "data/roleplay.js"), "utf8"))(r);
  return { days: g.COURSE.days || g.COURSE, websims: w.WEBSIMS, roleplay: r.ROLEPLAY };
}

// Every route the router knows. Keep in step with route() in index.html: an unknown hash falls back to the dashboard,
// so the link crawler flags any link to a hash this list doesn't know.
export const VALID_ROUTE = (h) => /^day-[1-5](-(slides|notes|lab|web|quiz|quiz-tk|s\d+|lab-\d))?$/.test(h)
  || /^(overview|final|scorecards|practice|checks|updates(-ba|-sources)?|tools(-\d+)?|admin(-csv|-review|-rank|-rubric|-control|-open)?|casefile-[1-5]|sop-[1-5]|guide|attendance|roleplay(-[1-5])?|case-status(-[A-Z0-9]+)?)$/i.test(h);

export const unlockedProgress = () => JSON.stringify({ days: Object.fromEntries([1, 2, 3, 4, 5].map((d) => [d, { kc: { best: 100 } }])) });

export function reporter(name) {
  const rows = [], t0 = Date.now();
  const r = {
    ok: (check) => rows.push({ s: "pass", check }),
    fail: (check, detail = "") => { rows.push({ s: "fail", check, detail: String(detail).slice(0, 600) }); console.log(`  ✗ ${check}${detail ? " · " + String(detail).slice(0, 300) : ""}`); },
    warn: (check, detail = "") => { rows.push({ s: "warn", check, detail: String(detail).slice(0, 600) }); console.log(`  ! ${check}${detail ? " · " + String(detail).slice(0, 300) : ""}`); },
    expect: (cond, check, detail) => (cond ? r.ok(check) : r.fail(check, detail), !!cond),
    // a page's uncaught errors and failed requests, as failures for the page they happened on
    watch(page, where) {
      page.on("pageerror", (e) => r.fail(`no script errors · ${where()}`, e.message));
      page.on("requestfailed", (q) => { const u = q.url(); if (!/lsh-refresh\.js|fonts\.g|\/api\//.test(u)) r.fail(`request loads · ${where()}`, `${u} · ${q.failure()?.errorText}`); });
      // the site answers a missing file with the app's page (200, text/html), so an image, script or stylesheet that comes back as HTML is missing too
      page.on("response", (s) => { const u = s.url(); if (/\/api\/|lsh-refresh\.js|fonts\.g/.test(u)) return;
        if (s.status() >= 400) r.fail(`file found · ${where()}`, `${s.status()} ${u}`);
        else if (s.status() === 200 && ["image", "script", "stylesheet"].includes(s.request().resourceType()) && /text\/html/.test(s.headers()["content-type"] || "")) r.fail(`file found · ${where()}`, `missing (the site sent its page instead) ${u}`); });
    },
    done() {
      const n = (s) => rows.filter((x) => x.s === s).length;
      const secs = Math.round((Date.now() - t0) / 1000);
      fs.mkdirSync(OUT, { recursive: true });
      fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify({ crawler: name, at: new Date().toISOString(), secs, pass: n("pass"), fail: n("fail"), warn: n("warn"), rows }, null, 1));
      const md = [`## ${name}: ${n("fail") ? "❌" : "✅"} ${n("pass")} passed, ${n("fail")} failed, ${n("warn")} to check by hand (${secs}s)`, ""];
      for (const s of ["fail", "warn"]) for (const x of rows.filter((y) => y.s === s)) md.push(`- ${s === "fail" ? "❌" : "⚠️"} **${x.check}**${x.detail ? ": " + x.detail.replace(/\n/g, " ") : ""}`);
      fs.writeFileSync(path.join(OUT, `${name}.md`), md.join("\n") + "\n");
      if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.join("\n") + "\n\n");
      console.log(`\n${name}: ${n("pass")} passed, ${n("fail")} failed, ${n("warn")} warnings, ${secs}s`);
      process.exitCode = n("fail") ? 1 : 0;
    },
  };
  return r;
}

export const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
