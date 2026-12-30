/* 🧑‍💼 staff-sync.js — a staff member's progress kept on their record, not only in this browser (worker/staff.js holds it).
   Loaded after js/lsh-staff.js and js/staff-record.js, before the course's own script. For a trainee or a trainer it does nothing.
   The Portal's ticket says who they are; afterwards this browser remembers their session for 30 days. Each person's copy in the
   browser is under their own key, so two people on one computer never share progress. Progress saved in this browser before records
   existed (under "<key>-staff") goes to the first person who opens the course here from their Staff card.
     keyFor(base)            where this browser keeps the progress of whoever is here ("" while the ticket is being checked)
     start({base, get, set}) signs in and brings the record and this browser's copy together, then set(progress)
     changed(now)            the course saved: send it soon (now: within a second, for a Knowledge Check)
     navHtml(), signOut()    the menu's 👤 name · Sign out
     status()                "saved" | "opening" | "admin" | "off" (this browser only) */
(function () {
"use strict";
var on = !!(window.lshStaff && lshStaff.on()), SESSION = "lsh-immig-staff-session", REC = window.LSH_STAFF_RECORD;
var ticket = null; try { ticket = new URL(location.href).searchParams.get("ticket"); } catch (e) {}
var get = function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
var put = function (k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
var me = on ? get(SESSION) : null, state = !on ? "off" : ticket || (me && me.token) ? "opening" : me && me.admin ? "admin" : "off", course = null, timer = null, due = 0, dirty = false, busy = false, fails = 0;

function api(path, body, last) {
  var text = JSON.stringify(body);
  return fetch("/api/staff/" + path, { method: "POST", headers: { "content-type": "application/json" }, body: text, keepalive: !!last && text.length < 60000 })
    .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j.status = r.status; return j; }); });
}
var refused = function (j) { return j.status >= 400 && j.status < 500 && j.status !== 429 && j.status !== 413; };

function note() { // progress that isn't reaching their record says so, on every page
  var el = document.getElementById("staffnote"), want = on && state === "off";
  if (!want) { if (el) el.remove(); return; }
  if (el || !document.body) return;
  el = document.createElement("p"); el.id = "staffnote"; el.setAttribute("role", "status");
  el.style.cssText = "margin:0;padding:8px 16px;background:#FFF4E5;color:#7A3E00;font-size:15px;line-height:1.4;text-align:center;border-bottom:1px solid #F3C98B";
  el.innerHTML = 'Your progress is being kept in this browser only. To save it to your training record, open this course from its card on the <a href="https://cm-training-activity.pages.dev/programs.html?index=staff" style="color:inherit;font-weight:700">Staff CLE Index</a>.';
  var bar = document.querySelector("header.bar"); bar ? bar.after(el) : document.body.prepend(el);
}
function off(forget) { state = "off"; if (forget) { put(SESSION, null); } note(); if (course) course.draw(); }

function start(c) {
  if (!on) return;
  course = c;
  if (state !== "opening") { note(); return; }
  var tries = 0, body = ticket ? { ticket: ticket } : { token: me.token }, fresh = !!ticket;
  if (fresh) { me = null; put(SESSION, null); }                       // whoever was here before is signed out
  (function go() {
    api("open", body).then(function (j) {
      if (!j.ok) { if (!refused(j) && ++tries < 4) return setTimeout(go, tries * 2000); return lost(refused(j)); }
      if (j.admin) { state = "admin"; put(SESSION, { admin: true }); course.set(course.get()); return; }        // an admin looking round: nothing is kept
      me = { id: j.id, name: j.name, token: j.token }; put(SESSION, me);
      var base = course.base + "-staff", mine = get(base + "-" + j.id), before = fresh ? get(base) : null;
      var all = [mine, before, course.get()].reduce(function (a, b) { return b ? REC.merge(a, b) : a; }, j.state || {});
      state = "saved"; course.set(all); if (before) put(base, null);
      if (JSON.stringify(REC.dayProgress(all)) !== JSON.stringify(REC.dayProgress(j.state)) || (all.rev || 0) !== ((j.state || {}).rev || 0)) changed(true);
    }, function () { if (++tries < 4) return setTimeout(go, tries * 2000); lost(false); });
  })();
  // signed out by the course: this browser only. No answer: the session stays, and the next visit tries again.
  function lost(forget) { off(forget); course.set(course.get()); }
}
function changed(now) {
  if (state !== "saved") return;
  dirty = true;
  var at = Date.now() + (now ? 800 : 15000);
  if (timer && due <= at) return;
  clearTimeout(timer); due = at; timer = setTimeout(send, at - Date.now());
}
function send(last) {
  clearTimeout(timer); timer = null;
  if (state !== "saved" || !dirty || (busy && last !== true)) return;
  dirty = false; busy = true;
  api("save", { token: me.token, state: course.get() }, last === true).then(function (j) {
    busy = false;
    if (j.ok) { fails = 0; if (dirty) changed(); return; }
    if (refused(j)) return off(true);
    again();
  }, function () { busy = false; again(); });
}
function again() { dirty = true; fails++; clearTimeout(timer); due = Date.now() + Math.min(300000, 15000 * fails); timer = setTimeout(send, due - Date.now()); }
if (on) {
  addEventListener("pagehide", function () { send(true); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") send(true); });
}
// who is signed in, and Sign out: what isn't sent yet goes first, then this browser forgets them (their copy stays under their own key)
function navHtml() {
  if (!on || !me || !me.id || state === "off") return "";
  var e = function (s) { return String(s || "").replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  return '<a class="portal" id="staffout" href="#" title="Signed in as ' + e(me.name || me.id) + ': your progress saves to your training record. Sign out." onclick="lshStaffSync.signOut();return false">👤 ' + e(String(me.name || me.id).split(" ")[0]) + " · Sign out</a>";
}
function signOut() { send(true); state = "admin"; put(SESSION, null); location.href = "https://cm-training-activity.pages.dev/programs.html?index=staff"; }
window.lshStaffSync = { start: start, navHtml: navHtml, signOut: signOut, changed: changed, status: function () { return state; },
  keyFor: function (base) { return state === "admin" || (ticket && state === "opening") ? "" : base + "-staff" + (me && me.id && state !== "off" ? "-" + me.id : ""); } };
})();
