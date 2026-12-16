// node test/conversion_ux.test.mjs
// The free-limit notice (#moveWallCta) and what happens around it: after a free Google move, after Pro unlocks in
// another tab, and for the Reminders and Things exports. Runs the built page's own script (run build.py first) with
// the real core.js, a small fake DOM, a fake Google Tasks API and a fake /api/license. No packages needed.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = f => readFileSync(new URL("../public/" + f, import.meta.url), "utf8");
const home = read("index.html"), coreJs = new vm.Script(read("core.js"), { filename: "public/core.js" });
const app = [...home.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('const LKEY = "mmt-license"'));
assert.ok(app, "app script found in public/index.html");
const appJs = new vm.Script(app, { filename: "public/index.html" });
const markup = home.replace(/<script[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, "");
const plain = h => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const idle = async () => { for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); };

// ── A DOM with just what the page's script touches ───────────────────────────
class El {
  constructor(tag, attrs = "", html = "") {
    this.tag = tag; this.hidden = /\shidden(\s|$)/.test(attrs); this.checked = /\schecked(\s|$)/.test(attrs);
    this.className = (attrs.match(/class="([^"]*)"/) || [])[1] || ""; this.id = (attrs.match(/\sid="([^"]*)"/) || [])[1] || "";
    this.value = ""; this.disabled = false; this.style = {}; this.dataset = {}; this.on = {}; this.scrolls = []; this.stamps = 0; this.inputs = [];
    this.firstElementChild = tag === "i" ? null : new El("i");
    this._html = html;
    const el = this;
    this.classList = { contains: c => el.className.split(" ").includes(c), remove: c => el.classList.toggle(c, false), add: c => el.classList.toggle(c, true),
      toggle: (c, v) => { const s = new Set(el.className.split(" ").filter(Boolean)); (v === undefined ? !s.has(c) : v) ? s.add(c) : s.delete(c); el.className = [...s].join(" "); } };
  }
  get innerHTML() { return this._html; }
  set innerHTML(h) {
    this._html = h;
    if (this.id === "lists") this.inputs = [...h.matchAll(/<input type="checkbox" value="([^"]*)"( checked)?>/g)].map(m => ({ value: m[1], checked: !!m[2] }));
    if (this.id === "freeList") this.value = (h.match(/<option value="([^"]*)"/) || [])[1] || "";
  }
  get textContent() { return plain(this._html); }
  set textContent(t) { this._html = String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  insertAdjacentHTML(where, h) { if (h.includes("mstamp")) this.stamps++; else this._html = h + this._html; }   // the "Moved" stamp isn't text
  querySelectorAll(q) { return q === "input:checked" ? this.inputs.filter(i => i.checked) : q === "input" ? this.inputs : []; }
  addEventListener(ev, f) { (this.on[ev] = this.on[ev] || []).push(f); }
  fire(ev, e = {}) { (this.on[ev] || []).forEach(f => f({ target: this, ...e })); }
  scrollIntoView(o) { this.scrolls.push({ ...o }); }   // copied: an object from the page's own context isn't deepStrictEqual to ours
  prepend() {} appendChild() {} remove() {} focus() {} select() {} click() {}
}

// ── One open page ────────────────────────────────────────────────────────────
// opt.token(): runs when Google's window opens, returns its answer. opt.onWrite(n): runs before the n-th write.
function page(lists, opt = {}) {
  const els = new Map();
  for (const m of markup.matchAll(/<([a-z0-9]+)((?:\s[^<>]*)?\sid="([^"]+)"[^<>]*)>(?=([^]*?)(?:<\/\1>|$))/g)) els.set(m[3], new El(m[1], m[2], m[4].length < 400 ? m[4] : ""));
  const backups = ["csv", "md", "json", "html"].map(k => Object.assign(new El("button"), { dataset: { dl: k } }));
  const win = {}, data = new Map(), google = { lists: [], writes: [] }, steps = []; let asks = 0, license = { ok: true };
  const answer = (status, j) => ({ ok: status < 400, status, json: async () => j, headers: { get: () => null } });
  const ctx = {
    document: { getElementById: id => els.get(id) || null, querySelector: () => null, querySelectorAll: q => q === "[data-dl]" ? backups : [],
      createElement: t => new El(t), addEventListener() {}, readyState: "complete", visibilityState: "visible", documentElement: new El("html"), body: new El("body"), head: new El("head") },
    addEventListener: (ev, f) => { (win[ev] = win[ev] || []).push(f); }, matchMedia: () => ({ matches: !!opt.reducedMotion }),
    localStorage: { getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => data.set(k, String(v)), removeItem: k => data.delete(k) },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, navigator: { platform: "Win32", userAgent: "" },
    location: { search: "", pathname: "/", hash: "" }, history: { replaceState() {} }, performance, requestAnimationFrame() {}, console,
    URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} }, Blob, URLSearchParams, setTimeout: (f, ms) => { setTimeout(f, ms).unref(); }, clearTimeout,
    alert: m => { throw new Error("alert: " + m); },
    Found: { ask: () => { asks++; }, step: (n, d) => steps.push(n + ":" + d) },
    google: { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: async () => {
      try { if (opt.token) await opt.token(); c.callback({ access_token: "g-token" }); } catch (e) { c.error_callback({ type: e.message }); } } }) } } },
    fetch: async (url, init) => {
      if (url === "/api/license") return answer(200, license);
      assert.ok(url.startsWith("https://tasks.googleapis.com/tasks/v1/"), "unexpected request: " + url);
      if (init.method !== "POST") return answer(200, { items: google.lists.map(title => ({ title })) });
      const body = JSON.parse(init.body);
      if (url.endsWith("/users/@me/lists")) { google.lists.push(body.title); return answer(200, { id: "L" + google.lists.length, title: body.title }); }
      if (opt.onWrite) { const refuse = await opt.onWrite(google.writes.length + 1); if (refuse) return answer(refuse, { error: { message: "Invalid Credentials" } }); }
      google.writes.push(body.title);
      return answer(200, { id: "T" + google.writes.length });
    },
  };
  ctx.window = ctx; vm.createContext(ctx); coreJs.runInContext(ctx); appJs.runInContext(ctx);
  const $ = id => { assert.ok(els.has(id), "#" + id + " is in the page"); return els.get(id); };
  const p = {
    $, ctx, google, steps, run: code => vm.runInContext(code, ctx), asks: () => asks, text: id => $(id).textContent,
    scan(x) { ctx.__lists = x; p.run("show(CORE.buildModel(__lists, null))"); },
    wall: () => $("moveWallCta").hidden ? null : { title: $("moveWallTitle").textContent, text: $("moveWallText").textContent, buy: $("moveWallBuy").textContent },
    tick(id, on) { $("lists").inputs.find(i => i.value === id).checked = on; $("lists").fire("change"); },
    pick(id) { $("freeList").value = id; $("freeList").fire("change"); },
    move: () => $("goGoogle").onclick(), backup: () => backups[0].onclick(),
    // Paid in another tab: that tab stored the key, this one hears about it and asks the server.
    async unlock(reply) { license = reply || { ok: true }; const v = JSON.stringify({ key: "KEY-12345678", id: "lki_1" }); data.set("mmt-license", v); win.storage.forEach(f => f({ key: "mmt-license", newValue: v })); await idle(); },
  };
  if (lists) p.scan(lists);
  return p;
}
const list = (id, n, steps = 0, done = 0) => ({ list: { id, displayName: id }, tasks: Array.from({ length: n }, (_, i) => ({ id: `${id}-${i}`, title: `${id} ${i}`,
  status: i < done ? "completed" : "notStarted", createdDateTime: "2026-10-01T09:00:00Z", checklistItems: Array.from({ length: steps }, (_, k) => ({ displayName: `step ${k}` })) })) });
