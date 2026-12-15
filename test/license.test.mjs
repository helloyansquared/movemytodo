// node test/license.test.mjs
// Tests functions/api/license.js with Dodo Payments and the D1 database faked. The file on disk is checked to
// hold the live product id and a switched-off reviewer key.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FILE = new URL("../functions/api/license.js", import.meta.url);
const src = readFileSync(FILE, "utf8");
const PRODUCT = "pdt_0NskgwvLberpsSzV9p3sj", FOREIGN = "pdt_somethingElse";
assert.ok(src.includes('const REVIEW_KEY_SHA256 = "";'), "reviewer key is switched off on disk after Google approval");
assert.ok(src.includes(`const PRODUCT_ID = "${PRODUCT}";`), "product id unchanged on disk");

const TEST_KEY = "MMT-REVIEW-test-only";
// Each different source text is its own module, with its own in-memory state (rate limit, "tables created").
const load = code => import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
const fn = await load(src);
const sha = k => createHash("sha256").update(k).digest("hex");

// Fake D1 with the two shared tables. `fail` (a RegExp) makes every statement whose SQL matches it throw.
function makeDB() {
  const t = { lic_inst: new Map(), lic_key: new Map() }, db = { t, bound: [], sql: [], fail: null };
  db.prepare = sql => {
    let args = [];
    const run = async () => {
      db.sql.push(sql);
      if (db.fail && db.fail.test(sql)) throw new Error("D1_ERROR: test");
      if (/^CREATE TABLE IF NOT EXISTS (lic_inst|lic_key) /.test(sql)) return {};
      const ins = sql.match(/^INSERT OR REPLACE INTO (lic_inst|lic_key) /);
      if (ins) { t[ins[1]].set(args[0], args[1]); return {}; }
      const sel = sql.match(/^SELECT product FROM (lic_inst|lic_key) WHERE (inst|k) = \?1$/);
      assert.ok(sel, "unexpected SQL: " + sql);
      return t[sel[1]].has(args[0]) ? { product: t[sel[1]].get(args[0]) } : null;
    };
    const st = { bind: (...a) => { args = a; db.bound.push(...a); return st; }, run, first: run };
    return st;
  };
  return db;
}
const db = makeDB();

// Everything the function logs is kept, to check that no key is ever in it.
const logged = [], realLog = console.log;
console.log = (...a) => { logged.push(a.join(" ")); };

// Fake Dodo: records every call; `answer(url, body)` returns [status, json].
let calls = [], answer = () => [500, {}];
const fakeDodo = async (url, init) => {
  const body = init && init.body ? JSON.parse(init.body) : null;
  calls.push({ url: String(url), method: init && init.method, body, signal: init && init.signal });
  const [status, j] = answer(String(url), body);
  return new Response(JSON.stringify(j), { status, headers: { "content-type": "application/json" } });
};
globalThis.fetch = fakeDodo;
const activates = (id, product) => url => url.endsWith("/activate") ? [200, { id, product: { product_id: product } }] : [200, {}];
const VALID = () => [200, { valid: true }];

const keysUsed = new Set();
// env: the fake database unless a test passes its own ({} and undefined mean "no database bound").
async function call(payload, { headers = {}, raw, env = { DB: db }, mod = fn, url = "https://movemytodo.com/api/license" } = {}) {
  if (payload && typeof payload.license_key === "string" && payload.license_key.length >= 5) keysUsed.add(payload.license_key);   // not the one-letter dummy
  const request = new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: raw !== undefined ? raw : JSON.stringify(payload) });
  const r = await mod.onRequestPost({ request, env });
  return { status: r.status, body: await r.json() };
}
const post = (payload, raw) => call(payload, { raw });
const postH = (payload, headers, raw) => call(payload, { headers, raw });

// Not an object: 400, never a 500, and Dodo isn't asked.
for (const raw of ["null", '"str"', "[]", "123", "true", "{bad json"]) {
  calls = [];
  const r = await post(null, raw);
  assert.strictEqual(r.status, 400, raw);
  assert.deepStrictEqual(r.body, { ok: false, error: "bad_request" }, raw);
  assert.strictEqual(calls.length, 0);
}
for (const p of [{}, { action: "delete", license_key: "k" }, { action: "activate" }, { action: "activate", license_key: "x".repeat(201) }]) {
  assert.strictEqual((await post(p)).status, 400);
}

