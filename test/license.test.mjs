// node test/license.test.mjs
// Tests functions/api/license.js with Dodo Payments faked. The real reviewer key isn't in this repository
// (only its SHA-256 is), so the function's source is loaded with that hash swapped, in memory only, for the
// hash of a test key. The file on disk is checked to still hold the real hash and product id.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FILE = new URL("../functions/api/license.js", import.meta.url);
const src = readFileSync(FILE, "utf8");
const REAL_HASH = "734846138a871f130061ba685392836771b391fb1a4eb4dd343c18e33271c933";
const PRODUCT = "pdt_0NskgwvLberpsSzV9p3sj";
assert.ok(src.includes(`const REVIEW_KEY_SHA256 = "${REAL_HASH}";`), "reviewer key hash unchanged on disk");
assert.ok(src.includes(`const PRODUCT_ID = "${PRODUCT}";`), "product id unchanged on disk");

const TEST_KEY = "MMT-REVIEW-test-only";
const testHash = createHash("sha256").update(TEST_KEY).digest("hex");
const patched = src.replace(REAL_HASH, testHash);
const fn = await import("data:text/javascript;base64," + Buffer.from(patched).toString("base64"));

// Fake Dodo: records every call; `answer(path, body)` returns [status, json].
let calls = [], answer = () => [500, {}];
globalThis.fetch = async (url, init) => {
  const body = init && init.body ? JSON.parse(init.body) : null;
  calls.push({ url: String(url), method: init && init.method, body });
  const [status, j] = answer(String(url), body);
  return new Response(JSON.stringify(j), { status, headers: { "content-type": "application/json" } });
};
const post = async (payload, raw) => {
  const req = new Request("https://movemytodo.com/api/license", { method: "POST", headers: { "content-type": "application/json" }, body: raw !== undefined ? raw : JSON.stringify(payload) });
  const r = await fn.onRequestPost({ request: req });
  return { status: r.status, body: await r.json() };
};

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

// Reviewer key: unlocks without asking Dodo.
calls = [];
assert.deepStrictEqual((await post({ action: "activate", license_key: TEST_KEY })).body, { ok: true, id: "review" });
assert.deepStrictEqual((await post({ action: "validate", license_key: TEST_KEY, instance_id: "review" })).body, { ok: true });
assert.strictEqual(calls.length, 0, "the reviewer key never reaches Dodo");
// The real hash is not matched by the test key (and a non-MMT-REVIEW key never is).
const realFn = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
{
  calls = []; answer = () => [404, {}];
  const r = await realFn.onRequestPost({ request: new Request("https://x/api/license", { method: "POST", body: JSON.stringify({ action: "activate", license_key: TEST_KEY }) }) });
  assert.strictEqual(r.status, 404);
}

