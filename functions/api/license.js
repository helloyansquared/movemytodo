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

export async function onRequestPost({ request }) {
  let input;
  try { input = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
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
    r = await fetch(DODO + action, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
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
        try { await fetch(DODO + "deactivate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ license_key: key, license_key_instance_id: data.id }) }); } catch {}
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
