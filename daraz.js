/* MolBhao — Daraz Trending (Pakistan). Products hand-picked from Daraz best
   sellers; links are the owner's own Daraz affiliate links (added 3 Dec 2026).
   Prices are live on Daraz — only figures verified in the Daraz app on
   3 Dec 2026 are printed here. */
var PV_DARAZ = [
  { n: "T800 Ultra Smart Watch — 7-in-1", d: "2.1\" HD display · Bluetooth calling · 7 straps included", img: "d5", u: "https://s.daraz.pk/s.2j3SN" },
  { n: "Men's Canvas Slip-On Shoes", d: "Breathable, lightweight running & casual shoes", img: "d4", u: "https://s.daraz.pk/s.2j39K" },
  { n: "Mini Hair Straightener", d: "Portable travel straightener — a top seller this week", p: "Rs 585", s: "398 sold · price seen on Daraz, 3 Dec 2026", img: "d1", u: "https://s.daraz.pk/s.2j3Np" },
  { n: "3-in-1 Hair Clipper & Trimmer", d: "Rechargeable cordless grooming machine for men", img: "d3", u: "https://s.daraz.pk/s.2j3ln" },
  { n: "Zayraz P9 Wireless Headphones", d: "Bluetooth headset with mic · TF card support", img: "d2", u: "https://s.daraz.pk/s.2j3OP" },
  { n: "Nova Hair Dryer + Straightener Combo", d: "2-in-1 hair styling kit for travel", img: "d0", u: "https://s.daraz.pk/s.2j3ng" }
];

function pvDzEsc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function renderDaraz() {
  var grid = document.getElementById("dz-grid");
  if (!grid || typeof PV_DARAZ === "undefined") return;
  grid.innerHTML = PV_DARAZ.map(function (it) {
    var price = it.p
      ? '<div class="pv-price">' + pvDzEsc(it.p) + "</div>" +
        (it.s ? '<div class="t-why">' + pvDzEsc(it.s) + "</div>" : "")
      : '<div class="t-why">Live price on Daraz</div>';
    return '<article class="tcard">' +
      '<div class="t-img"><img data-dimg="' + it.img + '" alt="' + pvDzEsc(it.n) + '" loading="lazy">' +
      '<span class="t-badge">🇵🇰 DARAZ</span></div>' +
      '<div class="t-body"><h3>' + pvDzEsc(it.n) + "</h3>" +
      '<div class="t-why">' + pvDzEsc(it.d) + "</div>" + price +
      '<div class="t-actions"><a class="btn btn-primary" href="' + it.u + '" target="_blank" rel="sponsored nofollow noopener">Buy on Daraz</a></div>' +
      "</div></article>";
  }).join("");
  pvDzLazy();
}

function pvDzLazy() {
  var imgs = document.querySelectorAll("img[data-dimg]");
  function set(im) {
    var k = im.getAttribute("data-dimg");
    if (typeof PV_DIMG !== "undefined" && PV_DIMG[k]) im.src = PV_DIMG[k];
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { set(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "300px" });
    imgs.forEach(function (im) { io.observe(im); });
  } else { imgs.forEach(set); }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderDaraz);
} else {
  renderDaraz();
}