// 60 tasks in two lists. The 40 in Errands have 2 steps each, so counting Google writes instead of tasks shows up.
const TWO = () => [list("Errands", 40, 2), list("Work", 20)];

const POST = { title: "25 tasks are in Google Tasks — 35 more are still in Microsoft To Do",
  text: "Unlock Pro ($6.99 once) to move all 60 selected tasks across 2 lists. Keep this tab open and use the same Google account, then press the Google Tasks button above again (Google will ask you to allow access once more) — tasks already moved in this tab are skipped automatically.",
  buy: "Unlock Pro & move all 60 tasks · $6.99 once" };
const DEFAULT = "Connect Google Tasks & move";
const preMove = (w, full, left) => { assert.ok(w, "the notice is open"); assert.ok(!/are in Google Tasks|already moved/.test(w.title + w.text), "claims nothing was moved: " + w.title);
  assert.ok((w.title + w.text).includes(String(full)) && w.text.includes(String(left)), `${full} selected, ${left} left: ${w.title} ${w.text}`); assert.strictEqual(w.buy, `Unlock Pro & move all ${full} tasks · $6.99 once`); };

// ── The markup, and what must not change ─────────────────────────────────────
{
  const at = markup.indexOf('id="moveWallCta"'), cta = markup.slice(at, markup.indexOf('id="pay"', at));
  for (const id of ["moveWallTitle", "moveWallText", "moveWallBuy", "moveWallKey", "moveWallTrust"]) assert.ok(cta.includes(`id="${id}"`), "#" + id + " is in #moveWallCta");
  assert.ok(cta.includes('<b id="moveWallTitle"></b>'));
  assert.strictEqual(plain(cta.match(/<small id="moveWallTrust">(.*?)<\/small>/)[1]), "One-time $6.99 · no subscription · up to 10 browsers · 14-day refund · unlocks this tab automatically");
  for (const line of ["const GOOGLE_REVIEW = false;", 'scope: "https://www.googleapis.com/auth/tasks",', 'const MS_SCOPE = "openid profile Tasks.Read";']) assert.ok(app.includes(line), line);
}

