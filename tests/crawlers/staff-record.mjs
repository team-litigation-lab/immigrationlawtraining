// 🧑‍💼 Staff progress on the person's own record (worker/staff.js, js/staff-sync.js, js/staff-record.js), against the real server code
// with a KV store in memory: who is let in, a Knowledge Check taken on the page, another browser, two people on one computer,
// progress from before records existed, closed access, an admin, a trainee, and a server that doesn't answer.
// Usage: node tests/crawlers/staff-record.mjs      (OUT=<file> also writes the saved records, for the Portal's report)
import { serve, chromium, course, PROGRESS_KEY } from "./lib.mjs";
import { staff, personId, PREFIX, STAFF_TOPIC } from "../../worker/staff.js";
import crypto from "node:crypto"; import fs from "node:fs"; import assert from "node:assert/strict";
const store = new Map(), env = { PORTAL_SSO_SECRET: "test", LSH_KV: { get: async (k) => store.get(k) ?? null, put: async (k, v) => void store.set(k, v) } };
const REC = globalThis.LSH_STAFF_RECORD, at = (n) => `2026-12-${String(n).padStart(2, "0")}T10:00:00.000Z`;
const ticket = (o = {}, key = "test") => { const p = Buffer.from(JSON.stringify({ first: "Ana", last: "Cruz", b: "B100926", p: STAFF_TOPIC, exp: Date.now() + 3e5, ...o })).toString("base64url"); return p + "." + crypto.createHmac("sha256", "portal-sso:" + key).update(p).digest("base64url"); };
const ask = async (path, body, e = env, headers = {}) => { const r = await staff(new Request("http://x/api/staff/" + path, { method: "POST", body: JSON.stringify(body), headers }), e, "/api/staff/" + path); return { s: r.status, ...(await r.json()) }; };
const rec = (id) => JSON.parse(store.get(`${PREFIX}trainee:${id}`) || "null"), days = (o) => ({ rev: 1, days: Object.fromEntries(Object.entries(o).map(([n, best]) => [n, { seen: [1, 2], kc: { best, last: best, attempts: 1, at: at(+n) } }])) });

// ---- who is let in
assert.equal(personId("Ana Cruz", "10-09-2026"), "ana-cruz--b100926"); assert.equal(personId("José Peña", "S1"), "jose-pena--s1");
for (const [t, why] of [[ticket({}, "other"), "signature"], [ticket({ exp: Date.now() - 1 }), "expired"], [ticket({ exp: Date.now() + 9e6 }), "expired"], [ticket({ p: "IMMIGRATION LAW" }), "format"], [ticket({ p: undefined }), "format"], [ticket({ b: "" }), "format"], [ticket({ r: "s" }), "format"], ["x", "format"], ["", "format"]]) {
  const r = await ask("open", { ticket: t }); assert.equal(r.s, 401, why); assert.equal(r.code, why); }
assert.equal((await ask("open", { ticket: ticket() }, { ...env, PORTAL_SSO_SECRET: "" })).s, 503); assert.equal((await ask("open", { ticket: ticket() }, { ...env, LSH_KV: undefined })).s, 503);
assert.equal((await ask("open", { ticket: ticket() }, env, { origin: "https://example.com" })).s, 403);
assert.deepEqual(await ask("open", { ticket: ticket({ r: "a", n: "Boss" }) }), { s: 200, ok: true, admin: true }); assert.equal(store.size, 0, "a refused or an admin's ticket saves something");
const a = await ask("open", { ticket: ticket() }); assert.equal(a.id, "ana-cruz--b100926"); assert.deepEqual(rec(a.id).dayProgress, {}); assert.equal(rec(a.id).approved, true);
assert.equal((await ask("save", { token: ticket(), state: days({ 1: 90 }) })).s, 401, "a ticket saves"); assert.equal((await ask("open", { ticket: a.token })).s, 401, "a session passes as a ticket");
for (const state of [null, [], "x", {}, { days: 4 }]) assert.equal((await ask("save", { token: a.token, state })).s, 400);
assert.equal((await ask("save", { token: a.token, state: { days: {}, pad: "x".repeat(1000001) } })).s, 413);

