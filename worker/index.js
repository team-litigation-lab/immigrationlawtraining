/* ============================================================
   🤖 The autograders' Worker: serves the course and grades written work with Claude

   POST /api/roleplay {day, id, turns, score} → a Live Roleplay caller's next line, or the finished call's score (see roleplay())
   POST /api/grade  {kind: "note", day, id, answer, taskScore}   → the AI Grader on a Skill Activity's work note
                    {kind: "takeaway", day, id, answer}            → a Knowledge Check Takeaway (id = its index)
   The page sends only the trainee's answer and which item it answers; the rubric, the case file and the answer key are
   read here from data/course.js, and the prompt is built by grading.js (the same file the page uses), so the endpoint
   grades this course's work and nothing else.
   Replies {ok: true, result} (result as grading.js cleanNote / cleanTakeaway keep it, the score worked out here), or
   {ok: false, error, retry}: not_configured (no ANTHROPIC_API_KEY: the page falls back to self-assessment), busy
   (rate limited or Claude overloaded: the page retries later by itself), bad_request, incomplete.
   Claude: the official SDK, model ANTHROPIC_MODEL or claude-opus-5-5, effort medium, structured outputs (the JSON schemas
   in grading.js), server-side fallbacks on a refusal. One call per grading (maxRetries 0); the page owns retries.
   Everything else is the static site (assets). The key is a Worker secret: never in the repo, never returned or logged.
   ============================================================ */
import "./window-shim.js";
import "../data/course.js";
import "../data/roleplay.js";
import "../grading.js";
import { staff } from "./staff.js";
import Anthropic from "@anthropic-ai/sdk";

const G = globalThis.LSH_GRADING, COURSE = globalThis.COURSE || { days: [] }, ROLEPLAY = globalThis.ROLEPLAY || {};
const DEFAULT_MODEL = "claude-opus-5-5";
const MAX_ANSWER = 6000, WINDOW_MS = 60 * 60 * 1000, PER_WINDOW = 60;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const fail = (error, status, retry = false) => json({ ok: false, error, retry }, status);

// best-effort per-address limit (one Worker instance's memory): stops one browser from running up the bill
const hits = new Map();
function limited(ip) {
  const now = Date.now(), h = hits.get(ip) || { start: now, n: 0 };
  if (now - h.start > WINDOW_MS) { h.start = now; h.n = 0; }
  h.n++; hits.set(ip, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k);
  return h.n > PER_WINDOW;
}

let client = null, clientKey = "";
function clientFor(key) {
  if (!client || clientKey !== key) { client = new Anthropic({ apiKey: key, maxRetries: 0 }); clientKey = key; }
  return client;
}

async function grade(request, env) {
  const key = String(env.ANTHROPIC_API_KEY || "").trim();
  if (!key) return fail("not_configured", 503);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("bad_request", 403);
  if (limited(request.headers.get("cf-connecting-ip") || "local")) return fail("busy", 429, true);

  let b;
  try { b = await request.json(); } catch (e) { return fail("bad_request", 400); }
  const day = COURSE.days.find((d) => d.day === +b?.day);
  const answer = typeof b?.answer === "string" ? b.answer.trim() : "";
  if (!day || !answer || answer.length > MAX_ANSWER) return fail("bad_request", 400);

  let prompt, schema, clean;
  if (b.kind === "note") {
    const a = day.practiceLab.activities.find((x) => x.id === b.id);
    if (!a) return fail("bad_request", 400);
    const ts = Number.isFinite(+b.taskScore) && b.taskScore !== null ? Math.max(0, Math.min(100, Math.round(+b.taskScore))) : null;
    prompt = G.notePrompt(day.practiceLab, a, answer, ts); schema = G.NOTE_SCHEMA; clean = G.cleanNote;
  } else if (b.kind === "takeaway") {
    const t = day.takeaways[+b.id];
    if (!t) return fail("bad_request", 400);
    prompt = G.takeawayPrompt(t, answer); schema = G.TAKEAWAY_SCHEMA; clean = G.cleanTakeaway;
  } else return fail("bad_request", 400);

  return ask(key, env, prompt, schema, clean);
}

// one Claude call with a JSON schema; the reply is kept only as `clean` keeps it
async function ask(key, env, prompt, schema, clean, effort = "medium") {
  let msg;
  try {
    msg = await clientFor(key).beta.messages.create({
      model: String(env.ANTHROPIC_MODEL || "").trim() || DEFAULT_MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort, format: { type: "json_schema", schema } },
      messages: [{ role: "user", content: prompt }],
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e instanceof Anthropic.APIConnectionError) return fail("busy", 503, true);
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return fail("not_configured", 503);
    if (e instanceof Anthropic.APIError && e.status >= 500) return fail("busy", 503, true);
    return fail("incomplete", 502, true);
  }
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") return fail("incomplete", 502, true);
  const text = (msg.content || []).filter((c) => c.type === "text").map((c) => c.text).join("");
  let parsed = null;
  try { parsed = JSON.parse(text); } catch (e) {}
  const result = clean(parsed);
  return result ? json({ ok: true, result, model: msg.model }) : fail("incomplete", 502, true);
}

/* 📞 POST /api/roleplay {day, id, turns: [{who: "caller"|"trainee", text}], score: bool}
   → {ok, result: {reply, done}} (the caller's next line) or, with score, {ok, result: {met, flags, score, feedback}}.
   The persona and the checklist come from data/roleplay.js; the page sends only which call and what was said. */
async function roleplay(request, env) {
  const key = String(env.ANTHROPIC_API_KEY || "").trim();
  if (!key) return fail("not_configured", 503);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("bad_request", 403);
  if (limited(request.headers.get("cf-connecting-ip") || "local")) return fail("busy", 429, true);
  let b;
  try { b = await request.json(); } catch (e) { return fail("bad_request", 400); }
  const c = (ROLEPLAY[+b?.day] || []).find((x) => x.id === b?.id);
  const turns = Array.isArray(b?.turns) ? b.turns.slice(-40).map((t) => ({ who: t?.who === "trainee" ? "trainee" : "caller", text: String(t?.text || "").slice(0, 1500) })) : [];
  if (!c || JSON.stringify(turns).length > 40000) return fail("bad_request", 400);
  if (b.score) {
    if (!turns.some((t) => t.who === "trainee")) return fail("bad_request", 400);
    return ask(key, env, G.roleplayScorePrompt(c, turns), G.RP_SCORE_SCHEMA, (g) => G.cleanCall(g, c.checklist.length));
  }
  return ask(key, env, G.roleplayPrompt(c, turns), G.RP_REPLY_SCHEMA, G.cleanReply, "low");   // a caller's line: quick, so the call keeps its pace
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/grade") {
      if (request.method !== "POST") return fail("bad_request", 405);
      return grade(request, env);
    }
    if (url.pathname === "/api/roleplay") {
      if (request.method !== "POST") return fail("bad_request", 405);
      return roleplay(request, env);
    }
    if (url.pathname.startsWith("/api/staff/")) return staff(request, env, url.pathname);   // 🧑‍💼 staff progress on their record
    if (url.pathname === "/api/grade/status") return json({ ok: true, configured: !!String(env.ANTHROPIC_API_KEY || "").trim() });
    return env.ASSETS.fetch(request);
  },
};