// ── 1. After a free Google move ──────────────────────────────────────────────
{
  let during;
  const p = page(TWO(), { token: () => { during = p.wall(); } });
  assert.strictEqual(p.wall(), null); assert.strictEqual(p.text("goGoogle"), DEFAULT);
  await p.move();
  preMove(during, 60, 35);   // at click time, before Google's window has answered
  assert.deepStrictEqual(p.wall(), POST, "whole tasks, not tasks + steps");
  assert.strictEqual(p.google.writes.length, 75, "25 tasks and their 50 steps");
  assert.deepStrictEqual(p.$("moveWallCta").scrolls, [{ block: "center", behavior: "smooth" }], "scrolled into view once, after the move");
  assert.ok(p.text("gStatus").startsWith("Done! 75 tasks and subtasks")); assert.strictEqual(p.$("gStatus").stamps, 1);
  assert.strictEqual(p.text("goGoogle"), DEFAULT); assert.strictEqual(p.$("goGoogle").disabled, false);
  p.$("moveWallBuy").fire("click");
  assert.ok(p.steps.includes("wall:limit-google") && p.steps.includes("moved:google-free") && p.steps.includes("buy:wall-google"), p.steps.join(" "));
  // The same list again: nothing is written twice and the numbers stay right.
  await p.move();
  assert.strictEqual(p.google.writes.length, 75); assert.deepStrictEqual(p.wall(), POST);
  // Then 20 more from the other list: both moves count.
  p.pick("Work"); await p.move();
  assert.ok(p.wall().title.startsWith("45 tasks are in Google Tasks — 15 more are still in"), p.wall().title);
}
{ // One list, four digits, reduced motion.
  const p = page([list("Big", 1200)], { reducedMotion: true }); await p.move();
  assert.strictEqual(p.wall().title, "25 tasks are in Google Tasks — 1,175 more are still in Microsoft To Do");
  assert.ok(p.wall().text.startsWith("Unlock Pro ($6.99 once) to move all 1,200 selected tasks across 1 list. Keep"), p.wall().text);
  assert.strictEqual(p.wall().buy, "Unlock Pro & move all 1,200 tasks · $6.99 once");
  assert.deepStrictEqual(p.$("moveWallCta").scrolls, [{ block: "center", behavior: "auto" }]);
}
{ // One task moved, one left.
  const p = page([list("A", 1), list("B", 1)]); await p.move();
  assert.strictEqual(p.wall().title, "1 task is in Google Tasks — 1 more is still in Microsoft To Do");
}
// Google's window closed, or access lost partway: the notice never says the move worked, and nothing scrolls away.
for (const opt of [{ token: () => { throw new Error("popup_closed"); } }, { onWrite: n => n === 10 ? 401 : 0 }]) {
  const p = page(TWO(), opt); await p.move();
  preMove(p.wall(), 60, 35);
  assert.strictEqual(p.$("gStatus").className, "status err"); assert.strictEqual(p.$("moveWallCta").scrolls.length, 0); assert.strictEqual(p.asks(), 0);
  assert.strictEqual(p.$("goGoogle").disabled, false); assert.strictEqual(p.run("movingGoogle"), false); assert.strictEqual(p.run("googleMoveSnap"), null);
}

