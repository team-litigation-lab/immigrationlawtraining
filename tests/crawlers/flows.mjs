// 🧭 Crawler 2: trainee flows
// Walks the course the way a new hire does, from an empty progress record, with the right answers:
//   1. Day 2 starts locked
//   2. every day: every slide image loads in the deck, the Step menu jumps, Presenter view opens a slides window that
//      follows Next, all five Skill Activities score 100%, the Las Vegas Website Simulator scores 100%, the Case File tabs
//      and workspace save, a Live Roleplay call can be ended and self-checked, and passing the Knowledge Check opens the next day
//   3. the Final Assessment scores 100%, Attendance checks in and out, and the Scorecard shows the work
//   4. a trainer (simulated sign-in): Open Lessons opens a day for everyone, Switch View shows the trainee's locks
//   5. every page at 1366×768, 1440×900 and 390×844: no script errors, no sideways scroll, and on laptops no page scroll
// Usage: node tests/crawlers/flows.mjs [--quick]   (--quick: Day 1 only and one screen size)
import { serve, chromium, reporter, PROGRESS_KEY, VIEWPORTS, course, unlockedProgress } from "./lib.mjs";

const QUICK = process.argv.includes("--quick");
const R = reporter("flows");
const C = course();
const DAYS = QUICK ? C.days.slice(0, 1) : C.days;
const srv = await serve();
const browser = await (await chromium()).launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();
let here = "start";
R.watch(page, () => here);
const go = async (h, wait = 250) => { here = "#" + h; await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(wait); };
const progress = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "{}"), PROGRESS_KEY);
const step = async (name, fn) => { try { await fn(); } catch (e) { R.fail(name, `${here}: ${e.message.split("\n")[0]}`); } };

await page.goto(srv.url + "#overview");
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
await page.reload(); await page.waitForTimeout(400);

// 1. the lock
await step("Day 2 starts locked", async () => {
  await go("day-2");
  R.expect(!(await page.$("#dk")) && /🔒|locked|opens when/i.test(await page.textContent("main")), "Day 2 starts locked", "Day 2's deck opened with no progress");
});

// answers a choice / select-all / ordering task inside box q, from the task's data
async function answer(q, t) {
  if (t.type === "order") {
    for (let pos = 0; pos < t.items.length; pos++) {
      for (let guard = 0; guard < 20; guard++) {
        const at = await q.$$eval(".ordl li", (li, k) => li.findIndex((x) => +x.dataset.k === k), pos);
        if (at <= pos) break;
        await (await q.$(`.ordl li:nth-child(${at + 1}) button[data-u]`)).click();
      }
    }
  } else {
    const right = t.type === "multi" ? t.answer : [t.answer];
    for (const i of right) await (await q.$(`input[value="${i}"]`)).check();
  }
}

