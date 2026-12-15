// node test/site.test.js
// Checks the built pages in public/ (run build.py first): the live ids are filled in, a junk "mmt-license" value
// never unlocks Pro, and the privacy page lists every browser-storage item the site writes.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const read = f => fs.readFileSync(path.join(__dirname, "..", "public", f), "utf8");
const home = read("index.html"), privacy = read("privacy/index.html"), found = read("found.js");

// ── The app script ───────────────────────────────────────────────────────────
const app = [...home.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('const LKEY = "mmt-license"'));
assert.ok(app, "app script found in public/index.html");
new vm.Script(app, { filename: "public/index.html" });   // syntax, including a name declared twice

for (const line of ['const SITE = "https://movemytodo.com/";', 'const MS_CLIENT_ID = "b7c50b09-e3e0-4334-a78c-bbafc89a3beb";',
  'const GOOGLE_CLIENT_ID = "26189746666-r713cmmndeb2o79sm3ia2s89e1tivmm5.apps.googleusercontent.com";', 'const PRODUCT_ID = "pdt_0NskgwvLberpsSzV9p3sj";'])
  assert.ok(app.includes(line), "live value in public/index.html: " + line);

// ── License: what is in localStorage vs whether Pro is unlocked ──────────────
// Runs the page's own code, cut out by its first and last line, against a fake localStorage.
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a >= 0 && b > a, "in the app script: " + from); return app.slice(a, b); };
const LICENSE = cut('const LKEY = "mmt-license"', "// Checkout opens in a new tab");
const RECHECK = cut("function recheck()", "window.addEventListener(\"storage\"");
const START = cut("const validate = instance", "const qs = new URLSearchParams");
function page(stored, product) {
  const data = new Map(stored === undefined ? [] : [["mmt-license", stored]]), asked = [];
  const ctx = vm.createContext({
    PRODUCT_ID: product || "pdt_test", data, window: {}, document: { readyState: "complete" }, step() {}, status() {}, refreshFree() {},
    localStorage: { getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => data.set(k, String(v)), removeItem: k => data.delete(k) },
    // Never answers: only whether the server is asked, and about which key, matters here.
    fetch: (url, init) => { asked.push({ url, body: JSON.parse(init.body) }); return new Promise(() => {}); },
  });
  vm.runInContext("function setPro(v) { PRO = v; }\n" + LICENSE + RECHECK + START, ctx);
  return { data, asked, pro: () => vm.runInContext("PRO", ctx), recheck: () => vm.runInContext("recheck()", ctx) };
}
const JUNK = ["{}", "[]", "true", "1", '"x"', '{"key":""}', '{"key":"  "}', '{"key":1}', '{"key":null}', '{"key":{}}', '{"id":"lki_1"}', '[{"key":"K"}]'];
for (const v of JUNK) {
  const p = page(v);
  assert.strictEqual(p.pro(), false, `mmt-license = ${v} does not unlock Pro`);
  assert.ok(!p.data.has("mmt-license"), `mmt-license = ${v} is removed on startup`);
  assert.strictEqual(p.asked.length, 0);
  // Written while the page is open: coming back to the tab must not unlock Pro either.
  p.data.set("mmt-license", v); p.recheck();
  assert.strictEqual(p.pro(), false, `mmt-license = ${v} does not unlock Pro on focus`);
}
for (const v of [undefined, "null", "{bad json"]) {
  const p = page(v);
  assert.strictEqual(p.pro(), false); p.recheck(); assert.strictEqual(p.pro(), false); assert.strictEqual(p.asked.length, 0);
}
{
  // A real record keeps Pro (also offline), stays stored, and is always checked with the server.
  const rec = JSON.stringify({ key: "KEY-1", id: "lki_1", at: 1 }), p = page(rec);
  assert.strictEqual(p.pro(), true);
  assert.strictEqual(p.data.get("mmt-license"), rec);
  assert.deepStrictEqual(p.asked, [{ url: "/api/license", body: { action: "validate", license_key: "KEY-1", instance_id: "lki_1" } }]);
  // Unlocked in another tab: this one follows.
  const q = page(); q.data.set("mmt-license", rec); q.recheck();
  assert.strictEqual(q.pro(), true);
  // A copy built without a product has no shop: everything is open and nothing is checked.
  const n = page(rec, "__PRODUCT_ID__");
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

console.log("site tests passed");
