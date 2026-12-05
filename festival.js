/* ==========================================================================
   MolBhao — FESTIVAL THEME ENGINE
   --------------------------------------------------------------------------
   One small deferred script loaded on every page. It reads the visitor's
   LOCAL date, sets data-festival="<id>" on <html>, shows a slim dismissible
   greeting banner, and for Christmas adds a string of lights under the
   header plus a gentle snowfall (two flake sizes, with a ❄ on/off toggle
   in the banner, persisted per session). On the homepage, Christmas also
   renders a Gift Guide strip from the site's existing checked catalogue
   data. ALL festival styling lives in style.css keyed off [data-festival],
   so on ordinary days nothing changes visually.

   Owner override — PV_CONFIG.festival in pv-config.js:
     "auto" (default) follow the calendar · "off" no festival themes ·
     or force an id: christmas | newyear | ramadan | eid-fitr | eid-adha |
     diwali | halloween | valentines | pk-day | blackfriday

   DATE NOTES: Christmas, New Year, Valentine's, Halloween and Pakistan
   Independence Day are fixed calendar dates. Black Friday is computed
   (Friday–Monday starting on the last Friday of November). Islamic
   festivals (Ramadan, Eid al-Fitr, Eid al-Adha) follow MOON SIGHTING and
   Diwali follows the Hindu lunar calendar — the windows for those in
   MOVABLE below are APPROXIMATE 2026 dates and may shift by a day or two;
   update them yearly.
   ========================================================================== */
