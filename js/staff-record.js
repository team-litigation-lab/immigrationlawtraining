/* 🧑‍💼 staff-record.js — what a staff member's progress is, in one place for the page (js/staff-sync.js) and the Worker (worker/staff.js):
     merge(a, b)          two copies of the same person's progress (this browser's and their record's) made one, losing nothing:
                          the best score, the most attempts, the first pass, every slide seen, every activity done
     dayProgress(s, was)  the record the LSH Training Portal reads: { 1: { done, doneAt, score, step }, … }. A day is done when its
                          Knowledge Check is passed (70), as the course counts it; once done it stays done, with its first date */
(function (root) {
"use strict";
var DAYS = 5, PASS = 70;
var obj = function (v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
var num = function (v) { return typeof v === "number" && isFinite(v); };
var pct = function (v) { return num(v) ? Math.max(0, Math.min(100, Math.round(v))) : null; };
var time = function (v) { var t = typeof v === "string" ? Date.parse(v) : NaN; return isFinite(t) ? t : 0; };
var day = function (now) { return function (v) { var t = time(v); return t ? new Date(Math.min(t, now)).toISOString() : null; }; };   // never a date still to come
var first = function (a, b) { return !time(a) ? b : !time(b) ? a : time(a) <= time(b) ? a : b; };

function check(a, b) { // a Knowledge Check, or the Final Assessment
  if (!a || !b) return a || b || null;
  var out = Object.assign({}, time(a.at) >= time(b.at) ? a : b);
  out.best = Math.max(pct(a.best) || 0, pct(b.best) || 0);
  out.attempts = Math.max(a.attempts || 0, b.attempts || 0);
  var p = first(a.passedAt, b.passedAt); if (p) out.passedAt = p;
  return out;
}
function merge(a, b) {
  a = obj(a); b = obj(b);
  var newer = (b.rev || 0) > (a.rev || 0) ? b : a, older = newer === a ? b : a;
  var out = Object.assign({}, older, newer, { rev: Math.max(a.rev || 0, b.rev || 0), days: {}, final: check(a.final, b.final) });
  for (var n = 1; n <= DAYS; n++) {
    var x = obj(obj(newer.days)[n]), y = obj(obj(older.days)[n]);
    if (!Object.keys(x).length && !Object.keys(y).length) continue;
    var d = Object.assign({}, y, x);
    ["act", "tk", "aig", "rp"].forEach(function (k) { if (x[k] || y[k]) d[k] = Object.assign({}, obj(y[k]), obj(x[k])); });
    d.seen = [].concat(Array.isArray(y.seen) ? y.seen : [], Array.isArray(x.seen) ? x.seen : []).filter(function (v, i, all) { return all.indexOf(v) === i; });
    var kc = check(x.kc, y.kc); if (kc) d.kc = kc;
    out.days[n] = d;
  }
  return out;
}
function dayProgress(state, was, now) {
  now = now || Date.now(); was = obj(was);
  var out = {}, at = day(now);
  for (var n = 1; n <= DAYS; n++) {
    var d = obj(obj(obj(state).days)[n]), kc = obj(d.kc), old = obj(was[n]), best = Math.max(pct(kc.best) == null ? -1 : pct(kc.best), pct(old.score) == null ? -1 : pct(old.score));
    var step = (Array.isArray(d.seen) ? d.seen.length : 0) + Object.keys(obj(d.act)).length + (d.web ? 1 : 0);
    var r = { step: Math.max(step, old.step || 0) };
    if (best >= 0) r.score = best;
    if (old.done || best >= PASS) { r.done = true; r.doneAt = old.doneAt || at(kc.passedAt) || at(kc.at) || new Date(now).toISOString(); }
    if (r.step || r.done || best >= 0) out[n] = r;
  }
  return out;
}
root.LSH_STAFF_RECORD = { merge: merge, dayProgress: dayProgress, PASS: PASS, DAYS: DAYS };
})(typeof globalThis !== "undefined" ? globalThis : window);
