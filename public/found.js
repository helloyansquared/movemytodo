/* found.js: privacy-friendly "where do visitors come from" counter. No cookies, no IDs, no third parties.
   - Found.land(): once per tab session, sends {t:"land", src, path} to /api/hit, where src is the site that
     sent the visit (chatgpt, perplexity, google, reddit, a hostname, or "direct"). Raw URLs are never sent.
   - Found.ask(): after something worked, shows a skippable one-question card ("How did you find us?"),
     at most once per browser. The answer and the optional "what did you search or ask?" go to /api/hit too.
   - Found.step(name, detail): counts how far people get through the tool (for example "scan", "wall", "buy",
     "paid"), once per tab session per step. Sends only the step name, a short fixed detail word, the page path
     and the session's source. Never any content, account or ID. */
(function () {
  var SITE = location.hostname.replace(/^www\./, "");
  var AI = [["chatgpt", /(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/], ["perplexity", /(^|\.)perplexity\.ai$/],
    ["claude", /(^|\.)claude\.ai$/], ["gemini", /^gemini\.google\.com$/], ["copilot", /(^|\.)copilot\.(microsoft|cloud\.microsoft)\.com$|^copilot\.microsoft\.com$/],
    ["meta-ai", /(^|\.)meta\.ai$/], ["deepseek", /(^|\.)deepseek\.com$/], ["grok", /(^|\.)grok\.com$/], ["you", /(^|\.)you\.com$/],
    ["google", /(^|\.)google\.[a-z.]+$/], ["bing", /(^|\.)bing\.com$/], ["duckduckgo", /(^|\.)duckduckgo\.com$/],
    ["reddit", /(^|\.)reddit\.com$/], ["tumblr", /(^|\.)tumblr\.com$/], ["x", /(^|\.)(x\.com|t\.co|twitter\.com)$/]];
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function send(d) {
    d.site = SITE; var body = JSON.stringify(d);
    try { if (navigator.sendBeacon && navigator.sendBeacon("/api/hit", new Blob([body], { type: "application/json" }))) return; } catch (e) {}
    try { fetch("/api/hit", { method: "POST", body: body, headers: { "content-type": "application/json" }, keepalive: true }); } catch (e) {}
  }
  function source() {
    var u = new URLSearchParams(location.search).get("utm_source");
    if (u) { u = u.toLowerCase().slice(0, 60); for (var i = 0; i < AI.length; i++) if (AI[i][1].test(u)) return AI[i][0]; return "utm:" + u; }
    var h = ""; try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    if (!h) return "direct";
    if (h === SITE || h.endsWith("." + SITE)) return null; // moving between our own pages
    if (/(^|\.)dodopayments\.com$/.test(h)) return null;   // back from our own checkout, not a new visit
    for (var j = 0; j < AI.length; j++) if (AI[j][1].test(h)) return AI[j][0];
    return h.slice(0, 60);
  }
  // Checkout opens in a new tab, so the return to ?unlock=1 starts a fresh tab session. The source of the
  // visit that bought rides along as ?from=<label> (a source label like "google", never a URL or an ID); the
  // return is never counted as a new landing. (On the home page its inline script reads this before it
  // clears the address bar and does the same; this covers any page that still has the parameters.)
  function checkoutReturn() {
    var q = new URLSearchParams(location.search);
    if (!q.has("unlock") && !q.has("license_key")) return false;
    var f = String(q.get("from") || "").toLowerCase();
    if (/^[a-z0-9:._-]{1,60}$/.test(f) && !ss("found-src")) ss("found-src", f);
    ss("found-landed", "1");
    return true;
  }
  function land() {
    if (checkoutReturn()) return;
    if (ss("found-landed")) return;
    var s = source(); if (s === null) return;
    ss("found-landed", "1"); ss("found-src", s);
    send({ t: "land", src: s, path: location.pathname.slice(0, 80) });
  }
  var shown = false;
  function ask() {
    if (shown || ls("found-asked")) return; shown = true;
    var box = document.createElement("div");
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Quick question");
    box.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:9999;max-width:320px;background:#fff;color:#1d2433;border:2px solid #1d2433;border-radius:12px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.18);font:15px/1.4 system-ui,-apple-system,Segoe UI,sans-serif";
    var opts = ["ChatGPT", "Google", "Another AI", "Reddit", "Tumblr", "A friend", "Other"];
    box.innerHTML = '<button type="button" aria-label="Close" data-x style="position:absolute;top:6px;right:8px;border:0;background:none;font-size:20px;cursor:pointer;color:inherit">×</button>'
      + '<b style="display:block;margin:0 22px 8px 0">Glad it worked! How did you find this site?</b>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px">' + opts.map(function (o) {
        return '<button type="button" data-a="' + o + '" style="border:1.5px solid #1d2433;background:#f4f4f1;border-radius:99px;padding:5px 11px;cursor:pointer;font:inherit;color:inherit">' + o + '</button>'; }).join("") + '</div>'
      + '<form data-q hidden style="margin-top:10px"><label style="display:block;font-size:14px;margin-bottom:4px">What did you ask or search for? <span style="opacity:.7">(optional, no personal details)</span></label>'
      + '<input maxlength="200" style="width:100%;box-sizing:border-box;padding:7px 9px;border:1.5px solid #1d2433;border-radius:8px;font:inherit">'
      + '<button style="margin-top:8px;border:0;background:#1d2433;color:#fff;border-radius:8px;padding:7px 14px;cursor:pointer;font:inherit">Send</button></form>'
      + '<p style="margin:8px 0 0;font-size:12.5px;opacity:.75">Anonymous, no cookies. Helps a one-person project know where people come from.</p>';
    var ans = "";
    function done(msg) { ls("found-asked", "1"); box.innerHTML = "<b>" + msg + "</b>"; setTimeout(function () { box.remove(); }, 1800); }
    box.addEventListener("click", function (e) {
      var t = e.target;
      if (t.hasAttribute && t.hasAttribute("data-x")) { ls("found-asked", "1"); send({ t: "ask", src: ss("found-src") || "", ans: "dismissed" }); box.remove(); return; }
      if (t.getAttribute && t.getAttribute("data-a")) {
        var first = !ans; ans = t.getAttribute("data-a");
        if (first) { ls("found-asked", "1"); send({ t: "ask", src: ss("found-src") || "", ans: ans }); }
        box.querySelectorAll("[data-a]").forEach(function (b) { b.style.background = b === t ? "#1d2433" : "#f4f4f1"; b.style.color = b === t ? "#fff" : "inherit"; });
        var f = box.querySelector("[data-q]"); f.hidden = false; f.querySelector("input").focus();
      }
    });
    box.querySelector("[data-q]").addEventListener("submit", function (e) {
      e.preventDefault();
      var q = box.querySelector("input").value.trim().slice(0, 200);
      if (q) send({ t: "askq", src: ss("found-src") || "", ans: ans, q: q });
      done("Thank you!");
    });
    setTimeout(function () { document.body.appendChild(box); }, 900);
  }
  function step(name, detail) {
    name = String(name || "").toLowerCase(); detail = String(detail || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24);
    if (!/^[a-z]{2,12}$/.test(name)) return;
    var k = "found-s:" + name + ":" + detail;
    if (ss(k)) return; ss(k, "1");
    send({ t: "s:" + name, src: ss("found-src") || "", path: location.pathname.slice(0, 80), q: detail });
  }
  window.Found = { land: land, ask: ask, step: step };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", land); else land();
})();