// ── 2. Changing the selection drops the snapshot; title, text and button change together ──
for (const [what, edit, full, left] of [
  ["a list unticked", p => p.tick("Work", false), 40, 15],
  ["completed tasks left out", p => { p.$("withDone").checked = false; p.$("withDone").fire("change"); }, 50, 25],
  ["another list for the free move", p => p.pick("Work"), 60, 40],
  ["the All button", p => p.$("all").onclick(), 60, 35],
]) {
  const p = page([list("Errands", 40, 2, 10), list("Work", 20)]); await p.move();
  assert.deepStrictEqual(p.wall(), POST, what);
  edit(p);
  preMove(p.wall(), full, left); assert.strictEqual(p.run("googleMoveSnap"), null, what);
  assert.strictEqual(p.$("moveWallCta").scrolls.length, 1, "no scrolling on an edit: " + what);
}
for (const [what, end] of [["nothing ticked", p => p.$("none").onclick()], ["a new scan", p => p.scan(TWO())], ["Forget my tasks", p => p.$("signout").onclick()], ["Pro", p => p.run("setPro(true)")]]) {
  const p = page(TWO()); await p.move(); end(p);
  assert.strictEqual(p.wall(), null, what); assert.strictEqual(p.run("googleMoveSnap"), null, what);
  assert.strictEqual(p.text("moveWallTitle") + p.text("moveWallText"), "", what); assert.strictEqual(p.text("moveWallBuy"), "Unlock Pro · $6.99 once", what);
}
{ // Unticked while the move is running: the list that moved is no longer selected, so no "are in Google Tasks" numbers.
  const p = page([list("Errands", 40, 2), list("Work", 30)], { onWrite: n => { if (n === 5) p.tick("Errands", false); } }); await p.move();
  preMove(p.wall(), 30, 5);
}

// ── 3. "How did you find us?" waits when a free Google move left tasks behind ──
{
  const p = page(TWO()); await p.move(); assert.strictEqual(p.asks(), 0, "not on top of the notice");
  p.backup(); assert.strictEqual(p.asks(), 1, "still asked after a backup");
  const all = page([list("Small", 10, 1)]); await all.move();
  assert.strictEqual(all.asks(), 1, "asked when the free move covered everything"); assert.strictEqual(all.wall(), null);
  const pro = page(TWO()); pro.run("setPro(true)"); await pro.move();
  assert.strictEqual(pro.asks(), 1, "asked after a Pro move"); assert.strictEqual(pro.google.writes.length, 140);
  // Two small lists moved one after the other: nothing is left, so nothing says so.
  const both = page([list("A", 20), list("B", 20)]); await both.move();
  assert.ok(both.wall().title.startsWith("20 tasks are in Google Tasks — 20 more")); assert.strictEqual(both.asks(), 0);
  both.pick("B"); await both.move();
  assert.strictEqual(both.wall(), null); assert.strictEqual(both.asks(), 1);
}

