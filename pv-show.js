/* PriceVista "show this product" helper — loaded on the homepage and all
   category pages. When the URL carries ?show=<product query> (the assistant
   sends visitors here), it finds the matching product card, scrolls it into
   view and highlights it briefly. Also exposes window.pvShowProduct(q) so
   the assistant can scroll+highlight in place when the visitor is already
   on the right category page. No match → does nothing. */
(function () {
  "use strict";

  /* ---- pure matcher (unit-tested in Node) ---- */
  function pvShowTokens(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(function (t) { return t.length >= 2; })
      .map(function (t) { return t.length > 3 && /s$/.test(t) ? t.slice(0, -1) : t; });
  }
  function pvShowMatch(query, names) {
    var qt = pvShowTokens(query);
    if (!qt.length || !names || !names.length) return -1;
    var best = -1, bestScore = 0;
    for (var i = 0; i < names.length; i++) {
      var nt = pvShowTokens(names[i]);
      var s = 0;
      for (var j = 0; j < qt.length; j++) {
        if (nt.indexOf(qt[j]) >= 0) s += 1;
        else if (qt[j].length >= 4) {
          for (var k = 0; k < nt.length; k++) if (nt[k].indexOf(qt[j]) === 0) { s += 0.5; break; }
        }
      }
      if (s > bestScore) { bestScore = s; best = i; }
    }
    var need = Math.max(1, Math.ceil(qt.length * 0.6));
    return bestScore >= need ? best : -1;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { match: pvShowMatch, tokens: pvShowTokens };
  }
  if (typeof document === "undefined") return;

  /* ---- browser glue ---- */
  function cardName(card) {
    var h = card.querySelector("h3");
    if (h && h.textContent) return h.textContent;
    var img = card.querySelector("img[alt]");
    if (img) return img.getAttribute("alt") || "";
    return card.textContent || "";
  }
  function highlight(card) {
    try { card.scrollIntoView({ behavior: "smooth", block: "center" }); }
    catch (e) { card.scrollIntoView(); }
    card.classList.add("pv-show-hl");
    setTimeout(function () { card.classList.remove("pv-show-hl"); }, 3200);
  }
  window.pvShowProduct = function (query) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
    var names = cards.map(cardName);
    var idx = pvShowMatch(query, names);
    if (idx < 0) return false;
    highlight(cards[idx]);
    return true;
  };
  function fromURL() {
    var m = /[?&]show=([^&]+)/.exec(window.location.search || "");
    if (!m) return;
    var q = m[1];
    try { q = decodeURIComponent(q.replace(/\+/g, " ")); } catch (e) {}
    setTimeout(function () { window.pvShowProduct(q); }, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fromURL);
  else fromURL();
})();
