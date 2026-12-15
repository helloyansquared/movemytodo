// node test/site.test.js
// Checks the built pages in public/ (run build.py first): the live ids are filled in, a stored "mmt-license" unlocks
// Pro only after the server has confirmed it, and the privacy page lists every browser-storage item the site writes.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const PUB = path.join(__dirname, "..", "public");
const read = f => fs.readFileSync(path.join(PUB, f), "utf8");
const home = read("index.html"), privacy = read("privacy/index.html"), found = read("found.js");

// ── The app script ───────────────────────────────────────────────────────────
const app = [...home.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('const LKEY = "mmt-license"'));
assert.ok(app, "app script found in public/index.html");
new vm.Script(app, { filename: "public/index.html" });   // syntax, including a name declared twice

for (const line of ['const SITE = "https://movemytodo.com/";', 'const MS_CLIENT_ID = "b7c50b09-e3e0-4334-a78c-bbafc89a3beb";',
  'const GOOGLE_CLIENT_ID = "26189746666-r713cmmndeb2o79sm3ia2s89e1tivmm5.apps.googleusercontent.com";', 'const PRODUCT_ID = "pdt_0NskgwvLberpsSzV9p3sj";'])
  assert.ok(app.includes(line), "live value in public/index.html: " + line);
// No build placeholder left on any page. __SITE_NAME__ is not one: the page fills it in when it makes the Reminders file.
for (const f of fs.readdirSync(PUB, { recursive: true }).map(String).filter(f => f.endsWith(".html")))
  assert.deepStrictEqual((read(f).match(/__[A-Z][A-Z_]*__/g) || []).filter(x => x !== "__SITE_NAME__"), [], "placeholders left in public/" + f);

// ── License: what is in localStorage vs whether Pro is unlocked ──────────────
// Runs the page's own code, cut out by its first and last line, against a fake localStorage and a fake /api/license.
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a >= 0 && b > a, "in the app script (is public/ built from the current src/?): " + from); return app.slice(a, b); };
const CODE = cut('const LKEY = "mmt-license"', "// Checkout opens in a new tab")
  + cut("// One request to /api/license.", '$("keyGo").onclick')
  + cut("function recheck()", 'window.addEventListener("storage"')
  + cut("verifyStored(savedLic);", "const qs = new URLSearchParams");

const KEY = "KEY-12345678", KEY2 = "KEY-87654321";
const record = (key, id) => JSON.stringify(id === undefined ? { key, at: 1 } : { key, id, at: 1 });
const NEVER = () => new Promise(() => {});
const idle = () => new Promise(r => setImmediate(r));   // every answer given so far has been dealt with
// reply(body, n): what /api/license answers to the n-th request (a value or a promise); throwing means offline.
function page(stored, reply, product) {
  const data = new Map(stored === undefined ? [] : [["mmt-license", stored]]), asked = [], steps = [], said = [], clock = { t: 1e12 };
  const ctx = vm.createContext({
    PRODUCT_ID: product || "pdt_test", clock, window: {}, document: { readyState: "complete" }, refreshFree() {},
    step: (n, d) => steps.push(n + ":" + d), status: m => said.push(m),
    localStorage: { getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => data.set(k, String(v)), removeItem: k => data.delete(k) },
    fetch: async (url, init) => { assert.strictEqual(url, "/api/license"); const body = JSON.parse(init.body); asked.push(body); const j = await (reply || NEVER)(body, asked.length); return { json: async () => j }; },
  });
  vm.runInContext("Date.now = () => clock.t;\nfunction setPro(v) { PRO = v; }\n" + CODE, ctx);
  return { data, asked, steps, said, clock, pro: () => vm.runInContext("PRO", ctx), recheck: () => ctx.recheck(), activate: (k, where) => ctx.activate(k, where),
    lic: () => JSON.parse(data.get("mmt-license") || "null"), actions: () => asked.map(b => b.action + (b.action === "validate" ? (b.instance_id ? "+id" : "") : "")).join(" ") };
}
const answers = (...list) => (body, n) => { const a = list[Math.min(n, list.length) - 1]; if (a instanceof Error) throw a; return a; };
const no = error => ({ ok: false, ...(error ? { error } : {}) });
const OFFLINE = new TypeError("Failed to fetch");

