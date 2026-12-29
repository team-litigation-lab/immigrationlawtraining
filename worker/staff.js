/* 🧑‍💼 The staff edition's records (self-paced staff CLE). Trainees have no records here: this is for staff only.

   Staff open the course from its Staff card on the LSH Training Portal, which signs a ticket saying who they are. The same
   PORTAL_SSO_SECRET as every LSH course checks it, and their progress is kept in the shared course KV (LSH_KV) as every other staff
   edition's is, so the Portal's Staff CLE completion report and Trainee Monitoring read it:
     ilstaff:trainee:<id>    { id, name, firstName, lastName, batch, registeredAt, approved, dayProgress, lastActive }
     ilstaff:progress:<id>   the course's own progress (P in index.html), so it follows the person to another browser
   <id> is the Portal's person key (name + batch), the same as in the other courses.

   POST /api/staff/open {ticket} or {token}     → { ok, id, name, token, state }   (an admin's ticket: { ok, admin: true }, nothing kept)
   POST /api/staff/save {token, state}          → { ok }
   Refused: 401 { ok: false, code } — expired, signature, format, closed; 503 not_configured; 413 too_large. */
import "../js/staff-record.js";
const REC = globalThis.LSH_STAFF_RECORD;

export const STAFF_TOPIC = "STAFF IMMIGRATION LAW", PREFIX = "ilstaff:";
const TICKET_MAX_MS = 10 * 60 * 1000, TOKEN_MS = 30 * 24 * 3600 * 1000, NEW_MS = 10 * 60 * 1000, MAX_BODY = 1000000;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const no = (code, status = 401) => json({ ok: false, code }, status);
const secretOf = (env) => String(env.PORTAL_SSO_SECRET || "").trim();

/* ---------- signatures ---------- */
const enc = new TextEncoder();
const b64url = (bytes) => { let s = ""; for (const x of bytes) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
async function hmac(key, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(text))));
}
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
// "<payload>.<signature>" → the payload, or the reason it is refused. A ticket and a session are signed with different keys.
async function read(key, text) {
  const parts = String(text || "").split(".");
  if (parts.length !== 2) return { why: "format" };
  if (!same(await hmac(key, parts[0]), parts[1])) return { why: "signature" };
  try { const v = JSON.parse(unb64(parts[0])); return Number(v.exp) > Date.now() ? { v } : { why: "expired" }; } catch (e) { return { why: "format" }; }
}
const ticketKey = (env) => "portal-sso:" + secretOf(env), sessionKey = (env) => "ilstaff-session:" + secretOf(env);
async function session(env, who) {
  const now = Date.now(), p = b64url(enc.encode(JSON.stringify({ first: who.first, last: who.last, b: who.batch, at: now, exp: now + TOKEN_MS })));
  return p + "." + await hmac(sessionKey(env), p);
}

/* ---------- a person's id: the same rule as every LSH course (candidateIds) and the Portal (personKeyOf) ---------- */
const slug = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const realDay = (mm, dd, yy) => { const d = new Date(Date.UTC(2000 + yy, mm - 1, dd)); return mm >= 1 && mm <= 12 && dd >= 1 && d.getUTCMonth() === mm - 1; };
function canonicalBatch(raw) {
  const m = /^B?(\d{2})(\d{2})(\d{4}|\d{2})(?:LSH[A-Z]*\d+)?$/.exec(String(raw || "").toUpperCase().replace(/[\s\-]/g, ""));
  if (!m) return "";
  const yy = m[3].slice(-2);
  return realDay(+m[1], +m[2], +yy) || realDay(+m[2], +m[1], +yy) ? `B${m[1]}${m[2]}${yy}` : "";
}
export function personId(name, batch) {
  let s = slug(name).slice(0, 40);
  if (!s) { let h = 0; for (const c of String(name || "")) h = (h * 31 + c.codePointAt(0)) >>> 0; s = "trainee-" + h.toString(36); }
  const b = slug(canonicalBatch(batch) || batch).slice(0, 20);
  return b ? `${s}--${b}` : s;
}

/* ---------- records ---------- */
const parse = (t) => { try { const v = JSON.parse(t || "null"); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch (e) { return null; } };
async function load(env, id) {
  const [rec, prog, blocked] = await Promise.all(["trainee:" + id, "progress:" + id, "access:blocked"].map((k) => env.LSH_KV.get(PREFIX + k)));
  return { rec: parse(rec), state: parse(prog), closed: !!((parse(blocked) || {}).ids || {})[id] || !!(parse(rec) || {}).rejected };
}
async function store(env, who, cur, state) {
  const now = new Date().toISOString();
  const rec = Object.assign({ id: who.id, name: who.name, firstName: who.first, lastName: who.last, batch: who.batch, registeredAt: now, approved: true }, cur.rec || {},
    { dayProgress: REC.dayProgress(state, (cur.rec || {}).dayProgress), lastActive: now });
  await Promise.all([env.LSH_KV.put(`${PREFIX}trainee:${who.id}`, JSON.stringify(rec)), state ? env.LSH_KV.put(`${PREFIX}progress:${who.id}`, JSON.stringify(state)) : null]);
}
function person(v) {
  const first = String(v.first || "").trim().slice(0, 80), last = String(v.last || "").trim().slice(0, 80), batch = String(v.b || "").trim().slice(0, 60);
  return first && last && batch ? { first, last, batch, name: `${first} ${last}`, id: personId(`${first} ${last}`, batch), at: Number(v.at) || 0 } : null;
}

export async function staff(request, env, path) {
  if (request.method !== "POST") return no("bad_request", 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return no("bad_request", 403);
  if (!secretOf(env) || !env.LSH_KV) return no("not_configured", 503);
  const text = await request.text();
  if (text.length > MAX_BODY) return no("too_large", 413);
  const b = parse(text);
  if (!b) return no("bad_request", 400);

  if (path === "/api/staff/open") {
    const r = b.ticket ? await read(ticketKey(env), b.ticket) : await read(sessionKey(env), b.token);
    if (!r.v) return no(r.why);
    if (b.ticket) {
      if (Number(r.v.exp) - Date.now() > TICKET_MAX_MS) return no("expired");
      if (r.v.p !== STAFF_TOPIC) return no("format");          // a trainee's ticket never opens a staff record
      if (r.v.r) return r.v.r === "a" ? json({ ok: true, admin: true }) : no("format");
    }
    const who = person(r.v); if (!who) return no("format");
    const cur = await load(env, who.id);
    if (cur.closed || (!b.ticket && !cur.rec && Date.now() - who.at > NEW_MS)) return no("closed");
    if (!cur.rec) await store(env, who, cur, cur.state);         // opened, not started
    return json({ ok: true, id: who.id, name: who.name, token: await session(env, who), state: cur.state });
  }
  if (path === "/api/staff/save") {
    const r = await read(sessionKey(env), b.token);
    if (!r.v) return no(r.why);
    const who = person(r.v), state = b.state;
    if (!who || !state || typeof state !== "object" || Array.isArray(state) || !state.days || typeof state.days !== "object") return no("bad_request", 400);
    const cur = await load(env, who.id);
    // a record gone since they signed in was removed on purpose; one made a moment ago may not be readable everywhere yet
    if (cur.closed || (!cur.rec && Date.now() - who.at > NEW_MS)) return no("closed");
    await store(env, who, cur, REC.merge(cur.state, state));
    return json({ ok: true });
  }
  return no("bad_request", 404);
}