// ---- what is saved: a day is done once its check is passed, and stays done with its first date and best score
await ask("save", { token: a.token, state: days({ 1: 90, 2: 60 }) });
assert.deepEqual(rec(a.id).dayProgress, { 1: { step: 2, score: 90, done: true, doneAt: at(1) }, 2: { step: 2, score: 60 } });
await ask("save", { token: a.token, state: { rev: 9, days: { 1: { seen: [3], kc: { best: 75, last: 75, attempts: 2, at: at(20) } } } } });
assert.deepEqual(rec(a.id).dayProgress[1], { step: 3, score: 90, done: true, doneAt: at(1) }, "a retake moved the date or lowered the score"); assert.equal(rec(a.id).dayProgress[2].score, 60, "another browser's save dropped a day");
assert.equal(REC.dayProgress({ days: { 1: { kc: { best: 999, at: "2099-01-01T00:00:00Z" } } } }, null, Date.parse(at(5)))[1].doneAt, at(5)); assert.equal(REC.dayProgress({ days: { 1: { kc: { best: "90" } } } })[1], undefined);
store.set(PREFIX + "access:blocked", JSON.stringify({ ids: { [a.id]: { why: "Revoked" } } }));
assert.equal((await ask("save", { token: a.token, state: days({ 3: 90 }) })).code, "closed"); assert.equal((await ask("open", { ticket: ticket() })).code, "closed"); assert.equal(rec(a.id).dayProgress[3], undefined);
store.clear();

// ---- on the page
const srv = await serve((q, p) => (down ? new Response("{}", { status: 500 }) : staff(q, env, p))); let down = false;
const b = await (await chromium()).launch(), errs = [], C = course();
const browser = async () => { const c = await b.newContext({ viewport: { width: 1366, height: 768 } }); c.setDefaultTimeout(8000); await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 200, body: "" })); return c; };
const open = async (c, t, hash = "") => { const p = await c.newPage(); p.on("pageerror", (e) => errs.push(e.message)); await p.goto(srv.url + (t ? "?ticket=" + t : "") + hash); return p; };
const settled = (p, want = "saved") => p.waitForFunction((w) => window.lshStaffSync && lshStaffSync.status() === w, want, { timeout: 15000 });
const until = async (fn, what) => { for (let i = 0; i < 100; i++) { if (fn()) return; await new Promise((r) => setTimeout(r, 100)); } assert.fail(what); };
const go = async (p, h) => { await p.evaluate((h) => { location.hash = "#" + h; }, h); await p.waitForTimeout(80); };
const pass = async (p, n) => { await go(p, `day-${n}-quiz`); await p.click("#start"); await answer(p, n); };
const answer = async (p, n) => { const qs = C.days[n - 1].knowledgeCheck;
  for (let i = 0; i < qs.length; i++) { await p.check(`#kq input[value="${qs[i].answer}"]`); await p.click("#lock"); await p.click("#lock"); } };
const best = (p, id, n) => p.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k) || "{}").days?.[n]?.kc?.best ?? null, [`${PROGRESS_KEY}-staff-${id}`, n]);   // what this browser shows them
const note = (p) => p.locator("#staffnote").count(), keys = (p) => p.evaluate(() => Object.keys(localStorage).filter((k) => /progress/.test(k)).sort());

const c1 = await browser(); let p = await open(c1, ticket()); await settled(p); assert.equal(await note(p), 0); assert.ok(!/ticket=/.test(p.url()));
await go(p, "day-1-s3"); await pass(p, 1); await until(() => rec(a.id)?.dayProgress?.[1]?.done, "a passed Knowledge Check isn't on the record within 10 seconds");
assert.equal(rec(a.id).dayProgress[1].score, 100); assert.match(await (await go(p, "scorecards"), p.innerText("#app")), /Saved to your training record/);
await go(p, "day-2-s4"); await p.goto("about:blank"); await until(() => rec(a.id).dayProgress[2]?.step, "leaving the page loses the last slides");
const c2 = await browser(); p = await open(c2, ticket()); await settled(p); await pass(p, 2); await until(() => rec(a.id).dayProgress[2]?.done, "a second browser doesn't save"); assert.ok(rec(a.id).dayProgress[1].done, "a second browser lost Day 1");
p = await open(c2, ""); await settled(p); assert.equal(await best(p, a.id, 1), 100, "a later visit without the card is signed out");   // (the session is remembered)

