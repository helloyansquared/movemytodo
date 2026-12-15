// Cloudflare Pages Function: POST /api/license
// Activates or validates a MoveMyTodo Pro license key with Dodo Payments' public licence endpoints
// (no API key involved). Only keys issued for our product are accepted, and the customer's
// details in Dodo's answer are not passed on to the browser.
//
// Dodo's public validate endpoint answers only {valid: boolean}: it can't say which product a key or an
// activation belongs to, and every Yan Squared site sells from the same Dodo account. Activation does return
// the product, so it is recorded in the shared D1 database (bound as DB, same as /api/hit), in two tables the
// other sites use too:
//   lic_inst (inst, product)      activation instance id -> product
//   lic_key  (k, product)         SHA-256 of the license key -> product (the key itself is never stored or logged)
// Validation then refuses anything recorded for another product. A valid key with no record at all is
// "unknown_key": the page activates it once more, which records it or shows that it is another product's key.
const PRODUCT_ID = "pdt_0NskgwvLberpsSzV9p3sj";
const DODO = "https://live.dodopayments.com/licenses/";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// Reviewer key for Google's OAuth app review (switched off after approval on 2026-12-14).
const REVIEW_KEY_SHA256 = "";
async function isReviewKey(key) {
  if (!REVIEW_KEY_SHA256 || !/^MMT-REVIEW-/.test(key)) return false;
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("") === REVIEW_KEY_SHA256;
}

// What is stored is exactly what the privacy page says: the key's one-way hash and the activation ID, each with a
// product ID. Never the key, the IP address or anything about the buyer.
async function keyHash(key) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, "0")).join("");
}
let tablesReady = false;
async function tables(db) {
  if (tablesReady) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS lic_inst (inst TEXT PRIMARY KEY, product TEXT NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS lic_key (k TEXT PRIMARY KEY, product TEXT NOT NULL)").run();
  tablesReady = true;
}
// The product an activation or key hash is recorded for: {product: "" when there is no row, error: true when the
// database couldn't answer}. The two are kept apart so a database problem is never read as "unknown key".
async function boundTo(env, table, value) {
  if (!env || !env.DB || !value) return { product: "", error: false };
  try {
    await tables(env.DB);
    const col = table === "lic_inst" ? "inst" : "k";
    const row = await env.DB.prepare(`SELECT product FROM ${table} WHERE ${col} = ?1`).bind(value).first();
    return { product: row && row.product ? String(row.product) : "", error: false };
  } catch (e) { console.log("lic db error", String(e)); return { product: "", error: true }; }
}
// Best effort: if the write fails, the next validation answers "unknown_key" and the page activates again.
async function remember(env, inst, hash, product) {
  if (!env || !env.DB) return;
  try {
    await tables(env.DB);
    if (inst) await env.DB.prepare("INSERT OR REPLACE INTO lic_inst (inst, product) VALUES (?1, ?2)").bind(inst, product).run();
    await env.DB.prepare("INSERT OR REPLACE INTO lic_key (k, product) VALUES (?1, ?2)").bind(hash, product).run();
  } catch (e) { console.log("lic db error", String(e)); }
}

const MAX_BODY = 2000;              // bytes; a real request is under 300
const DODO_TIMEOUT_MS = 8000;
// Abuse guard, in memory only (per Cloudflare isolate, so approximate), keyed by IP, never by key. The IP is
// only counted here and never stored. A visitor normally sends 1 to 3 requests per visit.
const WINDOW_MS = 10_000, MAX_PER_WINDOW = 20;
const recent = new Map();   // ip -> { t, n }
function tooMany(ip, now) {
  const e = recent.get(ip);
  if (!e || now - e.t > WINDOW_MS) { if (recent.size > 5000) recent.clear(); recent.set(ip, { t: now, n: 1 }); return false; }
  e.n += 1;
  return e.n > MAX_PER_WINDOW;
}
const dodo = (path, body) => fetch(DODO + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(DODO_TIMEOUT_MS) });