// Our product: activate and validate.
calls = []; answer = (url) => url.endsWith("/activate") ? [200, { id: "lki_1", product: { product_id: PRODUCT }, customer: { email: "secret@example.com" } }] : [500, {}];
{
  const r = await post({ action: "activate", license_key: "KEY-1", name: "web 2026-12-10" });
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.body, { ok: true, id: "lki_1" }, "customer details are not passed on");
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].url, "https://live.dodopayments.com/licenses/activate");
  assert.deepStrictEqual(calls[0].body, { license_key: "KEY-1", name: "web 2026-12-10" });
}
calls = []; answer = () => [200, { valid: true }];
{
  const r = await post({ action: "validate", license_key: "KEY-1", instance_id: "lki_1" });
  assert.deepStrictEqual(r.body, { ok: true });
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
calls = []; answer = (url) => url.endsWith("/activate") ? [200, { id: "lki_other", product: { product_id: "pdt_somethingElse" } }] : [200, {}];
{
  const r = await post({ action: "activate", license_key: "OTHER-KEY" });
  assert.strictEqual(r.status, 403);
  assert.deepStrictEqual(r.body, { ok: false, error: "wrong_product" });
  assert.strictEqual(calls.length, 2);
  assert.strictEqual(calls[1].url, "https://live.dodopayments.com/licenses/deactivate");
  assert.strictEqual(calls[1].method, "POST");
  assert.deepStrictEqual(calls[1].body, { license_key: "OTHER-KEY", license_key_instance_id: "lki_other" });
}
// Deactivation failing (network) doesn't change the answer.
{
  let n = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { if (++n === 2) throw new TypeError("network"); return realFetch(url, init); };
  const r = await post({ action: "activate", license_key: "OTHER-KEY" });
  assert.deepStrictEqual([r.status, r.body], [403, { ok: false, error: "wrong_product" }]);
  globalThis.fetch = realFetch;
}
// No instance id in Dodo's answer: nothing to deactivate.
calls = []; answer = () => [200, { product: { product_id: "pdt_somethingElse" } }];
assert.strictEqual((await post({ action: "activate", license_key: "OTHER-KEY" })).status, 403);
assert.strictEqual(calls.length, 1);

// Dodo unreachable.
globalThis.fetch = async () => { throw new TypeError("offline"); };
assert.deepStrictEqual((await post({ action: "activate", license_key: "KEY-1" })).body, { ok: false, error: "unreachable" });
assert.strictEqual((await fn.onRequest()).status, 405);

// ── Hardening (2026-12-13) ──
const realFake = async (url, init) => {
  const body = init && init.body ? JSON.parse(init.body) : null;
  calls.push({ url: String(url), method: init && init.method, body, signal: init && init.signal });
  const [status, j] = answer(String(url), body);
  return new Response(JSON.stringify(j), { status, headers: { "content-type": "application/json" } });
};
globalThis.fetch = realFake;
const postH = async (payload, headers, raw) => {
  const req = new Request("https://movemytodo.com/api/license", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: raw !== undefined ? raw : JSON.stringify(payload) });
  const r = await fn.onRequestPost({ request: req });
  return { status: r.status, body: await r.json() };
};
assert.ok(!/\benv\b|\.prepare\(|console\./.test(src),"the licence check stays stateless: no D1, KV or logging of keys");

// Reviewer key still works, with our own Origin and same-origin fetch metadata.
calls = [];
{
  const h = { origin: "https://movemytodo.com", "sec-fetch-site": "same-origin" };
  assert.deepStrictEqual((await postH({ action: "activate", license_key: TEST_KEY }, h)).body, { ok: true, id: "review" });
  assert.deepStrictEqual((await postH({ action: "validate", license_key: TEST_KEY, instance_id: "review" }, h)).body, { ok: true });
  assert.strictEqual(calls.length, 0);
}
// A preview deploy calling itself is same-origin too (no hard-coded host).
{
  const req = new Request("https://abc123.movemytodo.pages.dev/api/license", { method: "POST", headers: { origin: "https://abc123.movemytodo.pages.dev" }, body: JSON.stringify({ action: "activate", license_key: TEST_KEY }) });
  assert.strictEqual((await fn.onRequestPost({ request: req })).status, 200);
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
calls = []; answer = () => [200, { valid: true }];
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
  const fast = await import("data:text/javascript;base64," + Buffer.from(patched.replace("const DODO_TIMEOUT_MS = 8000;", "const DODO_TIMEOUT_MS = 30;")).toString("base64"));
  assert.ok(patched.includes("const DODO_TIMEOUT_MS = 8000;"));
  globalThis.fetch = (url, init) => new Promise((_, rej) => init.signal.addEventListener("abort", () => rej(init.signal.reason)));
  const t0 = Date.now();
  const r = await fast.onRequestPost({ request: new Request("https://movemytodo.com/api/license", { method: "POST", body: JSON.stringify({ action: "validate", license_key: "KEY-1" }) }) });
  assert.deepStrictEqual([r.status, await r.json()], [502, { ok: false, error: "unreachable" }]);
  assert.ok(Date.now() - t0 < 2000);
} finally { clearTimeout(keepAlive); }
globalThis.fetch = realFake;

// Rate limit: 20 requests per IP per 10 seconds, then 429; another IP is unaffected.
calls = []; answer = () => [200, { valid: true }];
for (let i = 0; i < 20; i++) assert.strictEqual((await postH({ action: "validate", license_key: "KEY-1" }, { "cf-connecting-ip": "203.0.113.9" })).status, 200, "request " + (i + 1));
assert.deepStrictEqual(await postH({ action: "validate", license_key: "KEY-1" }, { "cf-connecting-ip": "203.0.113.9" }), { status: 429, body: { ok: false, error: "rate_limited" } });
assert.strictEqual(calls.length, 20, "the 21st request never reaches Dodo");
assert.strictEqual((await postH({ action: "validate", license_key: "KEY-1" }, { "cf-connecting-ip": "203.0.113.10" })).status, 200);

// Wrong-product key, through the hardened path: activation rolled back, then 403.
calls = []; answer = (url) => url.endsWith("/activate") ? [200, { id: "lki_x", product: { product_id: "pdt_somethingElse" } }] : [200, {}];
{
  const r = await postH({ action: "activate", license_key: "OTHER-KEY" }, { origin: "https://movemytodo.com", "sec-fetch-site": "same-origin" });
  assert.deepStrictEqual([r.status, r.body], [403, { ok: false, error: "wrong_product" }]);
  assert.strictEqual(calls.length, 2);
  assert.strictEqual(calls[1].url, "https://live.dodopayments.com/licenses/deactivate");
  assert.deepStrictEqual(calls[1].body, { license_key: "OTHER-KEY", license_key_instance_id: "lki_x" });
  assert.ok(calls[1].signal instanceof AbortSignal, "the rollback has a timeout too");
}

// No product id configured: 503, Dodo never asked.
{
  const bare = await import("data:text/javascript;base64," + Buffer.from(patched.replace(`const PRODUCT_ID = "${PRODUCT}";`, 'const PRODUCT_ID = "__PRODUCT_ID__";')).toString("base64"));
  calls = [];
  const r = await bare.onRequestPost({ request: new Request("https://movemytodo.com/api/license", { method: "POST", body: JSON.stringify({ action: "activate", license_key: "KEY-1" }) }) });
  assert.deepStrictEqual([r.status, await r.json()], [503, { ok: false, error: "unconfigured" }]);
  assert.strictEqual(calls.length, 0);
}

console.log("license tests passed");