// ── 4. Pro unlocked in another tab ───────────────────────────────────────────
const NOTE = (left, done) => `Pro is unlocked — press the button above to move your remaining ${left} tasks (the ${done} already moved in this tab will be skipped; Google will ask for permission once more).`;
{
  const p = page(TWO()); await p.move(); await p.unlock();
  assert.strictEqual(p.run("PRO"), true); assert.strictEqual(p.wall(), null);
  assert.strictEqual(p.text("gStatus"), NOTE(35, 25)); assert.strictEqual(p.$("gStatus").className, "status ok");
  assert.strictEqual(p.text("goGoogle"), "Move remaining 35 tasks to Google Tasks", "still there after refreshFree()");
  // The label and this one message follow the selection.
  p.tick("Work", false);
  assert.strictEqual(p.text("goGoogle"), "Move remaining 15 tasks to Google Tasks"); assert.strictEqual(p.text("gStatus"), NOTE(15, 25));
  p.tick("Work", true);
  // The rest moves, without writing anything twice.
  await p.move();
  assert.strictEqual(p.google.writes.length, 140); assert.strictEqual(new Set(p.google.writes.filter(t => !t.startsWith("step"))).size, 60);
  assert.deepStrictEqual([...p.google.lists], ["Errands", "Work"]);
  assert.ok(p.text("gStatus").startsWith("Done! 140 tasks and subtasks")); assert.strictEqual(p.text("goGoogle"), "Connect Google Tasks & move all 60 tasks"); assert.strictEqual(p.asks(), 1);
  // Only the change from locked to unlocked says anything: not later setPro(true) calls or edits.
  const said = p.text("gStatus");
  p.run("setPro(true)"); p.tick("Work", false); p.ctx.refreshFree();
  assert.strictEqual(p.text("gStatus"), said); assert.strictEqual(p.text("goGoogle"), "Connect Google Tasks & move all 40 tasks");
  p.$("none").onclick(); assert.strictEqual(p.text("goGoogle"), DEFAULT, "nothing selected");
  p.$("all").onclick(); p.$("signout").onclick(); assert.strictEqual(p.text("goGoogle"), DEFAULT, "tasks forgotten");
}
{ // Nothing moved yet: only the label changes.
  const p = page(TWO()); p.run('status("Something else", "", $("gStatus"))'); await p.unlock();
  assert.strictEqual(p.text("gStatus"), "Something else"); assert.strictEqual(p.text("goGoogle"), "Connect Google Tasks & move all 60 tasks");
  // No tasks on the page at all.
  const q = page(); await q.unlock();
  assert.strictEqual(q.run("PRO"), true); assert.strictEqual(q.text("goGoogle"), DEFAULT); assert.strictEqual(q.text("gStatus"), "");
}
{ // A Pro move that stops partway: an edit afterwards doesn't replace the reason, and the button offers the rest.
  const p = page(TWO(), { onWrite: n => n === 121 ? 401 : 0 }); p.run("setPro(true)"); await p.move();   // all of Errands (120 writes), then refused
  const why = p.text("gStatus"); assert.ok(why.includes("120 of 140 tasks and subtasks are already in Google Tasks."), why);
  p.$("all").onclick();
  assert.strictEqual(p.text("gStatus"), why); assert.strictEqual(p.$("gStatus").className, "status err");
  assert.strictEqual(p.text("goGoogle"), "Move remaining 20 tasks to Google Tasks"); assert.strictEqual(p.wall(), null);
}
{ // Refunded later: the label and the "Pro is unlocked" line go away again.
  const p = page(TWO()); await p.move(); await p.unlock(); p.run("setPro(false)");
  assert.strictEqual(p.text("goGoogle"), DEFAULT); assert.strictEqual(p.text("gStatus"), "");
}
{ // Unlocked while a move is running: its progress line stays, and the button offers the rest when it's done.
  const seen = [];
  const p = page(TWO(), { onWrite: async n => { if (n === 20) { seen.push(p.text("gStatus")); await p.unlock(); seen.push(p.text("gStatus"), p.run("PRO"), p.run("movingGoogle"), p.text("goGoogle")); } } });
  await p.move();
  assert.ok(seen[0].startsWith("Moving “Errands”"), seen[0]); assert.deepStrictEqual(seen.slice(1), [seen[0], true, true, DEFAULT]);
  assert.ok(p.text("gStatus").startsWith("Done! 75 tasks and subtasks")); assert.strictEqual(p.run("movingGoogle"), false); assert.strictEqual(p.wall(), null);
  assert.strictEqual(p.text("goGoogle"), "Move remaining 35 tasks to Google Tasks");
  // And while Google's window is open.
  const q = page(TWO(), { token: async () => { await q.unlock(); seen.push(q.text("gStatus")); } }); await q.move();
  assert.strictEqual(seen.pop(), "Opening Google…");
}

// ── 5. Reminders and Things: the notice never scrolls the instructions away ──
for (const [btn, kind, twice] of [["goApple", "reminders", /skip importing the free file/], ["goThings", "things", /skip the free buttons/]]) {
  const p = page(TWO()); p.$(btn).onclick();
  preMove(p.wall(), 60, 35); assert.ok(p.wall().text.includes("2 lists"), p.wall().text);
  assert.strictEqual(p.$("moveWallCta").scrolls.length, 0, kind);
  assert.ok(twice.test(p.wall().text) && /duplicates/.test(p.wall().text), "warns about moving the same tasks twice: " + p.wall().text);
  p.$("moveWallBuy").fire("click"); assert.ok(p.steps.includes("buy:wall-" + kind));
  const title = p.wall().title; p.tick("Work", false);
  preMove(p.wall(), 40, 15); assert.notStrictEqual(p.wall().title, title, "the title follows the selection");
  // After a free Google move, this notice is about this export, not about Google.
  const q = page(TWO()); await q.move(); q.$(btn).onclick();
  preMove(q.wall(), 60, 35); assert.strictEqual(q.$("moveWallCta").scrolls.length, 1, "only the Google move scrolled");
}

console.log("conversion tests passed");
