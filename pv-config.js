/* ==========================================================================
   PriceVista — SITE CONFIG (edit contact details HERE, in this one place)
   --------------------------------------------------------------------------
   whatsapp:        digits only, international format (country code + number,
                    no "+", no spaces) — used for every wa.me link on the site.
   whatsappDisplay: the same number as shown to visitors.
   email:           support email — used for mailto links and the Contact page.
   festival:        festival theme engine (festival.js) — "auto" follows the
                    calendar, "off" disables festival themes, or force one:
                    christmas | newyear | ramadan | eid-fitr | eid-adha |
                    diwali | halloween | valentines | pk-day | blackfriday
   shops:           the owner's own digital storefronts ("Harry's Printables
                    & Decor"), shown on the Digital Products category page.
                    Keep in sync with the SHOP_* constants in
                    pricevista_products/build_category_pages.py, which bakes
                    the same URLs into that page at build time.
   ========================================================================== */
window.PV_CONFIG = {
  whatsapp: "923466372056",
  whatsappDisplay: "+92 346 6372056",
  email: "harrywatson5247@gmail.com",
  waWelcome: "Assalam-o-Alaikum! I visited PriceVista and I need help with a product.",
  festival: "auto",
  shops: {
    payhip: "https://payhip.com/HarrysPrintablesDecor",
    gumroad: "https://watsonharry5.gumroad.com",
    creativemarket: "https://creativemarket.com/users/harrysprintablesdecor"
  }
};

/* Global widgets driven by the config above:
   1) a floating WhatsApp support button on every page, and
   2) a one-time welcome teaser next to the Assistant button (pages that
      have one). Vanilla JS, no assets, runs after DOMContentLoaded. */
(function () {
  "use strict";
  var CFG = window.PV_CONFIG || {};
  if (!CFG.whatsapp) return;

  var WA_SVG = '<svg viewBox="0 0 24 24" width="30" height="30" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

  var CSS = [
    "#pv-wa{position:fixed;right:18px;bottom:84px;z-index:150;width:56px;height:56px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(18,140,70,.42),0 3px 8px rgba(16,16,40,.18);transition:transform .15s ease,box-shadow .15s ease}",
    "#pv-wa:hover{transform:translateY(-2px);box-shadow:0 16px 36px rgba(18,140,70,.5);text-decoration:none}",
    "#pv-wa:focus-visible{outline:3px solid #0A1633;outline-offset:2px}",
    "#pv-teaser{position:fixed;right:188px;bottom:27px;z-index:9990;max-width:min(252px,60vw);background:#fff;color:#101014;border:1px solid #E7E7EE;border-radius:16px;border-bottom-right-radius:6px;box-shadow:0 18px 44px rgba(10,22,51,.25);padding:12px 38px 12px 14px;font-size:.9rem;font-weight:600;line-height:1.45;opacity:0;transform:translateY(6px);transition:opacity .3s ease,transform .3s ease;cursor:pointer}",
    "#pv-teaser.show{opacity:1;transform:none}",
    "#pv-teaser .pv-teaser-x{position:absolute;top:4px;right:4px;width:28px;height:28px;border:none;background:transparent;color:#6E6E7A;font-size:15px;line-height:1;cursor:pointer;border-radius:50%}",
    "#pv-teaser .pv-teaser-x:hover{color:#101014;background:#F0F0F4}",
    "@media(max-width:560px){#pv-teaser{right:18px;bottom:152px;max-width:72vw}}"
  ].join("\n");

  var TEASER = {
    en: "👋 Welcome to PriceVista! Need help?",
    "ur-rom": "👋 Welcome! Madad chahiye?",
    ar: "👋 مرحباً! تحتاج مساعدة؟",
    es: "👋 ¡Bienvenido! ¿Necesitas ayuda?",
    hi: "👋 स्वागत है! मदद चाहिए?",
    fr: "👋 Bienvenue ! Besoin d'aide ?",
    de: "👋 Willkommen! Hilfe gefällig?",
    pt: "👋 Bem-vindo! Precisa de ajuda?",
    ru: "👋 Добро пожаловать! Нужна помощь?",
    id: "👋 Selamat datang! Butuh bantuan?"
  };

  function siteLangKey() {
    var l = null;
    try { l = localStorage.getItem("mb-lang"); } catch (e) {}
    if (l && TEASER[l]) return l;
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return TEASER[nav] ? nav : "en";
  }

  function waLink(text) {
    return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(text || CFG.waWelcome || "");
  }
  window.PV_WA_LINK = waLink;

  function init() {
    if (document.getElementById("pv-wa")) return;
    var styleEl = document.createElement("style");
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);

    /* 1) floating WhatsApp support button */
    var a = document.createElement("a");
    a.id = "pv-wa";
    a.href = waLink();
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Chat with PriceVista support on WhatsApp (" + (CFG.whatsappDisplay || "") + ")");
    a.title = "WhatsApp support: " + (CFG.whatsappDisplay || "");
    a.innerHTML = WA_SVG;
    document.body.appendChild(a);

    /* 2) one-time welcome teaser next to the Assistant button */
    var launch = document.getElementById("pva-launch");
    if (!launch) return;
    var seen = false;
    try { seen = !!sessionStorage.getItem("pv-teaser-seen"); } catch (e) {}
    if (seen) return;
    try { sessionStorage.setItem("pv-teaser-seen", "1"); } catch (e) {}

    var t = document.createElement("div");
    t.id = "pv-teaser";
    t.setAttribute("role", "button");
    t.setAttribute("aria-label", "Open the PriceVista Assistant");
    t.innerHTML = "";
    t.appendChild(document.createTextNode(TEASER[siteLangKey()]));
    var x = document.createElement("button");
    x.type = "button";
    x.className = "pv-teaser-x";
    x.setAttribute("aria-label", "Dismiss");
    x.textContent = "✕";
    t.appendChild(x);
    document.body.appendChild(t);

    var hidden = false;
    function hide() {
      if (hidden) return;
      hidden = true;
      t.classList.remove("show");
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 350);
    }
    x.addEventListener("click", function (e) { e.stopPropagation(); hide(); });
    t.addEventListener("click", function () { hide(); launch.click(); });
    setTimeout(function () { t.classList.add("show"); }, 900);
    setTimeout(hide, 9000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* Premium scroll-reveal (Pass P): cards fade-rise into view. The hidden
   state is applied by JS only, so content is never invisible if JS fails;
   reduced-motion visitors get everything instantly. */
(function () {
  "use strict";
  var SEL = ".card,.cat-tile,.faq-item,.contact-card,.trust-strip,.assistant-panel";
  function init() {
    var els = Array.prototype.slice.call(document.querySelectorAll(SEL));
    if (!els.length) return;
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("pv-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("pv-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (el) { el.classList.add("pv-reveal"); io.observe(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
