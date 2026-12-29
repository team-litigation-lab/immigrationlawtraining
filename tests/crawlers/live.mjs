// 🌐 Crawler 3: the live site
// Checks the deployed course on Cloudflare (CRAWL_URL, default the workers.dev address):
//   · the page, its data files and every slide image (all five days, plus the Revision Log originals) are served
//   · the main pages render in a browser with no script errors or missing files
//   · the graders are configured (ANTHROPIC_API_KEY is set) and the Worker refuses bad requests: another site's origin (403),
//     a malformed body (400), an unknown activity (400)
//   · with CRAWL_AI=1, one real call to each grader: a Live Roleplay reply, a roleplay score, a work note grade and a
//     Takeaway grade. These cost a few cents a run, so the nightly run turns them on and pull requests don't.
// Usage: CRAWL_URL=https://… CRAWL_AI=1 node tests/crawlers/live.mjs
import { chromium, reporter, course, PROGRESS_KEY, unlockedProgress } from "./lib.mjs";

const BASE = (process.env.CRAWL_URL || "https://immigrationlawtraining.legalsupporthelp.workers.dev").replace(/\/$/, "") + "/";
const AI = process.env.CRAWL_AI === "1";
const R = reporter("live");
const C = course();
console.log(`checking ${BASE}${AI ? " (with real grader calls)" : ""}`);

