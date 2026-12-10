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

console.log("license tests passed");