(function () {
  "use strict";

  /* Movable feasts: year -> list of [start, end] windows, encoded as m*100+d.
     APPROXIMATE — Islamic dates follow moon sighting; Diwali follows the
     Hindu lunar calendar. Values below are for 2026. */
  var MOVABLE = {
    "ramadan":  { 2026: [[218, 319]] },   /* ~18 Feb – 19 Mar 2026 */
    "eid-fitr": { 2026: [[319, 322]] },   /* ~19 – 22 Mar 2026 */
    "eid-adha": { 2026: [[526, 529]] },   /* ~26 – 29 May 2026 */
    "diwali":   { 2026: [[1018, 1022]] }  /* ~18 – 22 Oct 2026 */
  };

  /* Fixed-date festivals. windows use m*100+d; a window whose start > end
     wraps across New Year (e.g. New Year: 27 Dec – 2 Jan = [1227, 102]). */
  var DEFS = {
    "christmas": {
      windows: [[1201, 1226]],
      msg: "🎄 Merry Christmas! Find the perfect gift at the best price.",
      linkHref: "category/toys/", linkLabel: "Shop gifts →",
      lights: true, snow: true
    },
    "newyear": {
      windows: [[1227, 102]],
      msg: "🎆 Happy New Year! Start the year by comparing before you buy.",
      linkHref: "#deals", linkLabel: "See today's deals →"
    },
    "ramadan": {
      msg: "Ramadan Kareem — stock up the kitchen for iftar and sehri, for less.",
      linkHref: "category/home-kitchen/", linkLabel: "Kitchen picks →",
      crescent: true
    },
    "eid-fitr": {
      msg: "Eid Mubarak! New outfits, gifts and sweets — compare prices first.",
      linkHref: "category/clothing/", linkLabel: "Shop Eid picks →",
      crescent: true
    },
    "eid-adha": {
      msg: "Eid Mubarak! Celebrate Eid al-Adha with the best prices in town.",
      linkHref: "category/clothing/", linkLabel: "Shop Eid picks →",
      crescent: true
    },
    "diwali": {
      msg: "🪔 Happy Diwali! Lights, gifts and sweets at the best prices.",
      linkHref: "store/", linkLabel: "Compare festive prices →"
    },
    "halloween": {
      windows: [[1025, 1031]],
      msg: "🎃 Halloween is coming — treats, costumes and party picks, compared.",
      linkHref: "category/toys/", linkLabel: "See picks →"
    },
    "valentines": {
      windows: [[210, 214]],
      msg: "💝 Valentine's Day — a gift they'll love, at a price you'll love.",
      linkHref: "category/jewellery/", linkLabel: "Gift ideas →"
    },
    "pk-day": {
      windows: [[814, 814]],
      msg: "🇵🇰 Happy Independence Day! Compare prices at Daraz, AliExpress and more.",
      linkHref: "store/", linkLabel: "Start comparing →"
    },
    "blackfriday": {
      msg: "🖤 Black Friday — prices are moving fast. Compare before you buy.",
      linkHref: "#deals", linkLabel: "See deals →"
    }
  };

  /* First match wins — order resolves overlaps (Eid beats Ramadan's last
     day; Black Friday beats the first days of Christmas). */
  var ORDER = ["eid-fitr", "eid-adha", "ramadan", "diwali", "blackfriday",
               "christmas", "newyear", "halloween", "valentines", "pk-day"];

  function mdOf(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
  function serialOf(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function inWindow(md, w) {
    return w[0] <= w[1] ? (md >= w[0] && md <= w[1]) : (md >= w[0] || md <= w[1]);
  }
  /* Black Friday window: last Friday of November + 3 days (Fri–Mon). */
  function blackFridaySerials(year) {
    var last = new Date(year, 10, 30); /* 30 Nov */
    while (last.getDay() !== 5) last.setDate(last.getDate() - 1);
    var start = serialOf(last);
    return [start, start + 3];
  }

  function forDate(d) {
    var md = mdOf(d), year = d.getFullYear(), serial = serialOf(d);
    for (var i = 0; i < ORDER.length; i++) {
      var id = ORDER[i], def = DEFS[id];
      if (!def) continue;
      if (id === "blackfriday") {
        var bf = blackFridaySerials(year);
        if (serial >= bf[0] && serial <= bf[1]) return id;
        continue;
      }
      var wins = def.windows;
      if (!wins && MOVABLE[id]) wins = MOVABLE[id][year];
      if (!wins) continue;
      for (var j = 0; j < wins.length; j++) if (inWindow(md, wins[j])) return id;
    }
    return null;
  }

  var API = { forDate: forDate, FESTIVALS: DEFS, ORDER: ORDER };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  if (typeof window !== "undefined") window.PVFest = API;
  if (typeof document === "undefined" || !document.documentElement) return;

  /* ------------------------- DOM / visuals ------------------------- */

  var CRESCENT = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none"><path d="M20.6 14.5A8.5 8.5 0 1 1 9.5 3.4a7 7 0 1 0 11.1 11.1Z" fill="#FFE082"/><path d="M17.5 3.5l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9.9-2Z" fill="#FFE082"/></svg>';
  var BULB_COLORS = ["#FF5252", "#FFD54F", "#69F0AE", "#FF8A3D"];

  function base() {
    var s = document.currentScript;
    var src = s ? (s.getAttribute("src") || "") : "";
    return src.replace(/festival\.js(?:\?.*)?$/, "");
  }

  /* Snowfall state — shared by the banner toggle and the snow engine.
     Persisted for the session: sessionStorage 'pv-snow-off' === '1'. */
  var SNOW = { off: false, api: null };
  try { SNOW.off = sessionStorage.getItem("pv-snow-off") === "1"; } catch (e) {}
  function toggleSnow(btn) {
    SNOW.off = !SNOW.off;
    try { sessionStorage.setItem("pv-snow-off", SNOW.off ? "1" : "0"); } catch (e) {}
    if (btn) {
      btn.classList.toggle("off", SNOW.off);
      btn.setAttribute("aria-pressed", SNOW.off ? "false" : "true");
      btn.title = SNOW.off ? "Snowfall is off — tap to turn it on" : "Snowfall is on — tap to turn it off";
    }
    if (SNOW.api) { if (SNOW.off) SNOW.api.stop(); else SNOW.api.start(); }
  }

  function showBanner(id, def, BASE) {
    var KEY = "pv-fest-x";
    try { if (sessionStorage.getItem(KEY) === id) return; } catch (e) {}
    var bar = document.createElement("div");
    bar.className = "pv-fest-banner";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Festival greeting");
    if (def.crescent) {
      var c = document.createElement("span");
      c.className = "pv-fest-crescent";
      c.innerHTML = CRESCENT;
      bar.appendChild(c);
    }
    var msg = document.createElement("span");
    msg.className = "pv-fest-msg";
    msg.appendChild(document.createTextNode(def.msg + " "));
    var a = document.createElement("a");
    a.href = BASE + def.linkHref;
    a.textContent = def.linkLabel;
    msg.appendChild(a);
    bar.appendChild(msg);
    if (def.snow) {
      var sb = document.createElement("button");
      sb.type = "button";
      sb.className = "pv-snow-toggle";
      sb.id = "pv-snow-toggle";
      sb.textContent = "❄";
      sb.setAttribute("aria-label", "Turn snowfall on or off");
      sb.setAttribute("aria-pressed", SNOW.off ? "false" : "true");
      sb.title = SNOW.off ? "Snowfall is off — tap to turn it on" : "Snowfall is on — tap to turn it off";
      if (SNOW.off) sb.classList.add("off");
      sb.addEventListener("click", function () { toggleSnow(sb); });
      bar.appendChild(sb);
    }
    var x = document.createElement("button");
    x.type = "button";
    x.className = "pv-fest-x";
    x.setAttribute("aria-label", "Dismiss");
    x.textContent = "✕";
    x.addEventListener("click", function () {
      try { sessionStorage.setItem(KEY, id); } catch (e) {}
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    });
    bar.appendChild(x);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function addLights() {
    var header = document.querySelector(".site-header");
    if (!header || header.querySelector(".pv-lights")) return;
    var strip = document.createElement("div");
    strip.className = "pv-lights";
    strip.setAttribute("aria-hidden", "true");
    var w = header.clientWidth || window.innerWidth || 960;
    var n = Math.max(12, Math.min(36, Math.round(w / 44)));
    for (var i = 0; i < n; i++) {
      var b = document.createElement("i");
      b.style.setProperty("--bulb", BULB_COLORS[i % BULB_COLORS.length]);
      b.style.setProperty("--d", (-(i * 0.37) % 3.2) + "s");
      b.style.animationDelay = (-(i * 0.23) % 1.6) + "s," + (-(i * 0.37) % 3.2) + "s";
      strip.appendChild(b);
    }
    header.appendChild(strip);
  }

  function addSnow() {
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce) {
      var tg = document.getElementById("pv-snow-toggle");
      if (tg) tg.style.display = "none";
      return;
    }
    var canvas = document.createElement("canvas");
    canvas.id = "pv-snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var DPR = Math.min(window.devicePixelRatio || 1, (window.innerWidth < 640) ? 1.25 : 1.5);
    var W = 0, H = 0, flakes = [], running = false, raf = 0;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function make() {
      /* two flake populations: small + slow + faint, large + faster + bright.
         Flake count scales with screen width (speed fix, 4 Dec 2026):
         phones get 28 flakes instead of 64 — same look, far less canvas work. */
      var N = W < 640 ? 28 : (W < 1100 ? 44 : 64);
      flakes = [];
      for (var i = 0; i < N; i++) {
        var big = i % 2 === 0;
        flakes.push({
          x: Math.random() * W, y: Math.random() * H,
          r: big ? 2 + Math.random() * 1.4 : 0.7 + Math.random() * 0.9,
          s: big ? 0.55 + Math.random() * 0.75 : 0.3 + Math.random() * 0.5,
          a: big ? 0.95 : 0.6,
          ph: Math.random() * Math.PI * 2,
          sw: 0.3 + Math.random() * 0.8
        });
      }
    }
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#FFFFFF";
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s; f.ph += 0.008;
        f.x += Math.sin(f.ph) * f.sw * 0.45;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        if (f.x > W + 4) f.x = -4; else if (f.x < -4) f.x = W + 4;
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = window.requestAnimationFrame(tick);
    }
    function start() {
      if (running || SNOW.off) return;
      running = true;
      canvas.style.display = "";
      tick();
    }
    function stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, W, H);
      canvas.style.display = "none";
    }
    SNOW.api = { start: start, stop: stop };
    resize(); make();
    if (SNOW.off) canvas.style.display = "none"; else start();
    window.addEventListener("resize", function () { resize(); make(); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (running) { running = false; if (raf) window.cancelAnimationFrame(raf); } }
      else if (!SNOW.off) start();
    });
  }

  /* -------- Christmas Gift Guide (homepage only) --------
     Four gift picks resolved at runtime from EXISTING checked data:
     LEGO + the Miss Dior gift set from trending-data.js, Bose earbuds +
     Galaxy Watch8 from assistant-data.js. Prices/links are copied from
     that data verbatim; each card prints its own source's checked date.
     Images reuse the self-hosted maps (trending-images.js / products-data.js).
     The section stays hidden unless Christmas is active AND picks resolve. */
  function pvEsc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function loadJS(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = function () { cb(true); };
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }
  function giftCard(p) {
    return '<div class="card pv-gift-card">' +
      '<div class="icon pv-fbicon"' + (p.img ? ' style="display:none"' : "") + '>' + p.icon + '</div>' +
      (p.img ? '<img class="pv-img" src="' + p.img + '" alt="' + pvEsc(p.n) + '" loading="lazy">' : "") +
      '<span class="tag">🎁 Gift pick</span>' +
      '<h3>' + pvEsc(p.n) + '</h3>' +
      '<div class="pv-price">' + pvEsc(p.p) + ' <span class="pv-at">at ' + pvEsc(p.m) + '</span></div>' +
      '<div class="price-note">✅ Listed price · checked ' + pvEsc(p.checked) + '</div>' +
      '<div class="price-note pv-ship">Shipping: shown at store</div>' +
      '<div class="pv-actions"><a class="btn btn-sm" href="' + pvEsc(p.u) + '" target="_blank" rel="noopener">View Deal →</a></div>' +
      '</div>';
  }
  function renderGifts(sec, BASE) {
    var T = window.PV_TRENDING, D = window.PVA_DATA;
    if (!T && !D) return;
    var picks = [];
    if (T && T.items) {
      for (var i = 0; i < T.items.length; i++) {
        var it = T.items[i];
        if (/lego/i.test(it.n) && !picks[0]) picks[0] = { n: it.n, p: it.p, m: it.m, u: it.u, checked: T.checked, icon: "🧱",
          img: (window.PV_TRENDIMG && it.img) ? window.PV_TRENDIMG[it.img] : null };
        if (/miss dior/i.test(it.n) && !picks[1]) picks[1] = { n: it.n, p: it.p, m: it.m, u: it.u, checked: T.checked, icon: "🌸",
          img: (window.PV_TRENDIMG && it.img) ? window.PV_TRENDIMG[it.img] : null };
      }
    }
    if (D && D.products) {
      for (var j = 0; j < D.products.length; j++) {
        var pr = D.products[j];
        if (pr.q === "Bose QuietComfort Earbuds" && !picks[2]) picks[2] = { n: pr.n, p: pr.p, m: pr.m, u: pr.u, checked: D.checked, icon: "🎧",
          img: window.PV_PRODIMG ? window.PV_PRODIMG.hp0 : null };
        if (pr.q === "Samsung Galaxy Watch8 Classic" && !picks[3]) picks[3] = { n: pr.n, p: pr.p, m: pr.m, u: pr.u, checked: D.checked, icon: "⌚",
          img: window.PV_PRODIMG ? window.PV_PRODIMG.hp2 : null };
      }
    }
    var list = picks.filter(function (p) { return !!p; });
    if (!list.length) return;
    var grid = document.getElementById("pv-gifts-grid");
    if (!grid) return;
    grid.innerHTML = list.map(giftCard).join("");
    sec.hidden = false;
    if (window.PVX && window.PVX.apply) window.PVX.apply(sec);
  }
  function addGiftGuide(BASE) {
    var sec = document.getElementById("pv-gifts");
    if (!sec) return; /* homepage only */
    var started = false;
    function go() {
      if (started) return;
      started = true;
      var steps = [
        ["trending-data.js", function () { return typeof window.PV_TRENDING !== "undefined"; }],
        ["assistant-data.js", function () { return typeof window.PVA_DATA !== "undefined"; }],
        ["trending-images.js", function () { return typeof window.PV_TRENDIMG !== "undefined"; }],
        ["products-data.js", function () { return typeof window.PV_PRODIMG !== "undefined"; }]
      ];
      (function next(i) {
        if (i >= steps.length) { renderGifts(sec, BASE); return; }
        if (steps[i][1]()) { next(i + 1); return; }
        loadJS(BASE + steps[i][0], function () { next(i + 1); });
      })(0);
    }
    if (!("IntersectionObserver" in window)) { go(); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { go(); io.disconnect(); break; }
    }, { rootMargin: "700px" });
    io.observe(sec);
  }

  function init() {
    var mode = "auto";
    try { if (window.PV_CONFIG && window.PV_CONFIG.festival) mode = String(window.PV_CONFIG.festival); } catch (e) {}
    if (mode === "off") return;
    var id = null;
    if (mode !== "auto" && DEFS[mode]) id = mode;
    else id = forDate(new Date());
    if (!id) return;
    var def = DEFS[id];
    document.documentElement.setAttribute("data-festival", id);
    var BASE = base();
    showBanner(id, def, BASE);
    if (def.lights) addLights();
    if (def.snow) addSnow();
    if (id === "christmas") addGiftGuide(BASE);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