// Reviewer key is disabled: MMT-REVIEW-* keys now go to Dodo like any other key (and fail with 404).
calls = []; answer = () => [404, {}];
{
  const r = await post({ action: "activate", license_key: TEST_KEY });
  assert.strictEqual(r.status, 404);
  assert.strictEqual(calls.length, 1, "disabled reviewer key is not bypassed");
}
// Even if someone passes the former reviewer key string format to validate, it must reach Dodo.
calls = []; answer = () => [404, {}];
{
  const r = await post({ action: "validate", license_key: TEST_KEY, instance_id: "review" });
  assert.strictEqual(r.status, 404);
  assert.strictEqual(calls.length, 1);
}
assert.strictEqual(db.t.lic_key.size + db.t.lic_inst.size, 0, "a key Dodo doesn't know is not recorded");

// Our product: activate (which records it) and validate.
calls = []; answer = (url) => url.endsWith("/activate") ? [200, { id: "lki_1", product: { product_id: PRODUCT }, customer: { email: "secret@example.com" } }] : [500, {}];
{
  const r = await post({ action: "activate", license_key: "KEY-1", name: "web 2026-12-10" });
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.body, { ok: true, id: "lki_1" }, "customer details are not passed on");
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].url, "https://live.dodopayments.com/licenses/activate");
  assert.deepStrictEqual(calls[0].body, { license_key: "KEY-1", name: "web 2026-12-10" });
  assert.deepStrictEqual([...db.t.lic_inst], [["lki_1", PRODUCT]], "the activation is recorded with its product");
  assert.deepStrictEqual([...db.t.lic_key], [[sha("KEY-1"), PRODUCT]], "the key is recorded as its plain SHA-256 hex, shared with the other sites");
}
calls = []; answer = VALID;
{
  const r = await post({ action: "validate", license_key: "KEY-1", instance_id: "lki_1" });
  assert.deepStrictEqual(r, { status: 200, body: { ok: true } });
  assert.deepStrictEqual(calls[0].body, { license_key: "KEY-1", license_key_instance_id: "lki_1" });
}
answer = () => [200, { valid: false }];
assert.deepStrictEqual((await post({ action: "validate", license_key: "KEY-1" })).body, { ok: false });
answer = () => [404, {}];
assert.deepStrictEqual((await post({ action: "validate", license_key: "KEY-1" })).body, { ok: false, error: "not_found" });
for (const [st, err] of [[404, "not_found"], [403, "inactive"], [422, "limit"], [500, "failed"]]) {
  answer = () => [st, {}];
  assert.strictEqual((await post({ action: "activate", license_key: "KEY-1" })).body.error, err);
}

// A key for another product: the activation Dodo just made is handed back, then 403 wrong_product.
calls = []; answer = activates("lki_other", FOREIGN);
{
  const r = await post({ action: "activate", license_key: "OTHER-KEY" });
  assert.strictEqual(r.status, 403);
  assert.deepStrictEqual(r.body, { ok: false, error: "wrong_product" });
  assert.strictEqual(calls.length, 2);
  assert.strictEqual(calls[1].url, "https://live.dodopayments.com/licenses/deactivate");
  assert.strictEqual(calls[1].method, "POST");
  assert.deepStrictEqual(calls[1].body, { license_key: "OTHER-KEY", license_key_instance_id: "lki_other" });
  assert.strictEqual(db.t.lic_key.get(sha("OTHER-KEY")), FOREIGN, "recorded for the product Dodo named");
  assert.ok(!db.t.lic_inst.has("lki_other"), "the activation handed back is not recorded");
}
// The same key again: refused from the record, so Dodo isn't asked and no activation is used.
calls = [];
assert.deepStrictEqual(await post({ action: "activate", license_key: "OTHER-KEY" }), { status: 403, body: { ok: false, error: "wrong_product" } });
assert.strictEqual(calls.length, 0);
// Deactivation failing (network) doesn't change the answer.
{
  let n = 0;
  globalThis.fetch = async (url, init) => { if (++n === 2) throw new TypeError("network"); return fakeDodo(url, init); };
  const r = await post({ action: "activate", license_key: "OTHER-KEY-2" });
  assert.deepStrictEqual([r.status, r.body], [403, { ok: false, error: "wrong_product" }]);
  assert.strictEqual(n, 2);
  assert.strictEqual(db.t.lic_key.get(sha("OTHER-KEY-2")), FOREIGN, "still recorded");
  globalThis.fetch = fakeDodo;
}
// No instance id in Dodo's answer: nothing to deactivate.
calls = []; answer = () => [200, { product: { product_id: FOREIGN } }];
assert.strictEqual((await post({ action: "activate", license_key: "OTHER-KEY-3" })).status, 403);
assert.strictEqual(calls.length, 1);
// A product that isn't a proper product id is refused, but not written down.
for (const product of [undefined, null, 5, "", "prod_x", "pdt_", "pdt_a b", "pdt_x');--"]) {
  const before = db.t.lic_key.size;
  answer = activates("lki_odd", product);
  assert.deepStrictEqual(await post({ action: "activate", license_key: "ODD-KEY" }), { status: 403, body: { ok: false, error: "wrong_product" } }, String(product));
  assert.strictEqual(db.t.lic_key.size, before, "not recorded: " + product);
}
// Our product, but no activation id: not a usable activation, and nothing is recorded.
answer = () => [200, { product: { product_id: PRODUCT } }];
assert.deepStrictEqual(await post({ action: "activate", license_key: "NO-ID-KEY" }), { status: 502, body: { ok: false, error: "failed" } });
assert.ok(!db.t.lic_key.has(sha("NO-ID-KEY")));

