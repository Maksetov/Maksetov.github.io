// Access-code screen shared by every page. The code is checked by the check-answer function, never stored in this file.
(function () {
  var KEY = "mks-access-v2", API = "https://sbrxhhtroqyzbyvmfkvo.supabase.co/functions/v1/check-answer", DAY = 864e5;
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function write(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} }
  var saved = read();
  window.mksCode = function () { var s = read(); return s && s.c ? s.c : ""; };

  function verify(code) {
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "verify", code: code }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok === true, error: j.error || (r.status === 401 ? "code" : "") }; }); });
  }

  var css = "#mks-gate{position:fixed;inset:0;z-index:1000;background:light-dark(#fff,#111317);color:light-dark(#14171c,#eceef1);display:flex;align-items:center;justify-content:center;padding:24px;font:17px/1.5 'Atkinson Hyperlegible',system-ui,sans-serif}" +
    "#mks-gate form{width:100%;max-width:360px}#mks-gate h2{font:800 30px/1.1 Archivo,system-ui,sans-serif;margin:0 0 8px}#mks-gate p{margin:0 0 16px;color:light-dark(#5b636e,#9ba4af)}" +
    "#mks-gate input{width:100%;height:52px;padding:0 14px;font-size:18px;border:1.5px solid light-dark(#d6dae0,#2e333b);border-radius:8px;background:inherit;color:inherit;letter-spacing:.06em;text-transform:uppercase}" +
    "#mks-gate input:focus-visible,#mks-gate button:focus-visible{outline:3px solid #d7263d;outline-offset:2px}" +
    "#mks-gate button{margin-top:10px;width:100%;height:52px;border:0;border-radius:999px;background:light-dark(#14171c,#eceef1);color:light-dark(#fff,#111317);font-weight:700;font-size:17px;cursor:pointer}" +
    "#mks-gate button:disabled{opacity:.5}#mks-gate .err{color:light-dark(#d7263d,#ff5d70);min-height:1.5em;margin:10px 0 0}";

  function show(msg) {
    if (document.getElementById("mks-gate")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var g = document.createElement("div"); g.id = "mks-gate"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true");
    g.innerHTML = '<form novalidate><h2>Enter access code</h2><p>Ask your teacher for the code to open these practice pages.</p>' +
      '<input id="mks-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Access code" enterkeyhint="go">' +
      '<button type="submit">Open</button><p class="err" role="alert"></p></form>';
    document.body.appendChild(g);
    document.documentElement.style.overflow = "hidden";
    var f = g.querySelector("form"), i = g.querySelector("input"), e = g.querySelector(".err"), b = g.querySelector("button");
    if (msg) e.textContent = msg;
    setTimeout(function () { i.focus(); }, 0);
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var c = i.value.trim();
      if (!c) { e.textContent = "Type the code first."; return; }
      b.disabled = true; b.textContent = "Checking…"; e.textContent = "";
      verify(c).then(function (r) {
        b.disabled = false; b.textContent = "Open";
        if (r.ok) { write({ c: c, t: Date.now() }); g.remove(); document.documentElement.style.overflow = ""; }
        else e.textContent = r.error === "limit" ? "Too many tries today. Try again tomorrow." : "That code isn't right.";
      }).catch(function () { b.disabled = false; b.textContent = "Open"; e.textContent = "Can't connect. Check your internet and try again."; });
    });
  }

  window.mksGate = { lock: function (m) { write(null); show(m || "The code has changed. Enter the new one."); } };

  if (!saved || !saved.c) show();
  else if (Date.now() - (saved.t || 0) > DAY) {
    verify(saved.c).then(function (r) {
      if (r.ok) write({ c: saved.c, t: Date.now() });
      else if (r.error === "code") window.mksGate.lock();
    }).catch(function () {});
  }
})();
