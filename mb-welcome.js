/* ==========================================================================
   MolBhao — homepage WELCOME animation (replaces the old pv-welcome modal).
   Modelled on FindAnAI's final welcome: the owner's teddy cutout (base +
   separate waving paw, pivot 79.4% / 49.7%, wave -11deg / +5deg) slides in,
   a speech bubble pops, the wordmark letters land, then true-count chips
   count up. Daraz-orange styling. SILENT — no speech, ever.

   Speed / blocking rules (do not regress):
   - Homepage only, once per session (sessionStorage 'mb-welcome-seen').
   - The overlay is CLICK-THROUGH: pointer-events:none on everything
     except the small Skip button, and it never locks page scroll — page
     links stay clickable while it plays (FindAnAI had a real bug where
     its welcome blocked clicks; this build avoids it by construction).
   - The teddy images live in mb-welcome-img.js and are loaded on demand
     by this script ONLY when the welcome will actually show (not for
     returning-in-session or reduced-motion visitors).
   - Auto-dismisses after ~3.6s with a fade; Skip / Esc also dismiss.
   - prefers-reduced-motion visitors never see it.
   ========================================================================== */
(function () {
  "use strict";
  try { if (sessionStorage.getItem("mb-welcome-seen")) return; } catch (e) {}
  var reduced = false;
  try { reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  if (reduced) return;
  try {
    sessionStorage.setItem("mb-welcome-seen", "1");
    /* keep the assistant teaser from stacking over the welcome */
    sessionStorage.setItem("pv-teaser-seen", "1");
  } catch (e) {}

  var CSS = [
    ".mbw{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(640px 420px at 18% 12%,rgba(124,58,237,.20),transparent 60%),radial-gradient(560px 380px at 85% 85%,rgba(255,138,61,.20),transparent 60%),#FFF8F1;color:#1D2433;text-align:center;padding:20px;overflow:hidden;pointer-events:none;opacity:0;transition:opacity .3s ease}",
    ".mbw.on{opacity:1}",
    ".mbw.out{opacity:0;transform:translateY(-16px);transition:opacity .38s ease,transform .38s ease}",
    ".mbw-inner{position:relative;max-width:640px;width:100%;animation:mbwIn .45s ease both}",
    "@keyframes mbwIn{from{opacity:0}to{opacity:1}}",
    ".mbw-skip{position:absolute;top:14px;right:16px;background:#fff;color:#6D28D9;border:1px solid rgba(124,58,237,.45);border-radius:999px;padding:7px 15px;font-size:.85rem;font-weight:700;cursor:pointer;z-index:3;font-family:inherit;pointer-events:auto;box-shadow:0 6px 18px rgba(124,58,237,.18)}",
    ".mbw-skip:hover{background:#EDE9FE}",
    ".mbw-spark{position:absolute;border-radius:50%;pointer-events:none;animation:mbwTw 2.6s ease-in-out infinite}",
    ".mbw-star{position:absolute;pointer-events:none;line-height:1;animation:mbwTw 3s ease-in-out infinite}",
    "@keyframes mbwTw{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.15)}}",
    ".mbw-stage{position:relative;width:252px;margin:54px auto 2px}",
    ".mbw-stage::before{content:\"\";position:absolute;inset:-34px -16px;background:radial-gradient(closest-side,rgba(124,58,237,.30),rgba(255,138,61,.16) 55%,transparent 76%);filter:blur(6px);z-index:0;pointer-events:none}",
    ".mbw-bear-rock{position:relative;z-index:1;transform-origin:50% 100%;animation:mbwSway 2.6s ease-in-out 1.05s infinite}",
    "@keyframes mbwSway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}",
    ".mbw-bear{position:relative;display:block;width:238px;margin:0 auto;animation:mbwBearIn .8s cubic-bezier(.34,1.4,.64,1) .15s both}",
    ".mbw-bear::after{content:\"\";position:absolute;left:50%;bottom:-5px;width:76%;height:22px;transform:translateX(-50%);background:radial-gradient(ellipse at center,rgba(120,50,0,.35),transparent 68%);border-radius:50%;z-index:0;pointer-events:none}",
    "@keyframes mbwBearIn{from{transform:translateX(-130%) rotate(-6deg);opacity:0}60%{opacity:1}to{transform:translateX(0) rotate(0deg)}}",
    ".mbw-bear-stack{position:relative;width:100%;aspect-ratio:440/427;z-index:1}",
    ".mbw-bear-stack img{display:block;width:100%;height:100%}",
    ".mbw-bear-paw{position:absolute;inset:0;pointer-events:none;transform-origin:79.4% 49.7%;animation:mbwWave .95s ease-in-out 1.05s 2 both}",
    "@keyframes mbwWave{0%{transform:rotate(0deg)}25%{transform:rotate(-11deg)}55%{transform:rotate(5deg)}80%{transform:rotate(-11deg)}100%{transform:rotate(0deg)}}",
    ".mbw-bubble{position:absolute;top:-44px;left:57%;transform:translateX(-50%);background:#fff;color:#1D2433;font-weight:700;font-size:1rem;padding:10px 16px;border-radius:16px;white-space:nowrap;box-shadow:0 10px 30px rgba(120,50,0,.25);animation:mbwPop .45s cubic-bezier(.34,1.56,.64,1) 1s both;z-index:2}",
    ".mbw-bubble::after{content:\"\";position:absolute;left:36px;bottom:-8px;border:9px solid transparent;border-top-color:#fff;border-bottom:0}",
    "@keyframes mbwPop{from{transform:translateX(-50%) scale(.3);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}",
    ".mbw-mark{font-size:clamp(2.4rem,9vw,3.6rem);font-weight:800;line-height:1.05;margin:12px 0 6px;letter-spacing:.01em;color:#1D2433}",
    ".mbw-letter{display:inline-block;opacity:0;animation:mbwLetter .5s ease both}",
    "@keyframes mbwLetter{from{opacity:0;transform:translateY(16px) scale(.85)}to{opacity:1;transform:translateY(0) scale(1)}}",
    ".mbw-letter.acc{background:linear-gradient(90deg,#7C3AED,#A78BFA);-webkit-background-clip:text;background-clip:text;color:transparent}",
    ".mbw-tag{font-size:clamp(1rem,3.5vw,1.25rem);color:#8A4A21;margin:0 0 20px;animation:mbwUp .55s ease 1.85s both}",
    "@keyframes mbwUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}",
    ".mbw-chips{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;animation:mbwUp .55s ease 2s both}",
    ".mbw-chip{background:#fff;border:1px solid rgba(124,58,237,.5);border-radius:14px;padding:10px 16px;min-width:104px;box-shadow:0 8px 22px rgba(124,58,237,.10)}",
    ".mbw-chip strong{display:block;font-size:1.5rem;line-height:1.1;color:#1D2433}",
    ".mbw-chip span{font-size:.78rem;color:#6D28D9;text-transform:uppercase;letter-spacing:.06em;font-weight:700}",
    "@media (max-width:560px){.mbw-bear{width:172px}.mbw-stage{width:188px;margin-top:50px}.mbw-bubble{font-size:.88rem;left:50%;padding:8px 13px}.mbw-chip{min-width:92px;padding:8px 12px}}",
    "@media (prefers-reduced-motion:reduce){.mbw *{animation:none!important;transition:none!important}}"
  ].join("\n");

  function letters(word, accFrom) {
    var out = "";
    for (var i = 0; i < word.length; i++) {
      out += '<span class="mbw-letter' + (i >= accFrom ? " acc" : "") + '" style="animation-delay:' + (1.30 + i * 0.06).toFixed(2) + 's">' + word[i] + "</span>";
    }
    return out;
  }

  function build(bear) {
    if (document.getElementById("mbWelcome")) return;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    var el = document.createElement("div");
    el.className = "mbw";
    el.id = "mbWelcome";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<span class="mbw-spark" style="left:12%;top:18%;width:7px;height:7px;background:#7C3AED;color:#7C3AED;box-shadow:0 0 12px 2px currentColor"></span>' +
      '<span class="mbw-spark" style="left:22%;top:72%;width:5px;height:5px;background:#A78BFA;color:#A78BFA;box-shadow:0 0 10px 2px currentColor;animation-delay:.5s"></span>' +
      '<span class="mbw-spark" style="left:82%;top:22%;width:6px;height:6px;background:#A78BFA;color:#A78BFA;box-shadow:0 0 12px 2px currentColor;animation-delay:.9s"></span>' +
      '<span class="mbw-spark" style="left:74%;top:78%;width:7px;height:7px;background:#7C3AED;color:#7C3AED;box-shadow:0 0 12px 2px currentColor;animation-delay:1.3s"></span>' +
      '<span class="mbw-spark" style="left:38%;top:10%;width:5px;height:5px;background:#FFC53D;color:#FFC53D;box-shadow:0 0 10px 2px currentColor;animation-delay:1.7s"></span>' +
      '<span class="mbw-spark" style="left:64%;top:88%;width:5px;height:5px;background:#FFC53D;color:#FFC53D;box-shadow:0 0 10px 2px currentColor;animation-delay:.3s"></span>' +
      '<span class="mbw-star" style="left:16%;top:38%;font-size:17px;color:#7C3AED;animation-delay:.7s">&#10022;</span>' +
      '<span class="mbw-star" style="left:86%;top:52%;font-size:20px;color:#A78BFA;animation-delay:1.1s">&#10022;</span>' +
      '<span class="mbw-star" style="left:70%;top:8%;font-size:14px;color:#FFC53D;animation-delay:1.9s">&#10022;</span>' +
      '<button class="mbw-skip" type="button" tabindex="-1">Skip &#10005;</button>' +
      '<div class="mbw-inner">' +
        '<div class="mbw-stage">' +
          '<div class="mbw-bubble">Welcome to MolBhao! &#128075;</div>' +
          '<div class="mbw-bear-rock"><div class="mbw-bear"><div class="mbw-bear-stack">' +
            '<img class="mbw-bear-base" src="' + bear.base + '" alt="MolBhao teddy bear mascot waving hello" width="440" height="427">' +
            '<img class="mbw-bear-paw" src="' + bear.paw + '" alt="" aria-hidden="true" width="440" height="427">' +
          "</div></div></div>" +
        "</div>" +
        '<div class="mbw-mark" aria-hidden="true">' + letters("MolBhao", 3) + "</div>" +
        '<p class="mbw-tag">Find the Best Price. Anywhere in the World.</p>' +
        '<div class="mbw-chips">' +
          '<div class="mbw-chip"><strong data-count="328">0</strong><span>Products</span></div>' +
          '<div class="mbw-chip"><strong data-count="21">0</strong><span>Categories</span></div>' +
          '<div class="mbw-chip"><strong data-count="6">0</strong><span>Stores</span></div>' +
        "</div>" +
      "</div>";
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("on"); });

    var done = false;
    function remove() { if (el.parentNode) el.parentNode.removeChild(el); }
    function dismiss() {
      if (done) return;
      done = true;
      document.removeEventListener("keydown", onKey);
      el.classList.add("out");
      setTimeout(remove, 400);
    }
    function onKey(e) { if (e.key === "Escape" || e.keyCode === 27) dismiss(); }
    el.querySelector(".mbw-skip").addEventListener("click", dismiss);
    document.addEventListener("keydown", onKey);

    var chips = el.querySelectorAll("[data-count]");
    var startT = null;
    function tick(now) {
      if (done) return;
      if (startT === null) startT = now;
      var p = Math.min(1, (now - startT) / 900), e2 = 1 - Math.pow(1 - p, 3);
      chips.forEach(function (c) { c.textContent = Math.round(+c.getAttribute("data-count") * e2); });
      if (p < 1) requestAnimationFrame(tick);
    }
    setTimeout(function () { requestAnimationFrame(tick); }, 2000);
    setTimeout(dismiss, 3600);
  }

  function start() {
    if (window.MB_BEAR) { build(window.MB_BEAR); return; }
    var s = document.createElement("script");
    s.src = "mb-welcome-img.js";
    s.onload = function () { if (window.MB_BEAR) build(window.MB_BEAR); };
    s.onerror = function () {};
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