(async () => {
  // Junk under this name unlocks nothing, is removed, and the server isn't asked.
  const JUNK = ["{}", "[]", "true", "1", '"x"', '{"key":""}', '{"key":"  "}', '{"key":1}', '{"key":null}', '{"key":{}}', '{"id":"lki_1"}', '[{"key":"KEY-12345678"}]',
    '{"key":"KEY-1","id":"lki_1"}', '{"key":"  short  ","id":"lki_1"}'];
  for (const v of JUNK) {
    const p = page(v, answers({ ok: true }));
    await idle();
    assert.strictEqual(p.pro(), false, `mmt-license = ${v} does not unlock Pro`);
    assert.ok(!p.data.has("mmt-license"), `mmt-license = ${v} is removed on startup`);
    // Written while the page is open: coming back to the tab must not unlock Pro either.
    p.data.set("mmt-license", v); p.recheck(); await idle();
    assert.strictEqual(p.pro(), false, `mmt-license = ${v} does not unlock Pro on focus`);
    assert.strictEqual(p.asked.length, 0);
  }
  for (const v of [undefined, "null", "{bad json"]) {
    const p = page(v, answers({ ok: true }));
    p.recheck(); await idle();
    assert.strictEqual(p.pro(), false); assert.strictEqual(p.asked.length, 0);
  }

  // A real record waits for the server, on load and when it appears from another tab.
  {
    let release; const rec = record(KEY, "lki_1");
    const p = page(rec, () => new Promise(r => { release = r; }));
    await idle();
    assert.strictEqual(p.pro(), false, "a stored key doesn't unlock Pro before the server has answered");
    assert.strictEqual(p.data.get("mmt-license"), rec);
    assert.deepStrictEqual(p.asked, [{ action: "validate", license_key: KEY, instance_id: "lki_1" }]);
    p.recheck(); p.recheck(); await idle();
    assert.strictEqual(p.asked.length, 1, "load, focus and visibility share one check");
    release({ ok: true }); await idle();
    assert.strictEqual(p.pro(), true);
    assert.deepStrictEqual([p.steps, p.said], [[], []]);
    p.clock.t += 3600e3; p.recheck(); await idle();
    assert.strictEqual(p.asked.length, 1, "a confirmed key isn't asked about again on focus");

    const q = page(undefined, () => new Promise(r => { release = r; }));
    q.data.set("mmt-license", rec); q.recheck(); await idle();
    assert.strictEqual(q.pro(), false, "unlocked in another tab: this one waits for the server too");
    release({ ok: true }); await idle();
    assert.strictEqual(q.pro(), true);
  }

  // This browser's activation isn't confirmed, but the key itself is fine: unlocked, and counted.
  for (const [first, tag] of [[no(), "false"], [no("not_found"), "404"]]) {
    const p = page(record(KEY, "lki_1"), answers(first, { ok: true })); await idle();
    assert.strictEqual(p.pro(), true);
    assert.strictEqual(p.actions(), "validate+id validate");
    assert.deepStrictEqual(p.steps, ["lic:inst-" + tag]);
    assert.ok(p.data.has("mmt-license"));
  }

  // Definite refusals: locked, removed, said and counted.
  for (const [error, tag, n] of [[undefined, "false", 2], ["not_found", "404", 2], ["inactive", "inactive", 1], ["wrong_product", "wrongproduct", 1]]) {
    const p = page(record(KEY, "lki_1"), answers(no(error))); await idle();
    assert.strictEqual(p.pro(), false, String(error));
    assert.ok(!p.data.has("mmt-license"), String(error));
    assert.strictEqual(p.asked.length, n, String(error));
    assert.deepStrictEqual(p.steps, ["lic:locked-" + tag]);
    assert.ok(p.said.length === 1 && p.said[0].includes("no longer active"));
  }

  // The check couldn't be done: only a record with a saved activation unlocks from the cache. Nothing is removed.
  for (const bad of [no("unreachable"), no("failed"), no("rate_limited"), OFFLINE]) {
    const label = bad.error || bad.message;
    const p = page(record(KEY, "lki_1"), answers(bad)); await idle();
    assert.strictEqual(p.pro(), true, "saved activation, " + label);
    assert.ok(p.data.has("mmt-license"));
    for (const id of [undefined, "", "  ", 5, null]) {
      const q = page(JSON.stringify({ key: KEY, id }), answers(bad)); await idle();
      assert.strictEqual(q.pro(), false, `no usable activation id (${JSON.stringify(id)}), ` + label);
      assert.ok(q.data.has("mmt-license"), "kept, to be checked again later");
    }
  }
  // Any other answer isn't a failed check, so the cache doesn't count.
  for (const odd of [no("bad_request"), no("forbidden"), {}]) {
    const p = page(record(KEY, "lki_1"), answers(odd)); await idle();
    assert.strictEqual(p.pro(), false, JSON.stringify(odd)); assert.ok(p.data.has("mmt-license"));
  }
  // After a failed check the same record isn't asked about again for 30 seconds; then it is, and a refusal locks.
  {
    const p = page(record(KEY, "lki_1"), answers(OFFLINE, no("inactive"))); await idle();
    p.clock.t += 29e3; p.recheck(); await idle();
    assert.strictEqual(p.asked.length, 1); assert.strictEqual(p.pro(), true);
    p.clock.t += 2e3; p.recheck(); await idle();
    assert.strictEqual(p.asked.length, 2); assert.strictEqual(p.pro(), false);
  }

  // "unknown_key": activated once more, quietly.
  {
    const p = page(record(KEY, "lki_1"), answers(no("unknown_key"), { ok: true, id: "lki_new" })); await idle();
    assert.strictEqual(p.pro(), true);
    assert.strictEqual(p.actions(), "validate+id activate");
    assert.strictEqual(p.asked[1].license_key, KEY);
    assert.deepStrictEqual([p.lic().key, p.lic().id], [KEY, "lki_new"], "the new activation is stored");
    assert.deepStrictEqual([p.steps, p.said], [["lic:healed"], []], "not counted as a payment");
    p.clock.t += 60e3; p.recheck(); await idle();
    assert.strictEqual(p.asked.length, 2);
  }
  // Also when only the key-only question gets that answer, and for a record without an activation id.
  {
    const p = page(record(KEY, "lki_1"), answers(no("not_found"), no("unknown_key"), { ok: true, id: "lki_new" })); await idle();
    assert.strictEqual(p.actions(), "validate+id validate activate"); assert.strictEqual(p.pro(), true);
    const q = page(record(KEY), answers(no("unknown_key"), { ok: true, id: "lki_new" })); await idle();
    assert.strictEqual(q.actions(), "validate activate"); assert.strictEqual(q.pro(), true); assert.strictEqual(q.lic().id, "lki_new");
  }
  for (const [error, tag] of [["wrong_product", "wrongproduct"], ["inactive", "inactive"], ["not_found", "404"]]) {
    const p = page(record(KEY, "lki_1"), answers(no("unknown_key"), no(error))); await idle();
    assert.strictEqual(p.pro(), false, error); assert.ok(!p.data.has("mmt-license"), error);
    assert.deepStrictEqual(p.steps, ["lic:locked-" + tag]); assert.strictEqual(p.said.length, 1);
  }
  for (const error of ["limit", "unreachable", "failed", "rate_limited"]) {
    const p = page(record(KEY, "lki_1"), answers(no("unknown_key"), no(error), no("unknown_key"))); await idle();
    assert.strictEqual(p.pro(), true, error); assert.strictEqual(p.lic().id, "lki_1");
    assert.deepStrictEqual(p.steps, ["lic:unknown-kept"]);
    // Once per page: a later check never activates a second time, and the unlock stays.
    p.clock.t += 31e3; p.recheck(); await idle();
    assert.strictEqual(p.actions(), "validate+id activate validate+id"); assert.strictEqual(p.pro(), true);
    const q = page(record(KEY), answers(no("unknown_key"), no(error))); await idle();
    assert.strictEqual(q.pro(), false, "no saved activation, " + error); assert.ok(q.data.has("mmt-license")); assert.deepStrictEqual(q.steps, []);
  }
  {
    const p = page(record(KEY, "lki_1"), answers(no("unknown_key"), OFFLINE)); await idle();
    assert.strictEqual(p.pro(), true, "connection lost while activating again");
  }

  // An answer about a key that is no longer the stored one is ignored, whatever it says.
  for (const late of [no("inactive"), no(), no("unknown_key"), { ok: true }, no("failed"), OFFLINE]) {
    const label = late.message || JSON.stringify(late);
    let settle;
    const p = page(record(KEY, "lki_1"), () => new Promise((ok, fail) => { settle = () => late instanceof Error ? fail(late) : ok(late); })); await idle();
    p.data.set("mmt-license", record(KEY2, "lki_2"));
    settle(); await idle();
    assert.strictEqual(p.pro(), false, label); assert.strictEqual(p.lic().key, KEY2, label);
    assert.strictEqual(p.asked.length, 1, label); assert.deepStrictEqual([p.steps, p.said], [[], []], label);
    p.recheck(); await idle();   // the new key gets its own check straight away
    assert.strictEqual(p.asked.length, 2); assert.strictEqual(p.asked[1].license_key, KEY2);
    p.data.delete("mmt-license"); settle(); await idle();
    assert.strictEqual(p.pro(), false, "record removed meanwhile: " + label); assert.ok(!p.data.has("mmt-license"));
  }

  // ── Pasting a key, and coming back from checkout ──
  const box = id => ({ id, textContent: "", className: "" });
  for (const [id, how] of [["keyMsg", "manual"], ["paidText", "checkout"]]) {
    const p = page(undefined, answers({ ok: true, id: "lki_9" })), w = box(id);
    assert.strictEqual(await p.activate(" " + KEY + " ", w), true);
    assert.strictEqual(p.pro(), true); assert.strictEqual(w.className, "ok");
    assert.deepStrictEqual([p.lic().key, p.lic().id], [KEY, "lki_9"]);
    assert.deepStrictEqual(p.steps, ["paid:" + how]);
    p.recheck(); await idle();
    assert.strictEqual(p.actions(), "activate", "the key was just confirmed: no second check");
    assert.strictEqual(await p.activate(KEY, w), true);
    assert.strictEqual(p.asked.length, 1, "already unlocked with this key: nothing is sent");
  }
  // The same key is already activated in this browser: that activation is confirmed, not a new one made.
  {
    const p = page(undefined, answers({ ok: true })), w = box("keyMsg");
    p.data.set("mmt-license", record(KEY, "lki_1"));
    assert.strictEqual(await p.activate(KEY, w), true);
    assert.strictEqual(p.actions(), "validate+id"); assert.deepStrictEqual(p.steps, []); assert.strictEqual(p.lic().id, "lki_1");
  }
  for (const first of [no("unknown_key"), no("not_found"), no()]) {
    const p = page(undefined, answers(first, { ok: true, id: "lki_new" })), w = box("keyMsg");
    p.data.set("mmt-license", record(KEY, "lki_1"));
    assert.strictEqual(await p.activate(KEY, w), true, JSON.stringify(first));
    assert.strictEqual(p.actions(), "validate+id activate"); assert.strictEqual(p.lic().id, "lki_new"); assert.strictEqual(p.pro(), true);
    assert.deepStrictEqual(p.steps, [], "not a new payment");
  }
  for (const [error, text] of [["failed", "try again in a minute"], ["inactive", "isn't active"], ["wrong_product", "different product"]]) {
    const p = page(undefined, answers(no(error))), w = box("keyMsg");
    p.data.set("mmt-license", record(KEY, "lki_1"));
    assert.strictEqual(await p.activate(KEY, w), false);
    assert.strictEqual(p.actions(), "validate+id", "no activation is used up: " + error);
    assert.strictEqual(p.pro(), false); assert.strictEqual(w.className, "err"); assert.ok(w.textContent.includes(text), error);
  }
  // Pasted while the check from page load is still running: waits for it instead of asking twice.
  {
    let release;
    const p = page(record(KEY, "lki_1"), () => new Promise(r => { release = r; })), w = box("keyMsg");
    await idle();
    const done = p.activate(KEY, w); await idle();
    assert.strictEqual(p.asked.length, 1);
    release({ ok: true });
    assert.strictEqual(await done, true); assert.strictEqual(p.asked.length, 1); assert.strictEqual(p.pro(), true);
  }
  // Refused or offline: nothing stored, Pro stays locked.
  for (const bad of [no("wrong_product"), no("limit"), no("not_found"), OFFLINE]) {
    const p = page(undefined, answers(bad)), w = box("keyMsg");
    assert.strictEqual(await p.activate(KEY, w), false);
    assert.strictEqual(p.pro(), false); assert.ok(!p.data.has("mmt-license")); assert.strictEqual(w.className, "err");
  }

  // A copy built without a product has no shop: everything is open and nothing is checked.
  {
    const n = page(record(KEY, "lki_1"), undefined, "__PRODUCT_ID__");
    n.recheck(); await idle();
    assert.strictEqual(n.pro(), true); assert.strictEqual(n.asked.length, 0);
  }

  // ── Privacy page: every storage item by name ─────────────────────────────────
  // Names come from the code itself, so a new one that isn't disclosed fails here.
  const names = new Set([...(found + app).matchAll(/["'`](found-[a-z]+:?|mmt-[a-z]+)/g)].map(m => m[1]));
  for (const k of ["found-asked", "found-src", "found-landed", "found-s:", "mmt-license", "mmt-pkce"]) assert.ok(names.has(k), "still used in the code: " + k);
  const at = privacy.indexOf('<h2 id="browser-storage">What is stored in your browser</h2>');
  assert.ok(at > 0, "the privacy page has the storage section");
  const section = privacy.slice(at, privacy.indexOf("<h2>", at + 4));
  for (const k of names) assert.ok(section.includes("<code>" + k), "privacy page lists " + k);
  const local = section.slice(section.indexOf("<b>Local storage</b>"), section.indexOf("<b>Session storage</b>"));
  assert.deepStrictEqual([...local.matchAll(/<th scope="row"><code>([^<]+)/g)].map(m => m[1]), ["mmt-license", "found-asked"], "these two outlive the tab");
  assert.ok(privacy.includes("Last updated: December 15, 2026</p>"));
  // What the checking service records about a key.
  assert.ok(privacy.includes("The checking service does not store your license key — only its one-way cryptographic hash and activation ID paired with the product ID (so keys for other tools cannot be mixed up) — and never receives your tasks."));
  assert.ok(!privacy.includes("doesn't keep the key"), "the old sentence is gone");

  console.log("site tests passed");
})().catch(e => { console.error(e); process.exit(1); });