const get = async (path, opt = {}) => {
  for (let i = 0; i < 3; i++) {
    try { return await fetch(BASE + path, { ...opt, signal: AbortSignal.timeout(opt.timeout || 30000) }); }
    catch (e) { if (i === 2) return { status: 0, error: e.cause?.code || e.message, json: async () => ({}), text: async () => "" }; await new Promise((r) => setTimeout(r, 2000)); }
  }
};
const post = (path, body, headers = {}) => get(path, { method: "POST", timeout: 120000, headers: { "content-type": "application/json", origin: BASE.slice(0, -1), ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
// The site answers a missing file with the app's page (200, text/html), so a file only counts as served when it comes back as its own type.
const TYPES = { "": "text/html", html: "text/html", js: "javascript", png: "image/png", webp: "image/webp" };
const served = (r, f) => r.status === 200 && (r.headers?.get("content-type") || "").includes(TYPES[(f.match(/\.(\w+)$/) || [])[1] || ""]);
const why = (r) => `${r.status} ${r.headers?.get("content-type") || r.error || ""}`;

// 1. the files
for (const f of ["", "index.html", "data/course.js", "data/websims.js", "data/scripts.js", "data/roleplay.js", "grading.js", "assets/lsh-logo.png", "assets/bg-office.webp", "favicon.png"]) {
  const r = await get(f, { method: "HEAD" });
  R.expect(served(r, f), `served · /${f}`, why(r));
}
{ const r = await get("assets/slides/day1/0.webp", { method: "HEAD" });
  R.expect(!served(r, "0.webp"), "a missing file isn't counted as served", why(r)); }
// the live course data is the same as this repository's (a deploy that didn't finish, or an old cache, shows up here)
{
  const live = await (await get("data/course.js")).text(), g = {};
  try { new Function("window", live)(g); const n = (g.COURSE.days || []).map((d) => d.slides.length).join("/"), want = C.days.map((d) => d.slides.length).join("/");
    R.expect(n === want, "the live course has this repository's slides", `live ${n}, repository ${want}`);
  } catch (e) { R.fail("the live course data parses", e.message); }
}
// every slide image and every Revision Log original
const imgs = [];
for (const d of C.days) {
  for (let n = 1; n <= d.slides.length; n++) imgs.push(`assets/slides/day${d.day}/${n}.webp`);
  for (const u of d.updates || []) for (const n of u.slides) imgs.push(`assets/slides/original/day${d.day}/${n}.webp`);
}
const missing = [];
for (let i = 0; i < imgs.length; i += 16) await Promise.all(imgs.slice(i, i + 16).map(async (f) => { const r = await get(f, { method: "HEAD" }); if (!served(r, f)) missing.push(`${f} (${why(r)})`); }));
R.expect(!missing.length, `all ${imgs.length} slide images are served`, missing.slice(0, 20).join(", "));

// 2. the pages in a browser
const browser = await (await chromium()).launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
let at = "";
R.watch(page, () => "live " + at);
await page.goto(BASE + "#overview", { waitUntil: "networkidle" });
await page.evaluate(([k, v]) => localStorage.setItem(k, v), [PROGRESS_KEY, unlockedProgress()]); await page.reload({ waitUntil: "networkidle" });
for (const r of ["overview", "day-1", "day-3-s10", "day-4-s51", "day-2-lab-1", "day-3-web", "day-5-quiz", "casefile-1", "roleplay-2", "sop-1", "guide", "attendance", "tools", "case-status", "scorecards", "updates", "admin"]) {
  at = "#" + r; await page.evaluate((x) => { location.hash = x; }, r); await page.waitForTimeout(500);
  const ok = await page.evaluate(() => (document.querySelector("main")?.innerText || "").trim().length > 40);
  R.expect(ok, `renders · #${r}`);
}
await browser.close();

// 3. the Worker's API
const st = await (await get("api/grade/status")).json().catch(() => ({}));
R.expect(st.ok && st.configured, "the graders are configured (ANTHROPIC_API_KEY is set)", JSON.stringify(st));
{
  const r1 = await post("api/grade", { kind: "takeaway", day: 1, id: 0, answer: "test" }, { origin: "https://example.com" });
  R.expect(r1.status === 403, "the grader refuses another site's request (403)", r1.status);
  const sr = await post("api/staff/open", { ticket: "x.y" }), sj = await sr.json().catch(() => ({}));
  R.expect(sr.status === 401 && sj.code === "signature", "staff records are connected and refuse a made-up ticket", `${sr.status} ${sj.code || ""}`);
  const r2 = await post("api/grade", "{not json");
  R.expect(r2.status === 400, "the grader refuses a malformed request (400)", r2.status);
  const r3 = await post("api/grade", { kind: "note", day: 1, id: "no-such-activity", answer: "x" });
  R.expect(r3.status === 400, "the grader refuses an unknown activity (400)", r3.status);
  const r4 = await post("api/roleplay", { day: 1, id: "no-such-call", turns: [{ who: "trainee", text: "hi" }] });
  R.expect(r4.status === 400, "Live Roleplay refuses an unknown call (400)", r4.status);
}

// 4. real calls (CRAWL_AI=1)
if (AI && st.configured) {
  const call = C.roleplay[1][0], act = C.days[0].practiceLab.activities[0];
  const turns = [{ who: "caller", text: call.opening }, { who: "trainee", text: "Thanks for calling Alvarez Immigration Law. Before we talk about the file, can you confirm your full name and date of birth?" }];
  const rp = await (await post("api/roleplay", { day: 1, id: call.id, turns })).json().catch((e) => ({ error: e.message }));
  R.expect(rp.ok && rp.result?.reply?.length > 5, "Live Roleplay: the caller answers in character", JSON.stringify(rp).slice(0, 300));
  if (rp.ok) console.log("   caller:", rp.result.reply);
  const sc = await (await post("api/roleplay", { day: 1, id: call.id, turns: [...turns, { who: "caller", text: rp.result?.reply || "Sure." }], score: true })).json().catch((e) => ({ error: e.message }));
  R.expect(sc.ok && Number.isFinite(sc.result?.score) && Array.isArray(sc.result?.met), "Live Roleplay: ending the call scores it", JSON.stringify(sc).slice(0, 300));
  const note = await (await post("api/grade", { kind: "note", day: 1, id: act.id, taskScore: 80, answer: "Screened the intake and classified each relative's case; flagged every timing and eligibility question for Atty. Alvarez. No legal advice given." })).json().catch((e) => ({ error: e.message }));
  R.expect(note.ok && Number.isFinite(note.result?.score) && note.result?.dims, "the work note grader grades a note", JSON.stringify(note).slice(0, 300));
  const tk = await (await post("api/grade", { kind: "takeaway", day: 1, id: 0, answer: "I would take down the question, avoid giving legal advice, and route it to the supervising attorney with the facts from the file." })).json().catch((e) => ({ error: e.message }));
  R.expect(tk.ok && Number.isFinite(tk.result?.score), "the Takeaway grader grades an answer", JSON.stringify(tk).slice(0, 300));
} else if (AI) R.fail("real grader calls", "skipped: the graders are not configured");

R.done();