for (const d of DAYS) {
  const n = d.day;
  // 2a. the deck: Training Agenda, every slide image, the Step menu
  await step(`Day ${n} lesson deck`, async () => {
    await go(`day-${n}`, 500);
    R.expect(await page.$("#dk"), `Day ${n} deck opens`);
    R.expect(/Training Agenda/i.test(await page.textContent("#dk")), `Day ${n} opens on the Training Agenda`);
    const broken = [];
    for (let k = 1; k <= d.slides.length; k++) {
      await page.evaluate((h) => { location.hash = h; }, `day-${n}-s${k}`);
      const ok = await page.waitForFunction(() => { const i = document.querySelector("#dkstage img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).then(() => true, () => false);
      if (!ok) broken.push(k);
    }
    R.expect(!broken.length, `Day ${n}: all ${d.slides.length} slides show their image`, `slides ${broken.join(", ")}`);
    await go(`day-${n}-s2`, 300);
    await page.click("#dkcnt"); await page.waitForTimeout(150);
    await page.click(`.stepm a[data-k="${Math.min(5, d.slides.length)}"]`); await page.waitForTimeout(300);
    R.expect(page.url().endsWith(`#day-${n}-s${Math.min(5, d.slides.length)}`), `Day ${n}: Step menu jumps to a slide`, page.url());
    await page.click("#dknext"); await page.waitForTimeout(250);
    R.expect(page.url().endsWith(`#day-${n}-s${Math.min(6, d.slides.length)}`), `Day ${n}: Next moves one slide`, page.url());
  });

  // 2b. Presenter view (Day 1): a slides-only window that follows Next
  if (n === 1) await step("Presenter view", async () => {
    await go("day-1-s3", 400);
    if (!(await page.$("#dkpv"))) return R.fail("Presenter view button shows on a copy with no sign-in");
    const pop = ctx.waitForEvent("page", { timeout: 5000 });
    await page.click("#dkpv"); const w = await pop; await w.waitForLoadState(); await w.waitForTimeout(700);
    R.expect(await w.evaluate(() => document.documentElement.classList.contains("share")), "Presenter view opens the slides-only window");
    R.expect(await page.isVisible("#pvnotes"), "Presenter view shows the talking points");
    await page.click("#dknext"); await page.waitForTimeout(700);
    R.expect(w.url().endsWith("#day-1-s4"), "the slides window follows Next", w.url());
    await w.close();
    await page.click("#dkpv").catch(() => {});
  });

  // 2c. the five Skill Activities, answered right
  for (let k = 1; k <= d.practiceLab.activities.length; k++) await step(`Day ${n} activity ${k}`, async () => {
    const a = d.practiceLab.activities[k - 1];
    await go(`day-${n}-lab-${k}`, 400);
    for (let i = 0; i < a.tasks.length; i++) await answer(await page.$(`#act .q[data-i="${i}"]`), a.tasks[i]);
    await page.click("#sub"); await page.waitForTimeout(300);
    const s = (await progress()).days?.[n]?.act?.[a.id]?.score;
    R.expect(s === 100, `Day ${n} activity ${k} scores 100% with the right answers`, `saved score ${s}`);
  });

  // 2d. the Las Vegas Website Simulator
  const W = C.websims?.[n];
  if (W) await step(`Day ${n} website simulator`, async () => {
    await go(`day-${n}-web`, 400);
    await page.click("#wsgo"); await page.waitForTimeout(150);
    for (let i = 0; i < W.steps.length; i++) {
      const st = W.steps[i];
      if (st.t === "choice") await page.click(`.ws-opt[data-i="${st.options.findIndex((o) => o.ok)}"]`);
      else if (st.t === "fields") { for (let f = 0; f < st.fields.length; f++) await page.fill(`#ws${n}f${f}`, st.fields[f].answer); await page.click("#wscheck"); }
      else { for (let f = 0; f < st.items.length; f++) if (st.items[f].ok) await page.check(`.ws-pick input[value="${f}"]`); await page.click("#wscheck"); }
      await page.waitForTimeout(60);
      await page.click("#wsnext"); await page.waitForTimeout(60);
    }
    const s = (await progress()).days?.[n]?.web?.best;
    R.expect(s === 100, `Day ${n} website simulator scores 100% with the right moves`, `saved ${s}`);
  });

  // 2e. the Case File: tabs and the workspace
  await step(`Day ${n} Case File`, async () => {
    await go(`casefile-${n}`, 400);
    for (const t of ["docs", "ws", "file"]) { await page.click(`.cf-t[data-t="${t}"]`); await page.waitForTimeout(120); }
    await page.click('.cf-t[data-t="ws"]'); await page.fill("#cfws", `Day ${n} crawler note`); await page.waitForTimeout(900);
    R.expect((await progress()).days?.[n]?.ws === `Day ${n} crawler note`, `Day ${n} Case File workspace saves`);
  });

  // 2f. Live Roleplay with no call partner: the trainee checks the call against its checklist
  await step(`Day ${n} Live Roleplay`, async () => {
    await go(`roleplay-${n}`, 400);
    await page.fill("#rptxt", "Thank you for calling. Before we talk about the file, can you confirm your full name and date of birth?");
    await page.click("#rpform button.pri"); await page.waitForTimeout(500);
    await page.click("#rpend"); await page.waitForSelector(".rp-ck li", { timeout: 15000 });
    const items = await page.$$eval(".rp-ck li", (li) => li.length);
    for (let i = 1; i <= items; i++) { await page.click(`.rp-ck li:nth-child(${i})`); await page.waitForTimeout(80); }   // the list redraws on each tick
    await page.waitForTimeout(300);
    const rp = (await progress()).days?.[n]?.rp || {};
    R.expect(Object.values(rp).some((x) => x.best === 100), `Day ${n} Live Roleplay saves a checked call`, JSON.stringify(rp).slice(0, 120));
  });

  // 2g. the Knowledge Check, answered right: passing opens the next day
  await step(`Day ${n} Knowledge Check`, async () => {
    await go(`day-${n}-quiz`, 400);
    await page.click("#start").catch(() => {});
    for (let i = 0; i < d.knowledgeCheck.length; i++) {
      await page.waitForSelector("#kq input", { timeout: 5000 });
      const text = (await page.textContent("#kq .p")).trim();
      const q = d.knowledgeCheck.find((x) => x.q.trim() === text) || d.knowledgeCheck[i];
      await page.check(`#kq input[value="${q.answer}"]`); await page.click("#lock"); await page.waitForTimeout(40); await page.click("#lock"); await page.waitForTimeout(60);
    }
    const kc = (await progress()).days?.[n]?.kc;
    R.expect(kc?.best === 100, `Day ${n} Knowledge Check scores 100% with the right answers`, JSON.stringify(kc));
    if (n < 5) { await go(`day-${n + 1}`, 400); R.expect(await page.$("#dk"), `passing Day ${n} opens Day ${n + 1}`); }
  });
}

if (!QUICK) {
  // 3. the Final Assessment, Attendance and the Scorecard
  await step("Final Assessment", async () => {
    const pool = C.days.flatMap((d) => d.knowledgeCheck);
    await go("final", 400); await page.click("#start");
    for (let i = 0; i < 25; i++) {
      await page.waitForSelector("#kq input", { timeout: 5000 });
      const text = (await page.textContent("#kq .p")).trim(), q = pool.find((x) => x.q.trim() === text);
      if (!q) throw new Error(`question not in any Knowledge Check: ${text.slice(0, 80)}`);
      await page.check(`#kq input[value="${q.answer}"]`); await page.click("#lock"); await page.waitForTimeout(40); await page.click("#lock"); await page.waitForTimeout(60);
    }
    R.expect((await progress()).final?.best === 100, "Final Assessment scores 100% with the right answers", JSON.stringify((await progress()).final));
  });
}
await step("Attendance", async () => {
  await go("attendance", 400); await page.click("#attin"); await page.waitForTimeout(200); await page.click("#attout"); await page.waitForTimeout(200);
  const att = (await progress()).att || {};
  R.expect(Object.values(att).some((x) => x.in && x.out), "Attendance checks in and out", JSON.stringify(att));
});
await step("Scorecard", async () => {
  await go("scorecards", 600);
  const t = await page.textContent("main");
  R.expect(/Scorecard|Score Card/i.test(t) && /100%/.test(t), "the Scorecard shows the finished work", t.replace(/\s+/g, " ").slice(0, 200));
});

// 4. a trainer, with the published page's runtime simulated (an owner, and a shared course database)
await step("trainer tools", async () => {
  const tctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const t = await tctx.newPage(); let th = "trainer";
  R.watch(t, () => th);
  await t.addInitScript(() => {
    const store = {}, subs = {};
    const fire = (p) => (subs[p] || []).forEach((f) => f({ exists: p in store, data: () => store[p], docs: Object.keys(store).filter((k) => k.startsWith(p + "/")).map((k) => ({ id: k.split("/").pop(), data: () => store[k] })) }));
    const db = { doc: (p) => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { store[p] = v; fire(p); fire(p.split("/")[0]); }, onSnapshot: (f) => { (subs[p] ||= []).push(f); fire(p); return () => {}; } }),
      collection: (p) => ({ onSnapshot: (f) => { (subs[p] ||= []).push(f); fire(p); return () => {}; } }) };
    window.__store = store;
    window.claude = { use: async (n) => n === "user" ? { isOwner: async () => true, canEdit: async () => true, id: async () => "trainer-1", profiles: async (ids) => Object.fromEntries(ids.map((i) => [i, { name: "Trainer" }])) } : n === "db" ? db : null };
  });
  await t.goto(srv.url + "#overview"); await t.waitForTimeout(900);
  const bar = () => t.evaluate(() => document.getElementById("nav").innerText.replace(/\s+/g, " "));
  R.expect(/Open Lessons/.test(await bar()) && /Switch View/.test(await bar()), "a trainer's bar has Open Lessons and Switch View", await bar());
  th = "#admin-open"; await t.evaluate(() => { location.hash = "admin-open"; }); await t.waitForTimeout(400);
  await t.click('[data-d="3"]'); await t.waitForTimeout(300);
  R.expect((await t.evaluate(() => window.__store["settings/open"]?.days))?.includes(3), "Open Lessons opens a day for everyone");
  await t.click("#swview"); await t.waitForTimeout(400);
  th = "#day-2 (trainee view)"; await t.evaluate(() => { location.hash = "day-2"; }); await t.waitForTimeout(400);
  R.expect(!(await t.$("#dk")), "Switch View shows a trainee's locks (Day 2 locked)");
  th = "#day-3 (trainee view)"; await t.evaluate(() => { location.hash = "day-3"; }); await t.waitForTimeout(400);
  R.expect(await t.$("#dk"), "a day opened with Open Lessons is open in trainee view");
  R.expect(!(await t.$("#dkpv")), "trainee view hides Presenter view");
  await tctx.close();
});

// 5. every page at the three screen sizes
const ROUTES = ["overview", "practice", "checks", "tools", "case-status", "scorecards", "final", "updates", "admin", "admin-control", "admin-open", "guide", "attendance",
  ...DAYS.flatMap((d) => [`day-${d.day}`, `day-${d.day}-s4`, `day-${d.day}-notes`, `day-${d.day}-lab`, `day-${d.day}-lab-1`, `day-${d.day}-web`, `day-${d.day}-quiz`, `casefile-${d.day}`, `sop-${d.day}`, `roleplay-${d.day}`])];
for (const [w, h] of QUICK ? VIEWPORTS.slice(0, 1) : VIEWPORTS) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  let at = "";
  R.watch(p, () => `${at} at ${w}×${h}`);
  await p.goto(srv.url + "#overview");
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [PROGRESS_KEY, unlockedProgress()]); await p.reload(); await p.waitForTimeout(300);
  const bad = [];
  for (const r of ROUTES) {
    at = "#" + r; await p.evaluate((x) => { location.hash = x; }, r); await p.waitForTimeout(220);
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth - innerWidth, sh: document.documentElement.scrollHeight - innerHeight }));
    if (m.sw > 1) bad.push(`#${r} scrolls sideways by ${m.sw}px`);
    if (w > 1000 && m.sh > 1) bad.push(`#${r} scrolls the page by ${m.sh}px`);
  }
  R.expect(!bad.length, `${ROUTES.length} pages fit at ${w}×${h}`, bad.join("; "));
  await p.close();
}

await browser.close(); srv.close();
R.done();
