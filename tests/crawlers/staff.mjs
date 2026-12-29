// 🧑‍💼 The self-paced staff edition (js/lsh-staff.js): opened from the Portal's Staff card, every page loads, every day is open, and
// nothing shows a trainer, batch, attendance, ranking or presenter part; a trainee in the same browser keeps their own progress.
// Usage: node tests/crawlers/staff.mjs
import { serve, chromium, course, PROGRESS_KEY } from "./lib.mjs";
import assert from "node:assert/strict";
const ticket = (p) => Buffer.from(JSON.stringify({ first: "Jane", last: "Doe", b: "B100926", p, exp: Date.now() + 2e5 })).toString("base64url") + ".x";
const BAD = /\btrainers?\b|\btrainees?\b|\bbatch(es)?\b|\branking|\bpresenter\b|\bfacilitator|\bcohort|\battendance\b|\bis locked\b|🔒|switch view/i, LESSON = /🔒 https:|students, trainees|attendance (record|polic)|(school|class|hearing|court) attendance/i;
const srv = await serve(), b = await (await chromium()).launch(), bad = new Set(), errs = []; let n = 0;
const c = await b.newContext({ viewport: { width: 1366, height: 768 } }); await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 200, body: "" }));
const open = async (topic) => { const p = await c.newPage(); p.on("pageerror", (e) => errs.push(e.message)); await p.goto(srv.url + "?ticket=" + ticket(topic)); await p.waitForTimeout(400); return p; };
const go = async (p, h) => { await p.evaluate((h) => { location.hash = "#" + h; }, h); await p.waitForTimeout(60); };
const staff = await open("STAFF IMMIGRATION LAW"), hs = ["overview", "practice", "checks", "final", "scorecards", "updates", "case-status", "roleplay", "tools"];
for (let i = 1; i <= 12; i++) hs.push("tools-" + i);
for (const d of course().days) { const k = d.day; hs.push(`casefile-${k}`, `roleplay-${k}`, `day-${k}`, `day-${k}-notes`, `day-${k}-lab`, `day-${k}-web`, `day-${k}-quiz`, `day-${k}-quiz-tk`);
  for (let i = 1; i <= d.slides.length; i++) hs.push(`day-${k}-s${i}`); for (let i = 1; i <= d.practiceLab.activities.length; i++) hs.push(`day-${k}-lab-${i}`); }
for (const h of hs) { await go(staff, h); n++;
  const t = await staff.evaluate(() => { const a = [document.body.innerText]; document.querySelectorAll("[title],[aria-label],[placeholder]").forEach((e) => e.offsetParent && a.push(e.title || "", e.getAttribute("aria-label") || "", e.getAttribute("placeholder") || "")); return a.join("\n"); });
  assert.ok(t.length > 80, h + " is blank"); for (const l of t.split("\n")) if (BAD.test(l) && !LESSON.test(l)) bad.add(`${h}: ${l.trim().slice(0, 180)}`); }
for (const h of ["attendance", "guide", "sop-1", "admin", "admin-open", "admin-control"]) { await go(staff, h); await staff.waitForTimeout(100); assert.equal(await staff.evaluate(() => location.hash), "#overview", h + " opens"); }
const best = JSON.stringify({ rev: 1, days: { 4: { kc: { best: 90 } } } });
await staff.evaluate(([k, v]) => localStorage.setItem(k + "-staff", v), [PROGRESS_KEY, best]); await staff.reload(); assert.equal(await staff.evaluate(() => lshStaff.on()), true, "a reload leaves the staff edition"); await staff.close();
const tr = await open("IMMIGRATION LAW"); assert.equal(await tr.evaluate(() => lshStaff.on()), false);
await go(tr, "day-5"); assert.equal(await tr.evaluate(() => !!document.getElementById("dk")), false, "a trainee's Day 5 is open"); assert.match(await tr.evaluate(() => document.getElementById("nav").innerText + document.getElementById("nav").textContent), /Attendance/);
await b.close(); srv.close();
if (errs.length || bad.size) { console.error([...new Set(errs.map((e) => "page error: " + e)), ...bad].slice(0, 60).join("\n")); process.exit(1); }
console.log(`OK: ${n} staff pages, nothing a trainer runs, and the trainees' edition unchanged.`);
