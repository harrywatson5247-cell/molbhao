/* ==========================================================================
   PriceVista — first-visit WELCOME overlay (homepage only).
   Centered animated card, once per session (sessionStorage), in the site's
   current language. CSS/SVG only — no libraries, no images.
   Loaded BEFORE pv-config.js: when the welcome shows, it also marks the
   assistant teaser as seen for this session, so the two never fight.
   On Start Shopping / chip click it speaks the welcome line once (a click is
   a user interaction, so speech is allowed by autoplay policies).
   ========================================================================== */
(function () {
  "use strict";
  var SEEN_KEY = "pv-welcome-seen";
  try { if (sessionStorage.getItem(SEEN_KEY)) return; } catch (e) {}
  try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
  try { sessionStorage.setItem("pv-teaser-seen", "1"); } catch (e) {}

  var STR = {
    en:      { h: "Welcome to PriceVista!", t: "Find the best price. Anywhere in the world.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Start Shopping →", speak: "Welcome to PriceVista! I can help you shop — ask me a price, find the cheapest product, or say a category.", code: "en-US" },
    ur:      { h: "PriceVista میں خوش آمدید!", t: "بہترین قیمت تلاش کریں۔ دنیا میں کہیں بھی۔", s: "Amazon، Walmart، eBay، Target، AliExpress اور Daraz پر قیمتوں کا موازنہ کریں — اور سب سے سستے اسٹور سے خریدیں۔", b: "خریداری شروع کریں", speak: "PriceVista mein khush aamdeed! Main aap ki shopping mein madad kar sakta hoon.", code: "ur-PK", rtl: 1 },
    "ur-rom":{ h: "PriceVista mein khush aamdeed!", t: "Behtareen qeemat talash karein. Duniya mein kahin bhi.", s: "Amazon, Walmart, eBay, Target, AliExpress aur Daraz par qeematon ka muqabla karein — aur sab se saste store se khareedein.", b: "Shopping Shuru Karein →", speak: "Welcome to PriceVista! Main aap ki shopping mein madad kar sakta hoon.", code: "ur-PK" },
    ar:      { h: "مرحباً بك في PriceVista!", t: "اعثر على أفضل سعر. في أي مكان في العالم.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "ابدأ التسوق", speak: "مرحباً بك في PriceVista!", code: "ar-SA", rtl: 1 },
    es:      { h: "¡Bienvenido a PriceVista!", t: "Encuentra el mejor precio. En cualquier parte del mundo.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Empezar a comprar →", speak: "¡Bienvenido a PriceVista!", code: "es-ES" },
    hi:      { h: "PriceVista में आपका स्वागत है!", t: "सबसे अच्छी कीमत खोजें। दुनिया में कहीं भी।", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "खरीदारी शुरू करें →", speak: "PriceVista में आपका स्वागत है!", code: "hi-IN" },
    fr:      { h: "Bienvenue sur PriceVista !", t: "Trouvez le meilleur prix. Partout dans le monde.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Commencer →", speak: "Bienvenue sur PriceVista !", code: "fr-FR" },
    de:      { h: "Willkommen bei PriceVista!", t: "Finden Sie den besten Preis. Überall auf der Welt.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Jetzt shoppen →", speak: "Willkommen bei PriceVista!", code: "de-DE" },
    pt:      { h: "Bem-vindo à PriceVista!", t: "Encontre o melhor preço. Em qualquer lugar do mundo.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Começar a comprar →", speak: "Bem-vindo à PriceVista!", code: "pt-PT" },
    ru:      { h: "Добро пожаловать в PriceVista!", t: "Найдите лучшую цену. В любой точке мира.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Начать покупки →", speak: "Добро пожаловать в PriceVista!", code: "ru-RU" },
    id:      { h: "Selamat datang di PriceVista!", t: "Temukan Harga Terbaik. Di Mana Saja di Dunia.", s: "Compare live prices at Amazon, Walmart, eBay, Target, AliExpress and Daraz — and buy from the cheapest store.", b: "Mulai Belanja →", speak: "Selamat datang di PriceVista!", code: "id-ID" }
  };
  var CHIPS = [
    ["👟", "Shoes", "category/shoes/"],
    ["👗", "Clothing", "category/clothing/"],
    ["🕶️", "Glasses", "category/eyewear/"],
    ["🎮", "Gaming", "category/gaming/"],
    ["⌚", "Watches", "category/watches/"]
  ];
  var LOGO = '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" fill="none"><path d="M12.6 3.2a2 2 0 0 1 1.4.6l6.8 6.8a2 2 0 0 1 0 2.8l-7.4 7.4a2 2 0 0 1-2.8 0L3.8 14a2 2 0 0 1-.6-1.4V5.2a2 2 0 0 1 2-2z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="8.2" cy="8.2" r="1.8" fill="#fff"/></svg>';

  var CSS = [
    "#pv-welcome{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:18px;overflow-y:auto}",
    "#pv-welcome .pv-w-back{position:absolute;inset:0;background:rgba(4,10,28,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:pvWFade .45s ease both}",
    "#pv-welcome .pv-w-card{position:relative;background:#fff;border-radius:24px;max-width:min(460px,92vw);width:100%;padding:38px 32px 30px;text-align:center;box-shadow:0 40px 100px rgba(2,8,30,.55);animation:pvWRise .6s cubic-bezier(.2,.9,.25,1.2) both;max-height:calc(100dvh - 36px);overflow-y:auto}",
    "#pv-welcome .pv-w-logo{position:relative;width:96px;height:96px;margin:2px auto 18px;animation:pvWFadeUp .55s .05s ease both}",
    "#pv-welcome .pv-w-ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#2E7CF6,#5EA2FF,#22C55E,#2E7CF6);animation:pvWSpin 7s linear infinite}",
    "#pv-welcome .pv-w-core{position:absolute;inset:4px;border-radius:50%;background:linear-gradient(135deg,#2E7CF6,#1D4ED8);display:flex;align-items:center;justify-content:center;box-shadow:0 14px 34px rgba(46,124,246,.45),0 0 0 0 rgba(46,124,246,.35);animation:pvWGlow 2.6s ease-in-out infinite}",
    "#pv-welcome h2{font-size:1.65rem;line-height:1.2;letter-spacing:-.02em;margin:0 0 8px;color:#0A1633;animation:pvWFadeUp .55s .15s ease both}",
    "#pv-welcome .pv-w-tag{font-size:1.06rem;font-weight:700;color:#2E7CF6;margin:0 0 10px;animation:pvWFadeUp .55s .25s ease both}",
    "#pv-welcome .pv-w-sub{color:#5B6472;font-size:.95rem;line-height:1.55;margin:0 0 22px;animation:pvWFadeUp .55s .35s ease both}",
    "#pv-welcome .pv-w-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 24px;animation:pvWFadeUp .55s .45s ease both}",
    "#pv-welcome .pv-w-chip{display:inline-flex;align-items:center;gap:6px;background:#F2F7FF;border:1px solid #D7E6FF;color:#0A1633;font-weight:600;font-size:.88rem;padding:9px 14px;border-radius:999px;text-decoration:none;transition:border-color .15s ease,transform .15s ease}",
    "#pv-welcome .pv-w-chip:hover{border-color:#2E7CF6;transform:translateY(-1px);text-decoration:none}",
    "#pv-welcome .pv-w-btn{display:inline-block;background:linear-gradient(120deg,#2E7CF6,#5EA2FF);color:#fff;font-weight:700;font-size:1rem;padding:13px 30px;border:none;border-radius:999px;cursor:pointer;font-family:inherit;box-shadow:0 14px 30px rgba(46,124,246,.4);animation:pvWFadeUp .55s .55s ease both;transition:transform .15s ease}",
    "#pv-welcome .pv-w-btn:hover{transform:translateY(-1px)}",
    "#pv-welcome .pv-w-x{position:absolute;top:10px;inset-inline-end:10px;width:34px;height:34px;border:none;background:transparent;color:#8A93A3;font-size:17px;cursor:pointer;border-radius:50%;line-height:1}",
    "#pv-welcome .pv-w-x:hover{background:#F0F2F7;color:#0A1633}",
    "@keyframes pvWFade{from{opacity:0}to{opacity:1}}",
    "@keyframes pvWRise{from{opacity:0;transform:translateY(22px) scale(.96)}to{opacity:1;transform:none}}",
    "@keyframes pvWFadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
    "@keyframes pvWSpin{to{transform:rotate(360deg)}}",
    "@keyframes pvWGlow{0%,100%{box-shadow:0 14px 34px rgba(46,124,246,.45),0 0 0 0 rgba(46,124,246,.30)}50%{box-shadow:0 14px 34px rgba(46,124,246,.45),0 0 0 14px rgba(46,124,246,0)}}",
    "@media (prefers-reduced-motion: reduce){#pv-welcome .pv-w-back,#pv-welcome .pv-w-card,#pv-welcome .pv-w-logo,#pv-welcome h2,#pv-welcome .pv-w-tag,#pv-welcome .pv-w-sub,#pv-welcome .pv-w-chips,#pv-welcome .pv-w-btn{animation:none}#pv-welcome .pv-w-ring,#pv-welcome .pv-w-core{animation:none}}"
  ].join("\n");

  function langKey() {
    var l = null;
    try { l = localStorage.getItem("mb-lang"); } catch (e) {}
    if (l && STR[l]) return l;
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return STR[nav] ? nav : "en";
  }

  function speak(text, code) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = code;
      var voices = window.speechSynthesis.getVoices() || [];
      var want = code.slice(0, 2).toLowerCase();
      for (var i = 0; i < voices.length; i++) {
        if ((voices[i].lang || "").toLowerCase().indexOf(want) === 0) { u.voice = voices[i]; break; }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function build() {
    if (document.getElementById("pv-welcome")) return;
    var L = STR[langKey()];
    var styleEl = document.createElement("style");
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);

    var root = document.createElement("div");
    root.id = "pv-welcome";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", L.h);

    var back = document.createElement("div");
    back.className = "pv-w-back";
    root.appendChild(back);

    var card = document.createElement("div");
    card.className = "pv-w-card";
    if (L.rtl) card.setAttribute("dir", "rtl");

    var x = document.createElement("button");
    x.type = "button";
    x.className = "pv-w-x";
    x.setAttribute("aria-label", "Close");
    x.textContent = "✕";
    card.appendChild(x);

    var logo = document.createElement("div");
    logo.className = "pv-w-logo";
    logo.innerHTML = '<div class="pv-w-ring"></div><div class="pv-w-core">' + LOGO + "</div>";
    card.appendChild(logo);

    var h = document.createElement("h2");
    h.textContent = L.h;
    card.appendChild(h);

    var tag = document.createElement("p");
    tag.className = "pv-w-tag";
    tag.textContent = L.t;
    card.appendChild(tag);

    var sub = document.createElement("p");
    sub.className = "pv-w-sub";
    sub.textContent = L.s;
    card.appendChild(sub);

    var chips = document.createElement("div");
    chips.className = "pv-w-chips";
    CHIPS.forEach(function (c) {
      var a = document.createElement("a");
      a.className = "pv-w-chip";
      a.href = c[2];
      a.textContent = c[0] + " " + c[1];
      a.addEventListener("click", function () { speak(L.speak, L.code); close(); });
      chips.appendChild(a);
    });
    card.appendChild(chips);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pv-w-btn";
    btn.textContent = L.b;
    btn.addEventListener("click", function () { speak(L.speak, L.code); close(); });
    card.appendChild(btn);

    root.appendChild(card);
    document.body.appendChild(root);
    document.documentElement.style.overflow = "hidden";

    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey, true);
      if (root.parentNode) root.parentNode.removeChild(root);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    x.addEventListener("click", close);
    back.addEventListener("click", close);
    document.addEventListener("keydown", onKey, true);
    setTimeout(function () { try { btn.focus(); } catch (e) {} }, 80);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
