// Cloudflare Pages Function: POST /api/license
// Activates or validates a MoveMyTodo Pro license key with Dodo Payments' public licence endpoints
// (no API key involved). Only keys issued for our product are accepted, and the customer's
// details in Dodo's answer are not passed on to the browser.
const PRODUCT_ID = "pdt_0NskgwvLberpsSzV9p3sj";
const DODO = "https://live.dodopayments.com/licenses/";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// Reviewer key for Google's OAuth app review: lets reviewers try the Pro-only Google Tasks move without paying.
// Only its SHA-256 is here; the key itself is given to Google in the verification form. Set to "" to switch it off.
const REVIEW_KEY_SHA256 = "734846138a871f130061ba685392836771b391fb1a4eb4dd343c18e33271c933";
async function isReviewKey(key) {
  if (!REVIEW_KEY_SHA256 || !/^MMT-REVIEW-/.test(key)) return false;
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("") === REVIEW_KEY_SHA256;
}

// Stateless on purpose: keys are passed to Dodo and never written anywhere (no D1, no KV, no logs), so the
// privacy page's "the checking service doesn't keep the key" stays literally true.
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

export async function onRequestPost({ request }) {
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

  const body = action === "activate"
    ? { license_key: key, name: String(input.name || "browser").slice(0, 60) }
    : { license_key: key, ...(typeof input.instance_id === "string" && input.instance_id ? { license_key_instance_id: input.instance_id } : {}) };

  let r, data = {};
  try {
    r = await dodo(action, body);   // a timeout (8 s) rejects like a dropped connection
    data = await r.json().catch(() => ({}));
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
      return json({ ok: false, error: "wrong_product" }, 403);
    }
    return json({ ok: true, id: data.id });
  }
  // validate
  if (r.status === 404) return json({ ok: false, error: "not_found" }, 404);
  if (!r.ok) return json({ ok: false, error: "failed" }, 502);
  return json({ ok: data.valid === true });
}

export async function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405);
}