// two people on one computer
p = await open(c2, ticket({ first: "Ben", last: "Diaz" })); await settled(p); assert.equal(await best(p, "ben-diaz--b100926", 1), null, "the next person sees the last one's progress"); assert.match(await (await go(p, "checks"), p.innerText("#app")), /0 \/ 5/); assert.deepEqual(rec("ben-diaz--b100926").dayProgress, {});
p = await open(c2, ticket()); await settled(p); assert.equal(await best(p, a.id, 2), 100);

// progress from before records existed goes to them once, and the record answering in the middle of a check loses nothing
const c3 = await browser(); p = await open(c3, ""); await p.evaluate(([k, v]) => { localStorage.setItem(k + "-staff", v); localStorage.setItem(k, v); }, [PROGRESS_KEY, JSON.stringify(days({ 1: 80, 4: 72 }))]);
p = await open(c3, ticket({ first: "Cy", last: "Eno" })); await settled(p); await until(() => rec("cy-eno--b100926")?.dayProgress?.[4]?.done, "earlier progress isn't carried over");
assert.equal(rec("cy-eno--b100926").dayProgress[4].doneAt, at(4)); assert.deepEqual(await keys(p), [PROGRESS_KEY, PROGRESS_KEY + "-staff-cy-eno--b100926"], "the trainee's own progress was touched, or the old copy is still there");
let hold = true; const c4 = await browser(); await c4.route(/api\/staff\/open/, async (r) => { while (hold) await new Promise((x) => setTimeout(x, 50)); r.continue(); });
p = await open(c4, ticket({ first: "Di", last: "Flo" })); await go(p, "day-3-quiz"); await p.click("#start"); hold = false; await settled(p); assert.equal(await p.locator(".ladder").count(), 1, "the check was interrupted");
await answer(p, 3); await until(() => rec("di-flo--b100926")?.dayProgress?.[3]?.done, "a check open while signing in isn't saved");

// not saved: said plainly, and kept in the browser
down = true; const c5 = await browser(); p = await open(c5, ticket({ first: "Eve", last: "Gil" })); await settled(p, "off"); assert.equal(await note(p), 1); assert.match(await p.innerText("#staffnote"), /this browser only/); down = false;
store.set(PREFIX + "access:blocked", JSON.stringify({ ids: { "di-flo--b100926": {} } })); p = (await c4.pages())[0]; await pass(p, 5); await settled(p, "off"); assert.equal(await note(p), 1, "closed access isn't said");
// an admin leaves no record; a trainee has nothing to do with any of it
const n = store.size, c6 = await browser(); p = await open(c6, ticket({ r: "a", n: "Boss" })); await settled(p, "admin"); await pass(p, 1); p = await open(c6, ""); await settled(p, "admin"); assert.equal(await note(p), 0); assert.deepEqual(await keys(p), []); assert.equal(store.size, n, "an admin's look round is saved");
const c7 = await browser(), calls = []; c7.on("request", (r) => /api\/staff/.test(r.url()) && calls.push(r.url())); p = await open(c7, ticket({ p: "IMMIGRATION LAW" })); await pass(p, 1); await p.waitForTimeout(1200); assert.equal(await note(p), 0); assert.deepEqual(await keys(p), [PROGRESS_KEY]); assert.deepEqual(calls, []); assert.equal(store.size, n);
await b.close(); srv.close(); assert.deepEqual(errs, []);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify([...store]));
console.log("OK: staff progress reaches the person's own record and nobody else's; trainees unchanged.");