// ── Validate: Dodo's "valid" alone is not enough (2026-12-15) ──
const validate = (license_key, instance_id, opts) => call({ action: "validate", license_key, ...(instance_id === undefined ? {} : { instance_id }) }, opts);
const OK = { status: 200, body: { ok: true } };
const WRONG = { status: 403, body: { ok: false, error: "wrong_product" } };
const UNKNOWN = { status: 403, body: { ok: false, error: "unknown_key" } };
const FAILED = { status: 502, body: { ok: false, error: "failed" } };
answer = VALID;
assert.deepStrictEqual(await validate("KEY-1"), OK, "key only: recorded for our product");
assert.deepStrictEqual(await validate("KEY-1", ""), OK);
assert.deepStrictEqual(await validate("KEY-1", "lki_never_recorded"), OK, "unrecorded activation, recorded key");
assert.deepStrictEqual(await validate("OTHER-KEY"), WRONG, "a valid key of a cheaper product doesn't unlock Pro");
assert.deepStrictEqual(await validate("OTHER-KEY", "lki_never_recorded"), WRONG);
assert.deepStrictEqual(await validate("NEW-KEY"), UNKNOWN, "valid at Dodo, but no record of its product");
assert.deepStrictEqual(await validate("NEW-KEY", "lki_never_recorded"), UNKNOWN);
// The activation's own record decides first (another site may have recorded it without the key).
db.t.lic_inst.set("lki_foreign", FOREIGN); db.t.lic_inst.set("lki_ours", PRODUCT);
assert.deepStrictEqual(await validate("NEW-KEY", "lki_foreign"), WRONG);
assert.deepStrictEqual(await validate("KEY-1", "lki_foreign"), WRONG);
assert.deepStrictEqual(await validate("NEW-KEY", "lki_ours"), OK);
// Only a real `true` counts, and an activation id that isn't text is left out.
for (const valid of ["true", 1, null, undefined]) {
  answer = () => [200, { valid }];
  assert.deepStrictEqual(await validate("KEY-1", "lki_1"), { status: 200, body: { ok: false } }, "valid: " + valid);
}
calls = []; answer = VALID;
await validate("KEY-1", 123);
assert.deepStrictEqual(calls[0].body, { license_key: "KEY-1" });