export async function onRequestPost({ request, env }) {
  if (!PRODUCT_ID || PRODUCT_ID.startsWith("__")) return json({ ok: false, error: "unconfigured" }, 503);
  // Same-origin only: our own page calls this. Requests without these headers (curl, older browsers) pass.
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) { let host = ""; try { host = new URL(origin).hostname; } catch {} if (host !== url.hostname) return json({ ok: false, error: "forbidden" }, 403); }
  if ((request.headers.get("sec-fetch-site") || "").toLowerCase() === "cross-site") return json({ ok: false, error: "forbidden" }, 403);
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (ip && tooMany(ip, Date.now())) return json({ ok: false, error: "rate_limited" }, 429);
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY) return json({ ok: false, error: "too_large" }, 413);
  let text;
  try { text = await request.text(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  if (new TextEncoder().encode(text).length > MAX_BODY) return json({ ok: false, error: "too_large" }, 413);
  let input;
  try { input = JSON.parse(text); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  // JSON that isn't an object (null, a string, a number, an array) is a bad request, not a crash.
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ ok: false, error: "bad_request" }, 400);
  const action = input.action;
  const key = typeof input.license_key === "string" ? input.license_key.trim() : "";
  if (!["activate", "validate"].includes(action) || !key || key.length > 200) return json({ ok: false, error: "bad_request" }, 400);

  if (await isReviewKey(key)) return json(action === "activate" ? { ok: true, id: "review" } : { ok: true });

  const instance = typeof input.instance_id === "string" ? input.instance_id.trim().slice(0, 200) : "";
  const hash = await keyHash(key);
  if (action === "activate") {
    // A key already recorded for another product is refused before Dodo is asked, so it uses up no activation there.
    const known = await boundTo(env, "lic_key", hash);
    if (known.product && known.product !== PRODUCT_ID) return json({ ok: false, error: "wrong_product" }, 403);
  }

  const body = action === "activate"
    ? { license_key: key, name: String(input.name || "browser").slice(0, 60) }
    : { license_key: key, ...(instance ? { license_key_instance_id: instance } : {}) };

  let r, data = {};
  try {
    r = await dodo(action, body);   // a timeout (8 s) rejects like a dropped connection
    data = (await r.json().catch(() => null)) || {};
  } catch { return json({ ok: false, error: "unreachable" }, 502); }

  if (action === "activate") {
    if (r.status === 404) return json({ ok: false, error: "not_found" }, 404);
    if (r.status === 403) return json({ ok: false, error: "inactive" }, 403);
    if (r.status === 422) return json({ ok: false, error: "limit" }, 422);
    if (!r.ok) return json({ ok: false, error: "failed" }, 502);
    const product = data.product && data.product.product_id;
    if (product !== PRODUCT_ID) {
      // A key for another of our products was just activated by Dodo: give that activation back, so pasting
      // it here doesn't use up one of that product's browser slots. Best effort; the answer is the same either way.
      if (data.id) {
        try { await dodo("deactivate", { license_key: key, license_key_instance_id: data.id }); } catch {}
      }
      // Remember whose key it is, so the next try is refused before Dodo is asked.
      if (typeof product === "string" && /^pdt_[A-Za-z0-9_]+$/.test(product)) await remember(env, "", hash, product);
      return json({ ok: false, error: "wrong_product" }, 403);
    }
    if (!data.id) return json({ ok: false, error: "failed" }, 502);
    await remember(env, String(data.id), hash, PRODUCT_ID);
    return json({ ok: true, id: data.id });
  }
  // validate
  if (r.status === 404) return json({ ok: false, error: "not_found" }, 404);
  if (!r.ok) return json({ ok: false, error: "failed" }, 502);
  if (data.valid !== true) return json({ ok: false });
  // Dodo's "valid" covers every product of the account, so it isn't enough by itself. Without the database the
  // product can't be checked: "failed", and the page falls back to its saved activation.
  if (!env || !env.DB) return json({ ok: false, error: "failed" }, 502);
  const inst = instance ? await boundTo(env, "lic_inst", instance) : { product: "", error: false };
  const k = await boundTo(env, "lic_key", hash);
  if (inst.error || k.error) return json({ ok: false, error: "failed" }, 502);
  const product = inst.product || k.product;
  if (!product) return json({ ok: false, error: "unknown_key" }, 403);
  return product === PRODUCT_ID ? json({ ok: true }) : json({ ok: false, error: "wrong_product" }, 403);
}

export async function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405);
}
