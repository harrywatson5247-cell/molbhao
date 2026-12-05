/* MolBhao Assistant — floating chat helper with voice in/out.
   Static + rule-based: no backend, no API keys. Prices come ONLY from
   assistant-data.js (generated from the site's checked catalogue data).
   The brain (pvaBrain) is pure and DOM-free so it can be unit-tested in Node. */
(function () {
  "use strict";

  /* ================= pure brain (no DOM) ================= */

  var PVA_SITES = [
    ["Amazon", function (q) { return "https://www.amazon.com/s?k=" + encodeURIComponent(q); }],
    ["Walmart", function (q) { return "https://www.walmart.com/search?q=" + encodeURIComponent(q); }],
    ["eBay", function (q) { return "https://www.ebay.com/sch/i.html?_nkw=" + encodeURIComponent(q); }],
    ["Target", function (q) { return "https://www.target.com/s?searchTerm=" + encodeURIComponent(q); }],
    ["AliExpress", function (q) { return "https://www.aliexpress.com/wholesale?SearchText=" + encodeURIComponent(q); }],
    ["Daraz", function (q) { return "https://www.daraz.pk/catalog/?q=" + encodeURIComponent(q); }]
  ];

  function pvaEsc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pvaPriceNum(p) {
    var n = parseFloat(String(p || "").replace(/[^0-9.]/g, ""));
    return isNaN(n) ? null : n;
  }
  function pvaStem(t) { return t.length > 3 && /s$/.test(t) ? t.slice(0, -1) : t; }
  function pvaTokens(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(function (t) { return t.length >= 2; }).map(pvaStem);
  }
  var PVA_STOP = { price: 1, prices: 1, of: 1, the: 1, a: 1, an: 1, ki: 1, ka: 1, ke: 1, hai: 1, hain: 1,
    kitna: 1, kitni: 1, kitne: 1, mujhe: 1, show: 1, dikhao: 1, me: 1, for: 1, in: 1, on: 1, what: 1,
    is: 1, cost: 1, much: 1, how: 1, chahiye: 1, wala: 1, wali: 1, and: 1, or: 1, to: 1, do: 1, you: 1,
    have: 1, any: 1, batao: 1, bata: 1, ye: 1, yeh: 1, wo: 1, please: 1, plz: 1, tell: 1, give: 1,
    get: 1, find: 1, search: 1, dhundo: 1, dhoond: 1, lao: 1, best: 1 };
  function pvaQueryTokens(s) {
    return pvaTokens(s).filter(function (t) { return !PVA_STOP[t]; });
  }
  /* Reply-language detection — from the visitor's ACTUAL words, not just the
     site setting: (a) Urdu/Arabic script anywhere → "ur-rom" (the assistant
     NEVER writes Urdu script; Roman Urdu is the reply); (b) Roman Urdu
     signal words → "ur-rom"; (c) otherwise the site language when the brain
     has templates for it (en/ur-rom), else English. */
  var PVA_ROM_STRONG = ["ka", "ki", "ke", "hai", "hain", "kya", "mujhe", "dikhao", "dikha", "chahiye",
    "sasta", "sasti", "saste", "batao", "bata", "kholo", "khol", "kitna", "kitni", "kitne", "kahan",
    "kidhar", "wala", "wali", "wale", "cheez", "pooch", "poocho", "dhundo", "dhoond", "konsa", "konsi",
    "kaise", "kyun", "mehnga", "mehngi", "acha", "kharid", "khareed"];
  var PVA_ROM_WEAK = ["mein", "main", "mera", "meri", "aur", "bhi", "yeh", "wo", "se", "par", "ko",
    "ne", "tha", "thi", "ho", "gaya", "lekin", "abhi", "kuch", "raha", "rahi"];
  function pvaDetectLang(rawInput, siteLang) {
    var s = String(rawInput || "");
    if (/[\u0600-\u06FF]/.test(s)) return "ur-rom";
    var toks = s.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/);
    var strong = 0, weak = 0;
    for (var i = 0; i < toks.length; i++) {
      if (PVA_ROM_STRONG.indexOf(toks[i]) >= 0) strong++;
      else if (PVA_ROM_WEAK.indexOf(toks[i]) >= 0) weak++;
    }
    if (strong >= 1 || weak >= 2) return "ur-rom";
    if (siteLang === "ur-rom" || siteLang === "en") return siteLang;
    return "en";
  }

  var PVA_CAT_KEYS = [
    ["electronics", ["electronic", "earbud", "headphone", "tablet", "speaker", "gadget", "audio"]],
    ["smartphones", ["smartphone", "phone", "mobile", "iphone", "cellphone"]],
    ["laptops", ["laptop", "notebook"]],
    ["computers", ["computer", "desktop", "monitor"]],
    ["tvs", ["tv", "television"]],
    ["home-appliances", ["appliance", "fryer", "vacuum"]],
    ["fashion", ["fashion", "handbag"]],
    ["shoes", ["shoe", "sneaker", "boot", "jootay", "juta", "pump"]],
    ["gaming", ["gaming", "game", "console", "controller", "nintendo", "ps5", "headset"]],
    ["home-kitchen", ["kitchen", "cookware", "blender", "espresso", "coffee"]],
    ["beauty", ["beauty", "skincare", "makeup", "cosmetic", "dryer"]],
    ["watches", ["watch", "smartwatch", "ghadi"]],
    ["clothing", ["clothing", "clothe", "dres", "jacket", "shirt", "coat", "kapre", "kapra", "liba"]],
    ["eyewear", ["eyewear", "glasse", "sunglasse", "eyeglasse", "spectacle", "chashma", "chashme", "aink"]],
    ["jewellery", ["jewellery", "jewelry", "necklace", "pendant", "bracelet", "earring", "zewar", "zevar"]],
    ["toys", ["toy", "lego", "khilonay", "khilona", "khel"]],
    ["sports", ["sport", "fitnes", "yoga", "dumbbell", "gym", "exercise", "khelkood", "warzish"]],
    ["baby", ["baby", "babie", "stroller", "crib", "nursery", "infant", "bacha", "bachay", "bachon"]],
    ["perfumes", ["perfume", "perfumes", "cologne", "fragrance", "attar", "khushbu", "khushboo"]],
    ["pets", ["pets", "pet", "dog", "cat", "dogs", "cats", "kutta", "billi", "janwar"]],
    ["digital", ["digital", "gift", "card", "giftcard", "software", "ebook", "e-book", "licence", "license", "antivirus", "roblox", "steam"]]
  ];
  function pvaFindCategory(DATA, qtoks) {
    for (var i = 0; i < PVA_CAT_KEYS.length; i++) {
      var keys = PVA_CAT_KEYS[i][1];
      for (var j = 0; j < qtoks.length; j++) {
        if (keys.indexOf(qtoks[j]) >= 0) {
          for (var k = 0; k < DATA.categories.length; k++)
            if (DATA.categories[k].slug === PVA_CAT_KEYS[i][0]) return DATA.categories[k];
        }
      }
    }
    return null;
  }
  function pvaCatKeyList(slug) {
    for (var i = 0; i < PVA_CAT_KEYS.length; i++)
      if (PVA_CAT_KEYS[i][0] === slug) return PVA_CAT_KEYS[i][1];
    return [];
  }
  /* Input-only comprehension for Urdu script: the Latin tokenizer drops
     Urdu script, so a category ask typed in Urdu script is routed with this
     small head-word list. Output is NEVER Urdu script — pvaDetectLang maps
     such input to Roman Urdu replies. */
  var PVA_UR_HEADWORDS = [
    ["smartphones", ["موبائل", "فون"]],
    ["laptops", ["لیپ ٹاپ", "لیپٹاپ"]],
    ["tvs", ["ٹی وی", "ٹیلی ویژن"]],
    ["watches", ["گھڑی", "گھڑیاں"]],
    ["shoes", ["جوتے", "جوتا", "جوتوں"]],
    ["electronics", ["الیکٹرانکس", "ہیڈفون", "ایئربڈ", "اسپیکر"]],
    ["computers", ["کمپیوٹر"]],
    ["gaming", ["گیمنگ", "گیم", "کنسول"]],
    ["home-appliances", ["فرائر", "ویکیوم"]],
    ["home-kitchen", ["کچن", "بلینڈر"]],
    ["beauty", ["میک اپ"]],
    ["fashion", ["فیشن", "ہینڈ بیگ"]],
    ["clothing", ["کپڑے", "لباس"]],
    ["eyewear", ["چشمہ", "عینک"]],
    ["jewellery", ["زیور", "زیورات"]],
    ["toys", ["کھلونے", "کھلونا", "لیگو"]],
    ["sports", ["ورزش", "یوگا"]],
    ["baby", ["بچہ", "بچے"]],
    ["perfumes", ["عطر", "پرفیوم", "خوشبو"]],
    ["pets", ["پالتو", "کتا", "بلی"]]
  ];
  function pvaFindCategoryUrdu(DATA, raw) {
    var s = String(raw || "");
    for (var i = 0; i < PVA_UR_HEADWORDS.length; i++) {
      var keys = PVA_UR_HEADWORDS[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (s.indexOf(keys[j]) >= 0) {
          for (var k = 0; k < DATA.categories.length; k++)
            if (DATA.categories[k].slug === PVA_UR_HEADWORDS[i][0]) return DATA.categories[k];
        }
      }
    }
    return null;
  }
  function pvaCatProducts(DATA, cat) {
    return DATA.products.filter(function (p) { return p.cp === cat.path; });
  }
  function pvaTypePool(DATA, qtoks) {
    /* products whose name/query tokens cover ALL query content tokens (min 1 strong hit) */
    var pool = DATA.products.filter(function (p) {
      var set = pvaTokens(p.n + " " + p.q);
      return qtoks.some(function (t) { return set.indexOf(t) >= 0; });
    });
    return pool;
  }
  function pvaScore(p, qtoks, rawNorm, catPath) {
    var nT = pvaTokens(p.n), qT = pvaTokens(p.q), cT = pvaTokens(p.c);
    var s = 0;
    qtoks.forEach(function (t) {
      if (qT.indexOf(t) >= 0) s += 2;
      else if (nT.indexOf(t) >= 0) s += 1.5;
      else if (cT.indexOf(t) >= 0) s += 0.5;
      else if (t.length >= 4) {
        /* prefix hit: "watch" matching "watch8", "galaxy" style partials */
        var all = qT.concat(nT);
        for (var i = 0; i < all.length; i++) if (all[i].indexOf(t) === 0) { s += 1; break; }
      }
    });
    if (rawNorm && rawNorm.indexOf(String(p.q).toLowerCase()) >= 0) s += 3;
    if (catPath && p.cp === catPath) s += 1;
    return s;
  }
  function pvaBestProducts(DATA, qtoks, rawNorm, catPath) {
    var scored = DATA.products.map(function (p) { return { p: p, s: pvaScore(p, qtoks, rawNorm, catPath) }; })
      .filter(function (x) { return x.s >= 2; })
      .sort(function (a, b) { return b.s - a.s; });
    return scored;
  }
  function pvaCardHTML(p, DATA) {
    return '<div class="pva-card"><div class="pva-card-name">' + pvaEsc(p.n) + '</div>' +
      '<div class="pva-card-meta"><span class="pva-card-price">' + pvaEsc(p.p) + '</span> at ' +
      pvaEsc(p.m) + ' · Listed price · checked ' + pvaEsc(p.d || DATA.checked) + '</div>' +
      '<div class="pva-card-btns"><a class="pva-btn" href="' + pvaEsc(p.u) + '" target="_blank" rel="noopener">View Deal →</a>' +
      '<button type="button" class="pva-btn ghost pva-cmp" data-q="' + pvaEsc(p.q) + '" data-m="' +
      pvaEsc(p.m) + '" data-p="' + pvaEsc(p.p) + '" data-u="' + pvaEsc(p.u) + '"' +
      (p.o ? ' data-o="' + pvaEsc(JSON.stringify(p.o)) + '"' : '') +
      (p.d ? ' data-d="' + pvaEsc(p.d) + '"' : '') + '>Compare</button></div></div>';
  }
  function pvaCatBtnHTML(cat) {
    return '<div class="pva-card-btns"><a class="pva-btn" href="' + pvaEsc(cat.path) + '" data-pva-root="' +
      pvaEsc(cat.path) + '">View all ' + pvaEsc(cat.title) + ' products →</a></div>';
  }
  function pvaListedOf(p) { return { m: p.m, p: p.p, u: p.u, o: p.o || null, d: p.d || null }; }
  function pvaCheapestParts(p) {
    if (!p.o || !p.o.length) return null;
    var all = [{ m: p.m, p: p.p }].concat(p.o);
    var best = all[0];
    for (var i = 1; i < all.length; i++)
      if (pvaPriceNum(all[i].p) < pvaPriceNum(best.p)) best = all[i];
    return {
      en: " Cheapest: " + best.p + " at " + best.m + " — " + all.length + " stores have it.",
      rom: " Sab se sasta: " + best.m + " par " + best.p + " — kul " + all.length + " stores par hai."
    };
  }

  /* Knowledge base — wording mirrors the site's FAQ / legal / service pages. */
  function pvaKB(rom) {
    return {
      howtobuy: rom ?
        "Order karna simple hai: product par View Deal ya Compare dabayein, phir store ki website (Amazon, Walmart, eBay, Target, AliExpress ya Daraz) par ja kar wahin checkout karein. Payment, delivery aur returns sab usi store ke zimme hain — MolBhao aap ke paisay kabhi nahi leta." :
        "Buying is simple: tap View Deal or Compare on a product, then finish checkout on the store's own website (Amazon, Walmart, eBay, Target, AliExpress or Daraz). Payment, delivery and returns are all handled by that store — MolBhao never touches your money.",
      payment: rom ?
        "Payment, delivery aur returns us store ke rules se hote hain jahan se aap khareedte hain. Daraz aur AliExpress Pakistan deliver karte hain (Daraz par cash on delivery bhi hai); Walmart aur Target sirf US mein deliver karte hain." :
        "Payment, delivery and returns follow the rules of the store you buy from. Daraz and AliExpress deliver to Pakistan (Daraz also offers cash on delivery); Walmart and Target deliver within the US only.",
      listed: rom ?
        "'Listed price' ka matlab hai: ye price merchant ki apni catalogue se li gayi hai aur saath mein woh date bhi likhi hai jis din hum ne check ki thi. Prices badalti rehti hain, is liye baaki stores ke liye hum live-price link dete hain — hum sirf wahi price chhapte hain jo hum ne khud check ki ho." :
        "A listed price is the price from the merchant's own catalogue, printed with the date we checked it. Prices change all the time, so for the other stores we link straight to their live price — we only print a price we have actually checked.",
      orderforme: rom ?
        "Order-For-Me Pakistan ke liye hai: card nahi hai ya account banana mushkil lagta hai, to product ka link bhejein. Hum pehle total confirm karenge (product price + delivery + chhoti fixed service fee), aap JazzCash, Easypaisa ya bank transfer se advance bhejein, aur order hum place kar denge — product seedha aap ke address par ayega. Filhaal sirf Daraz aur AliExpress orders ho rahe hain; Amazon US filhaal nahi (shipping + customs bohat zyada padta hai)." :
        "Order-For-Me is our Pakistan service: no card, or don't want to make an account? Send us the product link. We confirm the total first (product price + delivery + a small fixed service fee), you pay in advance by JazzCash, Easypaisa or bank transfer, and we place the order — it delivers straight to your address. Right now it covers Daraz and AliExpress orders only.",
      sell: rom ?
        "Sell on MolBhao par seller applications khuli hain — Sell page par form bhar dein. Seller accounts abhi launch ho rahe hain (launching soon); account live hote hi aap ki dukaan bhi live kar di jayegi." :
        "Seller applications are open on the Sell page — fill in the form there. Seller accounts are launching soon; once your account goes live, your shop goes live with it.",
      free: rom ?
        "Ji haan, MolBhao bilkul free hai — search, price comparison aur saare tools free hain, aur account ki bhi koi zaroorat nahi." :
        "Yes — MolBhao is completely free. Searching, comparing prices and every tool on the site are free, and no account is needed.",
      stores: rom ?
        "Hum 6 stores compare karte hain: Amazon, Walmart, eBay, Target, AliExpress aur Daraz." :
        "We compare 6 stores: Amazon, Walmart, eBay, Target, AliExpress and Daraz.",
      earn: rom ?
        "Jab aap MolBhao se click karke kisi store se khareedte hain, to store humein chhota sa commission de sakta hai — aap ko koi extra cost nahi padta. Yahi affiliate commission comparison ko free rakhta hai." :
        "When you buy from a store after clicking through from MolBhao, the store may pay us a small commission — at no extra cost to you. That affiliate commission is what keeps comparing free.",
      whatis: rom ?
        "MolBhao ek free price-comparison site hai. Ek dafa search karein — aap ko ek checked listed price aur usi product ki 6 stores par live-price links mil jati hain, taake aaj ka sab se sasta option chun sakein. Main is site ka rule-based assistant hoon — prices sirf site ke checked data se deta hoon." :
        "MolBhao is a free price-comparison site. Search once and you get one checked listed price plus live-price links for the same product at 6 stores, so you can buy from whichever is cheapest today. I am this site's rule-based assistant — I answer only from the site's checked data.",
      contact: rom ?
        "Hum se rabta Contact page se ho sakta hai — neeche link de raha hoon." :
        "You can reach us through the Contact page — link below.",
      tools: rom ?
        "MolBhao par free tools bhi hain — image compressor, image resizer, image converter, JPG to PDF, PDF merge aur PDF split. Ye tools 100% aap ke browser mein chalte hain; files aap ke device se bahar nahi jatin." :
        "MolBhao also has free tools — image compressor, image resizer, image converter, JPG to PDF, PDF merge and PDF split. They run 100% in your browser; your files never leave your device.",
      thanks: rom ? "Khushi hui madad karke! Kuch aur chahiye to bas pooch lein." :
        "Happy to help! Ask me anything else — a price, the cheapest option, or how ordering works."
    };
  }

  function pvaKB3(lang) {
    return pvaKB(lang === "ur-rom");
  }

  function pvaBrain(DATA, rawInput, siteLang) {
    var raw = String(rawInput || "").trim();
    var q = raw.toLowerCase();
    var lang = pvaDetectLang(raw, siteLang);
    var KB = pvaKB3(lang);
    var qtoks = pvaQueryTokens(q);
    /* pick a template string in the reply language: tt(english, romanUrdu) */
    function tt(en, rom) { return lang === "ur-rom" ? rom : en; }
    var out = { say: "", html: "", compare: null, nav: null, lang: lang };
    function done(say, html, compare) { out.say = say; out.html = html || pvaEsc(say); out.compare = compare || null; return out; }
    function doneNav(say, html, nav) { out.nav = nav; return done(say, html, null); }

    if (!raw) return done(tt("Type or say something — for example a product name.",
      "Kuch likhein ya bol dein — masalan kisi product ka naam."), null, null);

    /* greetings */
    if ((/^(hi|hii+|hello|hey|salam|aoa|assalam|namaste)\b/.test(q) && q.length < 30) ||
        (/^(سلام|السلام)/.test(raw) && raw.length < 30)) {
      return done(tt("Hello! I am the MolBhao Assistant. Ask me any product's price, find the cheapest option, or ask how ordering works — type, or tap the mic and speak.",
        "Assalam-o-Alaikum! Main MolBhao Assistant hoon. Kisi product ki price poochein, sab se sasta option dhoondhein, ya order ka tareeqa — type karein ya mic dabaa kar bol dein."),
        null, null);
    }
    if (/\b(thank|shukria|shukriya|thanks)\b/.test(q) || /شکریہ/.test(raw)) return done(KB.thanks, null, null);

    var hasPriceWord = /\b(price|prices|rate|cost|kitna|kitni|kitne|daam)\b/.test(q) || /قیمت/.test(raw);
    var wantCompare = /\b(compare|muqabla|comparison)\b/.test(q) || /موازنہ/.test(raw);
    var cat = pvaFindCategory(DATA, qtoks);
    if (!cat) cat = pvaFindCategoryUrdu(DATA, raw);
    /* bareCat: the query is JUST a category name (every content token is one
       of the category's own keywords/title, or an Urdu-script name) */
    var bareCat = false;
    if (cat) {
      if (qtoks.length === 0) bareCat = true;
      else {
        var keyList = pvaCatKeyList(cat.slug).concat(pvaTokens(cat.title));
        bareCat = qtoks.every(function (t) { return keyList.indexOf(t) >= 0; });
      }
    }

    /* superlatives: cheapest / most expensive */
    var cheap = /\b(cheapest|sasta|sasti|saste|lowest|kam se kam)\b/.test(q) || /سست/.test(raw);
    var pricey = (/\b(most expensive|mehnga|mehngi|highest|expensive)\b/.test(q) || /مہنگ/.test(raw)) && !cheap;
    if ((cheap || pricey) && !/\border\b/.test(q)) {
      var pool = pvaTypePool(DATA, qtoks);
      var poolLabel = null;
      if (cat && pool.length) {
        var inCat = pool.filter(function (p) { return p.cp === cat.path; });
        if (inCat.length) { pool = inCat; poolLabel = cat.title; }
      }
      if (!pool.length && cat) { pool = pvaCatProducts(DATA, cat); poolLabel = cat.title; }
      if (!pool.length) pool = DATA.products.slice();
      var priced = pool.filter(function (p) { return pvaPriceNum(p.p) != null; })
        .sort(function (a, b) { return pvaPriceNum(a.p) - pvaPriceNum(b.p); });
      if (priced.length) {
        var pick = cheap ? priced[0] : priced[priced.length - 1];
        var where = poolLabel ? " (" + poolLabel + ")" : "";
        var say = (cheap ? tt("The cheapest", "Sab se sasta") : tt("The most expensive", "Sab se mehnga")) +
          where + ": " + pick.n + " — " + pick.p + " at " + pick.m +
          tt(" (listed price, checked " + (pick.d || DATA.checked) + ").", " (listed price, checked " + (pick.d || DATA.checked) + ").");
        return done(say, pvaEsc(say) + pvaCardHTML(pick, DATA), null);
      }
    }

    /* budget: "laptop under $800", "500 tak" */
    var budget = null;
    var bm = q.match(/(?:under|below|less than|max|budget|upto|up to|andar)\s*\$?\s*([\d,]+)/) ||
             q.match(/\$?\s*([\d,]+)\s*(?:tak|ke andar|se kam)/) ||
             raw.match(/([\d,]+)\s*کے اندر/) || raw.match(/انڈر\s*\$?\s*([\d,]+)/);
    if (bm) budget = parseFloat(bm[1].replace(/,/g, ""));
    if (budget != null && budget > 0) {
      var bpool = pvaTypePool(DATA, qtoks);
      if (cat) {
        var bc = bpool.filter(function (p) { return p.cp === cat.path; });
        if (bc.length) bpool = bc; else if (!bpool.length) bpool = pvaCatProducts(DATA, cat);
      }
      var within = bpool.filter(function (p) { var n = pvaPriceNum(p.p); return n != null && n <= budget; })
        .sort(function (a, b) { return pvaPriceNum(a.p) - pvaPriceNum(b.p); }).slice(0, 5);
      if (within.length) {
        var sayB = within.length + tt(" products found under $" + budget + ". Cheapest: ",
          " products $" + budget + " ke andar mile. Sab se sasta: ") + within[0].n + " — " + within[0].p +
          " at " + within[0].m + ".";
        var htmlB = pvaEsc(sayB) + within.map(function (p) { return pvaCardHTML(p, DATA); }).join("");
        return done(sayB, htmlB, null);
      }
      return done(tt("Sorry, no listed product found under $" + budget + " right now. Try a slightly higher budget, or name a category.",
        "Maaf karein, $" + budget + " ke andar is waqt koi listed product nahi mila. Budget thora barha kar dobara koshish karein, ya kisi category ka naam likhein."), null, null);
    }

    /* KB intents */
    if (/\border for me\b|order-for-me|mere liye order|order kar do|order kr do/.test(q) || /میرے لیے آرڈر|آرڈر کر دو/.test(raw))
      return done(KB.orderforme, pvaEsc(KB.orderforme) +
        '<div class="pva-card-btns"><a class="pva-btn" href="store/order-for-me/" data-pva-root="store/order-for-me/">Order-For-Me page kholein →</a></div>', null);
    if (/\b(sell|seller|bechna|bech|dukaan|shop khol)\b/.test(q))
      return done(KB.sell, pvaEsc(KB.sell) +
        '<div class="pva-card-btns"><a class="pva-btn" href="store/sell/" data-pva-root="store/sell/">Sell on MolBhao →</a></div>', null);
    if (/\b(payment|pay|delivery|deliver|shipping|ship|return|refund|cash on delivery|cod)\b/.test(q) ||
        /(paisay|paisay|delivery|wapsii|wapsi)/.test(q) || /ڈیلیوری|ادائیگی|شپنگ|ریٹرن|ریفنڈ/.test(raw))
      return done(KB.payment, null, null);
    if (/listed price|live price|checked/.test(q) || /(listed|live) (price|rate)/.test(q))
      return done(KB.listed, null, null);
    if (/\b(how|kaise|tareeqa|tarika)\b.*\b(order|buy|kharid|order kar)\b/.test(q) || /\b(order|buy|kharidna|kharid)\b/.test(q) && /\b(how|kaise)\b/.test(q) ||
        /order kaise|kharidna hai|kharidna ha|buy karna/.test(q) || q === "order" || /\bhow to order\b/.test(q) || /\bhow do i buy\b/.test(q) ||
        (/آرڈر/.test(raw) && /کیسے|طریقہ/.test(raw)))
      return done(KB.howtobuy, null, null);
    if ((/\b(free|muft)\b/.test(q) && /\b(molbhao|pricevista|site|ye|is|it)\b/.test(q)) || q.indexOf("is molbhao free") >= 0 || q.indexOf("is pricevista free") >= 0 || /مفت/.test(raw))
      return done(KB.free, null, null);
    if (/which stores|kaun se store|konsay store|kon se store|stores (do|are)|stores? compared/.test(q) || /اسٹور/.test(raw))
      return done(KB.stores, null, null);
    if (/earn|commission|make money|paisa kaise|kamate|kamata/.test(q) && /molbhao|pricevista|site|you|tum/.test(q))
      return done(KB.earn, null, null);
    if (/what is molbhao|what is pricevista|molbhao kya|pricevista kya|who are you|tum kaun|tum kon|your name|tumhara naam/.test(q))
      return done(KB.whatis, null, null);
    if (/\b(contact|rabta|email)\b/.test(q) || /رابطہ/.test(raw))
      return done(KB.contact, pvaEsc(KB.contact) +
        '<div class="pva-card-btns"><a class="pva-btn" href="contact/" data-pva-root="contact/">Contact page →</a></div>', null);
    if (/\b(pdf|image|compress|resize|convert|merge|split)\b/.test(q) && /\b(tool|tools)\b/.test(q))
      return done(KB.tools, null, null);
    if (/\b(help|madad)\b/.test(q) || q === "?" || /مدد/.test(raw))
      return done(tt("I can: tell you any product's listed price, find the cheapest or under-budget products in a category, build a 6-store price comparison, and answer questions about ordering, delivery, Order-For-Me and selling. Just type or say your question.",
        "Main ye kar sakta hoon: kisi product ki price batana, kisi category mein sab se sasta ya budget ke andar products dhoondhna, 6 stores ki price comparison banana, aur order, delivery, Order-For-Me ya Sell ke sawalon ke jawab. Bas apna sawal likhein ya bol dein."), null, null);

    /* ---- category / product answers, with navigation (Fix 1) ----
       Naming a category or a product OPENS its interface: the brain returns
       a nav payload {path, show}; the UI speaks a short confirmation in the
       reply language, then navigates (or scroll-highlights when already on
       that category page). The full chat answer is rendered first either way.
       Pure information asks (price, cheapest, budget, KB) never navigate. */
    var scored = pvaBestProducts(DATA, qtoks, q, cat ? cat.path : null);
    var strongProd = scored.length && scored[0].s >= 3;
    var showWord = /\b(show|open|browse|list|dekhna|dikhao|khol|kholo)\b/.test(q) || /دکھا|کھول/.test(raw);

    function catNavAnswer(catObj) {
      var cps = pvaCatProducts(DATA, catObj).filter(function (p) { return pvaPriceNum(p.p) != null; })
        .sort(function (a, b) { return pvaPriceNum(a.p) - pvaPriceNum(b.p); });
      var cheapestBit = cps.length ? cps[0].n + " — " + cps[0].p + " at " + cps[0].m + "." : "";
      var summary = tt(catObj.title + " has " + cps.length + " products listed. Cheapest: ",
          catObj.title + " mein " + cps.length + " products hain. Sab se sasta: ") + cheapestBit;
      var confirm = tt("Opening " + catObj.title + " — " + cps.length + " products. Cheapest: " + cheapestBit,
          catObj.title + " ki category khol raha hoon — " + cps.length + " products hain. Sab se sasta: " + cheapestBit);
      return doneNav(confirm, pvaEsc(summary) + pvaCatBtnHTML(catObj), { path: catObj.path, show: null });
    }

    /* bare category name → open the category page */
    if (cat && bareCat && !hasPriceWord && !wantCompare) return catNavAnswer(cat);

    /* specific product named with a show/open ask, or as a bare name → open
       its category page with that product highlighted (?show=) */
    if (strongProd && !hasPriceWord && !wantCompare && (showWord || (qtoks.length >= 1 && qtoks.length <= 4))) {
      var np = scored[0].p;
      var priceLineN = np.n + " — " + np.p + " at " + np.m +
        tt(" (listed price, checked " + (np.d || DATA.checked) + ").", " (listed price, checked " + (np.d || DATA.checked) + ").");
      var confirmN = np.n + " — " + np.p + " at " + np.m + tt(". Opening it for you…",
        ". Isko khol raha hoon…");
      return doneNav(confirmN, pvaEsc(priceLineN) + pvaCardHTML(np, DATA), { path: np.cp, show: np.q });
    }

    /* category named WITH a price ask but no specific product → cheapest in
       that category, in chat (no navigation) */
    if (cat && hasPriceWord && !strongProd) {
      var cpsP = pvaCatProducts(DATA, cat).filter(function (p) { return pvaPriceNum(p.p) != null; })
        .sort(function (a, b) { return pvaPriceNum(a.p) - pvaPriceNum(b.p); });
      if (cpsP.length) {
        var sayCP = tt("Cheapest listed in " + cat.title + ": ", cat.title + " mein sab se sasta listed: ") + cpsP[0].n + " — " + cpsP[0].p + " at " + cpsP[0].m + "." +
          tt(" Say a product name for its exact price.", " Kisi product ka naam lein to us ki exact price dunga.");
        return done(sayCP, pvaEsc(sayCP) + pvaCardHTML(cpsP[0], DATA), null);
      }
    }

    /* category + show word (not a bare name) → open the category page */
    if (cat && showWord && !hasPriceWord && !wantCompare) return catNavAnswer(cat);

    /* product price lookup / compare — stays in chat */
    if (scored.length && (hasPriceWord || wantCompare || scored[0].s >= 3)) {
      var top = scored[0];
      if (scored.length > 1 && scored[1].s >= top.s * 0.85 && scored[1].p !== top.p) {
        var say2 = tt("Two close matches found: ", "Do qareebi products mile: ") +
          top.p.n + " — " + top.p.p + " at " + top.p.m + tt("; and ", "; aur ") +
          scored[1].p.n + " — " + scored[1].p.p + " at " + scored[1].p.m + ".";
        return done(say2, pvaEsc(say2) + pvaCardHTML(top.p, DATA) + pvaCardHTML(scored[1].p, DATA),
          wantCompare ? { q: top.p.q, listed: pvaListedOf(top.p) } : null);
      }
      var cpParts = pvaCheapestParts(top.p);
      var sayP = top.p.n + " — " + top.p.p + " at " + top.p.m +
        tt(" (listed price, checked " + (top.p.d || DATA.checked) + ").", " (listed price, checked " + (top.p.d || DATA.checked) + ").") +
        (cpParts ? tt(cpParts.en, cpParts.rom) : "") +
        (wantCompare ? tt(" Here is the 6-store comparison below.", " Neeche 6 stores ki comparison de raha hoon.") : "");
      return done(sayP, pvaEsc(sayP) + pvaCardHTML(top.p, DATA),
        wantCompare ? { q: top.p.q, listed: pvaListedOf(top.p) } : null);
    }

    /* fallback: honest + compare for their words */
    var sayF = tt("I couldn't find an answer to that in the site's data — here is its price comparison instead:",
      "Main is ka jawab data mein nahi dhoond paya — ye raha is ki price comparison:");
    return done(sayF, pvaEsc(sayF), { q: raw, listed: null });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { brain: pvaBrain, sites: PVA_SITES, detectLang: pvaDetectLang };
  }
  if (typeof document === "undefined") return;

  /* ================= browser UI ================= */

  var BASE = (typeof window.PVA_BASE === "string") ? window.PVA_BASE : "";
  var DATA = (typeof window.PVA_DATA !== "undefined") ? window.PVA_DATA :
             (typeof PVA_DATA !== "undefined" ? PVA_DATA : null);

  var LANGMAP = { en: "en-US", "ur-rom": "en-US", ar: "ar-SA", es: "es-ES", hi: "hi-IN", fr: "fr-FR",
                  de: "de-DE", pt: "pt-PT", ru: "ru-RU", id: "id-ID" };
  function siteLangKey() {
    var l = null;
    try { l = localStorage.getItem("mb-lang"); } catch (e) {}
    if (l && LANGMAP[l]) return l;
    var nav = (document.documentElement.lang || navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGMAP[nav] ? nav : "en";
  }
  function siteLangCode() {
    return LANGMAP[siteLangKey()] || "en-US";
  }

  /* Welcome message on first open — in the site's current language (the
     lang.js selection, which auto-detects the visitor's browser language). */
  var WELCOME = {
    en: "Welcome to MolBhao! I can help you shop — ask me a price, find the cheapest product, or say a category. Type, or tap 🎤 and speak.",
    "ur-rom": "Welcome to MolBhao! Main aap ki shopping mein madad kar sakta hoon — price poochho, sab se sasta product dhoondho, ya category ka naam lo. Type karo, ya 🎤 dabaa kar bol do.",
    ar: "مرحباً بك في MolBhao! يمكنني مساعدتك في التسوق — اسألني عن سعر أي منتج، أو ابحث عن الأرخص، أو اذكر فئة. اكتب أو اضغط 🎤 وتحدث.",
    es: "¡Bienvenido a MolBhao! Puedo ayudarte a comprar: pregúntame un precio, encuentra el producto más barato o di una categoría. Escribe o toca 🎤 y habla.",
    hi: "MolBhao में आपका स्वागत है! मैं आपकी खरीदारी में मदद कर सकता हूँ — किसी उत्पाद की कीमत पूछें, सबसे सस्ता उत्पाद खोजें, या कोई श्रेणी बताएं। लिखें, या 🎤 दबाकर बोलें।",
    fr: "Bienvenue sur MolBhao ! Je peux vous aider à acheter : demandez-moi un prix, trouvez le produit le moins cher ou dites une catégorie. Écrivez, ou touchez 🎤 et parlez.",
    de: "Willkommen bei MolBhao! Ich helfe Ihnen beim Einkaufen — fragen Sie mich nach einem Preis, finden Sie das günstigste Produkt oder nennen Sie eine Kategorie. Tippen Sie, oder tippen Sie auf 🎤 und sprechen Sie.",
    pt: "Bem-vindo à MolBhao! Posso ajudar nas suas compras — pergunte-me um preço, encontre o produto mais barato ou diga uma categoria. Escreva, ou toque em 🎤 e fale.",
    ru: "Добро пожаловать в MolBhao! Я помогу с покупками — спросите цену товара, найдите самый дешёвый вариант или назовите категорию. Напишите или нажмите 🎤 и говорите.",
    id: "Selamat datang di MolBhao! Saya bisa membantu Anda berbelanja — tanyakan harga produk, temukan produk termurah, atau sebutkan kategori. Ketik, atau ketuk 🎤 dan bicara."
  };

  /* Suggestion chips: [label shown, query sent to the brain]. The brain
     understands English and Roman Urdu, so non-English labels send the
     equivalent Roman Urdu / English query. */
  var CHIPSETS = {
    en: [["Cheapest earbuds?", "Cheapest earbuds?"], ["Show me shoes", "Show me shoes"],
         ["How do I order?", "How do I order?"], ["Compare Samsung phone prices", "Compare Samsung phone prices"]],
    "ur-rom": [["Sab se saste earbuds?", "Sab se saste earbuds?"], ["Shoes dikhao", "Shoes dikhao"],
         ["Order kaise karoon?", "Order kaise karoon?"], ["Samsung phone ki prices compare karein", "Samsung phone ki prices compare karein"]]
  };

  var CSS = [
    ".pva-panel{position:fixed;right:18px;bottom:88px;z-index:9999;width:min(384px,94vw);height:min(580px,80vh);max-height:calc(100dvh - 96px);display:none;flex-direction:column;background:#F7F7F8;border:1px solid #E7E7EE;border-radius:18px;box-shadow:0 24px 60px rgba(10,22,51,.28),0 4px 14px rgba(16,16,40,.10);overflow:hidden;font-family:inherit}",
    ".pva-panel.open{display:flex}",
    ".pva-head{background:#0A1633;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}",
    ".pva-head-t{display:flex;align-items:center;gap:9px;flex:1;min-width:0}",
    ".pva-head-t .pva-bot{font-size:24px;line-height:1}",
    ".pva-head-t strong{display:block;font-size:.98rem;line-height:1.2}",
    ".pva-head-t small{display:block;color:#8FA3C8;font-size:.72rem;line-height:1.25}",
    ".pva-hbtn{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:10px;width:36px;height:36px;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center}",
    ".pva-hbtn.off{opacity:.45}",
    ".pva-msgs{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px}",
    ".pva-msg{max-width:92%;padding:10px 12px;border-radius:14px;font-size:.92rem;line-height:1.5;word-wrap:break-word}",
    ".pva-msg.bot{background:#fff;border:1px solid #E7E7EE;color:#101014;align-self:flex-start;border-bottom-left-radius:6px}",
    ".pva-msg.user{background:linear-gradient(120deg,#F85606,#FF8A3D);color:#fff;align-self:flex-end;border-bottom-right-radius:6px}",
    ".pva-card{background:#FBFBFE;border:1px solid #E7E7EE;border-radius:12px;padding:10px 12px;margin-top:8px}",
    ".pva-card-name{font-weight:700;color:#101014;font-size:.92rem}",
    ".pva-card-meta{color:#6E6E7A;font-size:.82rem;margin-top:2px}",
    ".pva-card-price{font-weight:800;color:#101014;font-size:1rem}",
    ".pva-card-btns{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}",
    ".pva-btn{display:inline-block;background:linear-gradient(120deg,#F85606,#FF8A3D);color:#fff !important;font-weight:700;font-size:.85rem;padding:8px 14px;border-radius:999px;border:none;cursor:pointer;text-decoration:none !important;font-family:inherit}",
    ".pva-btn.ghost{background:#fff;color:#F85606 !important;border:1px solid #F85606}",
    ".pva-msgs .pv-rows{margin-top:8px;box-shadow:none}",
    ".pva-msgs .pv-row{padding:9px 12px}",
    ".pva-msgs .pv-row-store{min-width:74px;font-size:.88rem}",
    ".pva-chips{display:flex;gap:8px;padding:0 12px 10px;flex-wrap:wrap}",
    ".pva-chip{background:#fff;border:1px solid #C9D6F2;color:#0A1633;font-size:.8rem;font-weight:600;padding:10px 14px;min-height:40px;border-radius:999px;cursor:pointer;font-family:inherit}",
    ".pva-chip:hover{border-color:#F85606;color:#F85606}",
    ".pva-inputrow{display:flex;gap:8px;padding:10px 12px;background:#fff;border-top:1px solid #E7E7EE;align-items:center}",
    ".pva-inputrow input{flex:1;min-width:0;padding:11px 13px;border:1px solid #E7E7EE;border-radius:999px;font-family:inherit;font-size:.92rem;outline:none}",
    ".pva-inputrow input:focus{border-color:#F85606}",
    ".pva-ibtn{width:42px;height:42px;border-radius:50%;border:1px solid #E7E7EE;background:#fff;font-size:17px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}",
    ".pva-ibtn.send{background:linear-gradient(120deg,#F85606,#FF8A3D);color:#fff;border:none}",
    ".pva-ibtn.rec{background:#FEE2E2;border-color:#FCA5A5;animation:pvaPulse 1s infinite}",
    "@keyframes pvaPulse{50%{transform:scale(1.12)}}",
    "@media(max-width:560px){.pva-panel{right:0;left:0;bottom:0;width:100%;height:82vh;border-radius:18px 18px 0 0}}"
  ].join("\n");

  var styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  var panel = document.createElement("div");
  panel.className = "pva-panel";
  panel.id = "pva-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "MolBhao Assistant");
  panel.innerHTML =
    '<div class="pva-head"><div class="pva-head-t"><span class="pva-bot">🤖</span>' +
    '<div><strong>MolBhao Assistant</strong><small>Price poochein, compare karein — bol kar bhi</small></div></div>' +
    '<button type="button" class="pva-hbtn" id="pva-spk" aria-label="Toggle voice answers" title="Voice on/off">🔊</button>' +
    '<button type="button" class="pva-hbtn" id="pva-close" aria-label="Close assistant">✕</button></div>' +
    '<div class="pva-msgs" id="pva-msgs"></div>' +
    '<div class="pva-chips" id="pva-chips"></div>' +
    '<form class="pva-inputrow" id="pva-form">' +
    '<button type="button" class="pva-ibtn" id="pva-mic" aria-label="Speak your question" title="Bol kar poochein">🎤</button>' +
    '<input id="pva-input" type="text" autocomplete="off" placeholder="Type ya bol dein — e.g. Bose earbuds ki price?">' +
    '<button type="submit" class="pva-ibtn send" aria-label="Send">➤</button></form>';
  document.body.appendChild(panel);

  var msgsEl = panel.querySelector("#pva-msgs");
  var chipsEl = panel.querySelector("#pva-chips");
  var inputEl = panel.querySelector("#pva-input");
  var micBtn = panel.querySelector("#pva-mic");
  var spkBtn = panel.querySelector("#pva-spk");
  var speakOn = true;
  var greeted = false;

  /* fix root-relative links coming out of the brain for subpages */
  function fixRootLinks(container) {
    var links = container.querySelectorAll("a[data-pva-root]");
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute("href", BASE + links[i].getAttribute("data-pva-root"));
    }
  }

  /* compare rows: prefer the page's own pvRowsHTML, else internal copy —
     same offers-first layout: every real listed price (primary + alternate
     merchants) as a Buy row, cheapest first, then the 6 store search rows. */
  function rowsHTML(q, listed) {
    if (typeof window.pvRowsHTML === "function") return window.pvRowsHTML(q, listed);
    var rows = "";
    if (listed) {
      var d = listed.d || (DATA ? DATA.checked : "");
      var all = [{ m: listed.m, p: listed.p, u: listed.u }].concat(listed.o || []);
      var byM = {};
      all.forEach(function (o) {
        var k = (o.m || "").toLowerCase();
        if (!byM[k] || pvaPriceNum(o.p) < pvaPriceNum(byM[k].p)) byM[k] = o;
      });
      var offers = Object.keys(byM).map(function (k) { return byM[k]; })
        .sort(function (a, b) { return pvaPriceNum(a.p) - pvaPriceNum(b.p); });
      rows += offers.map(function (o, i) {
        return '<div class="pv-row listed' + (i === 0 ? " cheapest" : "") + '"><span class="pv-row-store">' + pvaEsc(o.m) +
          '</span><span class="pv-row-tag">✅ Listed price (checked ' + pvaEsc(d) + ')</span>' +
          '<span class="pv-row-price">' + pvaEsc(o.p) + '</span>' +
          (i === 0 ? '<span class="pv-cheap">🏆 Cheapest · Sab se sasta</span>' : "") +
          '<a href="' + pvaEsc(o.u) + '" target="_blank" rel="noopener">Buy →</a></div>';
      }).join("");
      rows += '<div class="pv-row-ship">Aur stores par live price dekho:</div>';
    }
    rows += PVA_SITES.map(function (st) {
      return '<div class="pv-row"><span class="pv-row-store">' + st[0] +
        '</span><span class="pv-row-tag">🔎 Store search — see live price</span><a href="' + st[1](q) +
        '" target="_blank" rel="nofollow sponsored noopener">Check price →</a></div>';
    }).join("");
    return '<div class="pv-rows"><div class="pv-rows-head">Compare prices for &ldquo;' + pvaEsc(q) + '&rdquo;</div>' + rows +
      '<div class="pv-row-ship">Shipping: shown at store</div></div>';
  }

  /* voice out — speaks in the REPLY language when one is given (Fix 2) */
  function pickVoice(code) {
    var prefix = String(code || "").slice(0, 2).toLowerCase();
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf(prefix) === 0) return voices[i];
    }
    return null;
  }
  function speak(text, langKey) {
    if (!speakOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, " "));
      var code = langKey ? (LANGMAP[langKey] || "en-US") : siteLangCode();
      u.lang = code;
      var v = pickVoice(code);
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  /* Speak the short navigation confirmation, then navigate as soon as the
     utterance ends — or after ~900ms at the latest (speech dies on unload,
     so the line is kept short). With voice off/unavailable, go after a
     brief pause so the chat answer is still glimpsed first. */
  function speakAndNav(text, langKey, url) {
    var doneFlag = false;
    function go() { if (!doneFlag) { doneFlag = true; window.location.href = url; } }
    if (!speakOn || !("speechSynthesis" in window)) { setTimeout(go, 500); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, " "));
      var code = LANGMAP[langKey] || "en-US";
      u.lang = code;
      var v = pickVoice(code);
      if (v) u.voice = v;
      u.onend = go;
      u.onerror = go;
      window.speechSynthesis.speak(u);
      setTimeout(go, 900);
    } catch (e) { setTimeout(go, 400); }
  }
  /* root-relative directory of the current page, derived from BASE depth
     ("" on the homepage, "category/shoes/" on a category page) */
  function pageDirRel() {
    var depth = (BASE.match(/\.\.\//g) || []).length;
    var parts = window.location.pathname.split("/").filter(function (s) { return s.length; });
    if (parts.length && /\.html?$/i.test(parts[parts.length - 1])) parts.pop();
    var dir = parts.slice(Math.max(0, parts.length - depth));
    return dir.length ? dir.join("/") + "/" : "";
  }
  function ensurePvShow(cb) {
    if (typeof window.pvShowProduct === "function") { cb(); return; }
    var s = document.createElement("script");
    s.src = BASE + "pv-show.js";
    s.onload = cb;
    s.onerror = function () {};
    document.head.appendChild(s);
  }
  /* Handle a brain nav payload: same category page → scroll + highlight in
     place; otherwise speak the confirmation, then navigate. */
  function handleNav(r) {
    if (!r.nav) { speak(r.say, r.lang); return; }
    if (pageDirRel() === r.nav.path) {
      speak(r.say, r.lang);
      if (r.nav.show) {
        var showQ = r.nav.show;
        setTimeout(function () {
          panel.classList.remove("open");
          ensurePvShow(function () { if (window.pvShowProduct) window.pvShowProduct(showQ); });
        }, 550);
      }
      return;
    }
    var url = BASE + r.nav.path + (r.nav.show ? "?show=" + encodeURIComponent(r.nav.show) : "");
    speakAndNav(r.say, r.lang, url);
  }
  if ("speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); } catch (e) {} }

  function addMsg(cls, html) {
    var d = document.createElement("div");
    d.className = "pva-msg " + cls;
    d.innerHTML = html;
    fixRootLinks(d);
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }
  function answer(text) {
    if (!DATA) { addMsg("bot", "Data load ho raha hai — ek second…"); loadData(function () { answer(text); }); return; }
    var r = pvaBrain(DATA, text, siteLangKey());
    var d = addMsg("bot", r.html);
    if (r.compare) {
      var wrap = document.createElement("div");
      wrap.innerHTML = rowsHTML(r.compare.q, r.compare.listed);
      d.appendChild(wrap);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
    handleNav(r);
  }
  function send(text) {
    var t = String(text || "").trim();
    if (!t) return;
    addMsg("user", pvaEsc(t));
    inputEl.value = "";
    answer(t);
  }

  var CHIPS = CHIPSETS[siteLangKey()] || CHIPSETS.en;
  CHIPS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "pva-chip"; b.textContent = c[0];
    b.addEventListener("click", function () { send(c[1]); });
    chipsEl.appendChild(b);
  });

  panel.querySelector("#pva-form").addEventListener("submit", function (e) {
    e.preventDefault(); send(inputEl.value);
  });
  msgsEl.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".pva-cmp") : null;
    if (!b) return;
    var listed = { m: b.getAttribute("data-m"), p: b.getAttribute("data-p"), u: b.getAttribute("data-u"),
      d: b.getAttribute("data-d") || null, o: null };
    try { var oj = b.getAttribute("data-o"); if (oj) listed.o = JSON.parse(oj); } catch (e) {}
    var wrap = document.createElement("div");
    wrap.innerHTML = rowsHTML(b.getAttribute("data-q"), listed);
    b.closest(".pva-msg").appendChild(wrap);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    speak("Ye rahi " + b.getAttribute("data-q") + " ki 6 stores par price comparison. Ek store par listed price hamari checked hai, baaki par live price check karein.");
  });
  spkBtn.addEventListener("click", function () {
    speakOn = !speakOn;
    spkBtn.textContent = speakOn ? "🔊" : "🔇";
    spkBtn.classList.toggle("off", !speakOn);
    if (!speakOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
    if (speakOn) speak("Voice on hai. Ab main jawab bol kar bhi dunga.");
  });

  /* voice in — recognition follows the site language (en-US on English and
     Roman Urdu sites). Urdu script is never used for voice input or output. */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recog = null;
  if (SR) {
    recog = new SR();
    recog.interimResults = false;
    recog.continuous = false;
    recog.addEventListener("result", function (ev) {
      var txt = "";
      for (var i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      micBtn.classList.remove("rec");
      if (txt.trim()) { inputEl.value = txt.trim(); send(txt); }
    });
    recog.addEventListener("end", function () { micBtn.classList.remove("rec"); });
    recog.addEventListener("error", function () { micBtn.classList.remove("rec"); });
    micBtn.addEventListener("click", function () {
      try { recog.lang = siteLangCode(); recog.start(); micBtn.classList.add("rec"); }
      catch (e) { micBtn.classList.remove("rec"); }
    });
  } else {
    micBtn.style.display = "none";
  }

  function greet() {
    if (greeted) return;
    greeted = true;
    var g = WELCOME[siteLangKey()] || WELCOME.en;
    addMsg("bot", pvaEsc(g));
    /* Owner order (4 Dec 2026): the welcome greeting is TEXT ONLY — it is
       never spoken. Voice output remains available for answers inside a
       conversation when the visitor has voice on. */
  }

  function loadData(cb) {
    if (DATA) { if (cb) cb(); return; }
    var s = document.createElement("script");
    s.src = BASE + "assistant-data.js";
    s.onload = function () {
      DATA = window.PVA_DATA || null;
      if (cb) cb();
    };
    s.onerror = function () { if (cb) cb(); };
    document.head.appendChild(s);
  }

  function openPanel() {
    panel.classList.add("open");
    loadData(function () { greet(); });
    setTimeout(function () { try { inputEl.focus(); } catch (e) {} }, 60);
  }
  function closePanel() {
    panel.classList.remove("open");
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (recog) { try { recog.stop(); } catch (e) {} }
  }
  panel.querySelector("#pva-close").addEventListener("click", closePanel);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) closePanel();
  });

  window.PVA_open = function () {
    if (panel.classList.contains("open")) closePanel(); else openPanel();
  };
  /* The loader stub's button (#pva-launch) owns the click: it calls
     window.PVA_open() once this file is loaded, so no extra listener here
     (a second listener would toggle the panel twice per click). */
  if (window.PVA_WANT_OPEN) { window.PVA_WANT_OPEN = false; openPanel(); }
})();