// No database bound: the product can't be checked, so never "ok". Dodo's own refusals still come through.
for (const env of [{}, null]) {
  answer = VALID;
  assert.deepStrictEqual(await validate("KEY-1", "lki_1", { env }), FAILED);
  answer = () => [404, {}];
  assert.strictEqual((await validate("KEY-1", "lki_1", { env })).body.error, "not_found");
  answer = () => [200, { valid: false }];
  assert.deepStrictEqual((await validate("KEY-1", "lki_1", { env })).body, { ok: false });
}
// A database error is "failed", never "unknown_key" and never "ok", even when the other lookup has an answer.
answer = VALID;
for (const fail of [/FROM lic_inst/, /FROM lic_key/, /SELECT/]) {
  db.fail = fail;
  assert.deepStrictEqual(await validate("KEY-1", "lki_1"), FAILED, String(fail));
  assert.deepStrictEqual(await validate("NEW-KEY", "lki_1"), FAILED, String(fail));
}
db.fail = /CREATE TABLE/;   // a fresh isolate that can't make sure the tables exist
assert.deepStrictEqual(await validate("KEY-1", "lki_1", { mod: await load(src + "\n// fresh isolate") }), FAILED);
// Activation names the product itself, so it works through a database error; the record is made on a later try.
db.fail = /./; answer = activates("lki_dberr", PRODUCT);
assert.deepStrictEqual(await post({ action: "activate", license_key: "DBERR-KEY" }), { status: 200, body: { ok: true, id: "lki_dberr" } });
db.fail = null; answer = VALID;
assert.deepStrictEqual(await validate("DBERR-KEY", "lki_dberr"), UNKNOWN);
answer = activates("lki_dberr2", PRODUCT);   // what the page does on "unknown_key"
assert.deepStrictEqual((await post({ action: "activate", license_key: "DBERR-KEY" })).body, { ok: true, id: "lki_dberr2" });
answer = VALID;
assert.deepStrictEqual(await validate("DBERR-KEY", "lki_dberr2"), OK);

// Dodo unreachable.
globalThis.fetch = async () => { throw new TypeError("offline"); };
assert.deepStrictEqual((await post({ action: "activate", license_key: "KEY-1" })).body, { ok: false, error: "unreachable" });
assert.strictEqual((await fn.onRequest()).status, 405);
globalThis.fetch = fakeDodo;

// ── Hardening (2026-12-13) ──
// Same-origin Origin and Sec-Fetch-Site headers pass through to Dodo.
calls = []; answer = (url) => url.endsWith("/activate") ? [200, { id: "lki_ok", product: { product_id: PRODUCT } }] : [200, { valid: true }];
{
  const h = { origin: "https://movemytodo.com", "sec-fetch-site": "same-origin" };
  assert.deepStrictEqual((await postH({ action: "activate", license_key: "KEY-SAME", name: "web" }, h)).body, { ok: true, id: "lki_ok" });
  assert.deepStrictEqual((await postH({ action: "validate", license_key: "KEY-SAME", instance_id: "lki_ok" }, h)).body, { ok: true });
  assert.strictEqual(calls.length, 2);
}
// A preview deploy calling itself is same-origin too (no hard-coded host).
{
  calls = []; answer = VALID;
  const host = "https://abc123.movemytodo.pages.dev";
  assert.deepStrictEqual(await validate("KEY-1", "lki_1", { url: host + "/api/license", headers: { origin: host } }), OK);
}

// Foreign Origin and cross-site fetch metadata: 403, Dodo never asked.
for (const h of [{ origin: "https://evil.example" }, { origin: "https://movemytodo.com.evil.example" }, { origin: "null" }, { "sec-fetch-site": "cross-site" }]) {
  calls = [];
  const r = await postH({ action: "activate", license_key: "KEY-1" }, h);
  assert.deepStrictEqual([r.status, r.body], [403, { ok: false, error: "forbidden" }], JSON.stringify(h));
  assert.strictEqual(calls.length, 0);
}

// Body over 2,000 bytes: 413 (measured on the body itself, and from content-length when sent).
calls = [];
{
  const big = JSON.stringify({ action: "activate", license_key: "KEY-1", name: "x".repeat(2100) });
  assert.deepStrictEqual(await postH(null, {}, big), { status: 413, body: { ok: false, error: "too_large" } });
  const multi = JSON.stringify({ action: "activate", license_key: "KEY-1", name: "é".repeat(1000) });   // 1,000 chars, 2,000+ bytes
  assert.strictEqual((await postH(null, {}, multi)).status, 413);
  // Node's Request may drop a hand-set content-length; only test the header path where it survives.
  if (new Request("https://x/", { method: "POST", headers: { "content-length": "5000" }, body: "{}" }).headers.get("content-length") === "5000")
    assert.strictEqual((await postH({ action: "activate", license_key: "KEY-1" }, { "content-length": "5000" })).status, 413);
  assert.strictEqual(calls.length, 0);
}

// Dodo fetches carry a timeout signal; a timeout is reported as 502 unreachable.
calls = []; answer = VALID;
await postH({ action: "validate", license_key: "KEY-1" }, {});
assert.ok(calls[0].signal instanceof AbortSignal, "Dodo fetch has an abort signal");
{
  let seen = null;
  globalThis.fetch = async (url, init) => { seen = init && init.signal; throw new DOMException("The operation timed out.", "TimeoutError"); };
  assert.deepStrictEqual(await postH({ action: "activate", license_key: "KEY-1" }, {}), { status: 502, body: { ok: false, error: "unreachable" } });
  assert.ok(seen instanceof AbortSignal, "timed-out fetch had a signal");
}
// Node unrefs AbortSignal.timeout's timer: keep the process alive while the next block waits on it.
const keepAlive = setTimeout(() => {}, 5000);
try { // The signal really fires: same code with the timeout cut to 30 ms, against a Dodo that never answers.
  assert.ok(src.includes("const DODO_TIMEOUT_MS = 8000;"));
  const fast = await load(src.replace("const DODO_TIMEOUT_MS = 8000;", "const DODO_TIMEOUT_MS = 30;"));
  globalThis.fetch = (url, init) => new Promise((_, rej) => init.signal.addEventListener("abort", () => rej(init.signal.reason)));
  const t0 = Date.now();
  assert.deepStrictEqual(await validate("KEY-1", undefined, { mod: fast }), { status: 502, body: { ok: false, error: "unreachable" } });
  assert.ok(Date.now() - t0 < 2000);
} finally { clearTimeout(keepAlive); }
globalThis.fetch = fakeDodo;

// Rate limit: 20 requests per IP per 10 seconds, then 429; another IP is unaffected.
calls = []; answer = VALID;
for (let i = 0; i < 20; i++) assert.strictEqual((await postH({ action: "validate", license_key: "KEY-1" }, { "cf-connecting-ip": "203.0.113.9" })).status, 200, "request " + (i + 1));
assert.deepStrictEqual(await postH({ action: "validate", license_key: "KEY-1" }, { "cf-connecting-ip": "203.0.113.9" }), { status: 429, body: { ok: false, error: "rate_limited" } });
assert.strictEqual(calls.length, 20, "the 21st request never reaches Dodo");
assert.strictEqual((await postH({ action: "validate", license_key: "KEY-1" }, { "cf-connecting-ip": "203.0.113.10" })).status, 200);

// Wrong-product key, through the hardened path: activation rolled back, then 403.
calls = []; answer = activates("lki_x", FOREIGN);
{
  const r = await postH({ action: "activate", license_key: "OTHER-KEY-4" }, { origin: "https://movemytodo.com", "sec-fetch-site": "same-origin" });
  assert.deepStrictEqual([r.status, r.body], [403, { ok: false, error: "wrong_product" }]);
  assert.strictEqual(calls.length, 2);
  assert.strictEqual(calls[1].url, "https://live.dodopayments.com/licenses/deactivate");
  assert.deepStrictEqual(calls[1].body, { license_key: "OTHER-KEY-4", license_key_instance_id: "lki_x" });
  assert.ok(calls[1].signal instanceof AbortSignal, "the rollback has a timeout too");
}

// No product id configured: 503, Dodo never asked.
{
  const bare = await load(src.replace(`const PRODUCT_ID = "${PRODUCT}";`, 'const PRODUCT_ID = "__PRODUCT_ID__";'));
  calls = [];
  assert.deepStrictEqual(await call({ action: "activate", license_key: "KEY-1" }, { mod: bare }), { status: 503, body: { ok: false, error: "unconfigured" } });
  assert.strictEqual(calls.length, 0);
}

// What the privacy page promises: the database and the logs only ever get hashes, activation ids and product ids.
console.log = realLog;
assert.ok(db.bound.length > 20 && logged.length > 0, "the database and the log were used above");
for (const k of keysUsed) {
  assert.ok(!db.bound.includes(k), "license key never reaches the database: " + k);
  assert.ok(!logged.some(l => l.includes(k)), "license key never reaches the log: " + k);
}
assert.ok(!db.bound.some(v => /@|203\.0\.113/.test(String(v))), "no email or IP address in the database");

console.log("license tests passed");
