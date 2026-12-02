/* PriceVista Trending Now renderer.
   Data comes from trending-data.js (generated daily by build_trending.py from
   trending.json — real trending searches + real catalogue products, prices
   checked on the date printed in the section header). Images are self-hosted
   in trending-images.js and lazy-loaded only when the section approaches. */
(function(){
"use strict";
var EMOJI={"gaming":"🎮","perfumes":"🌸","home-kitchen":"💧","beauty":"💄","toys":"🧱","home-appliances":"🤖","shoes":"👟","electronics":"🎙️"};
function esc(s){return (s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function slugOf(p){var parts=(p.cp||"").split("/");return parts[1]||"";}
function start(){
  var T=window.PV_TRENDING;
  var grid=document.getElementById("trend-grid");
  if(!T||!grid)return;
  var upd=document.getElementById("trend-updated");
  if(upd)upd.textContent="· Updated "+T.updated;
  /* Trending-search chips: run the site search/compare for the raw query. */
  var chips=document.getElementById("trend-chips");
  if(chips){
    chips.innerHTML=T.searches.map(function(q){
      var label=q.charAt(0).toUpperCase()+q.slice(1);
      return '<button class="trend-chip" type="button" onclick="pvCompare(\''+esc(q).replace(/'/g,"\\'")+'\')">🔥 '+esc(label)+'</button>';
    }).join("");
  }
  grid.innerHTML=T.items.map(function(p,i){
    var slug=slugOf(p);
    return '<div class="card">'
      +'<div class="icon pv-fbicon" style="display:none">'+(EMOJI[slug]||"🛍️")+'</div>'
      +'<img class="pv-img" data-timg="'+esc(p.img)+'" alt="'+esc(p.n)+'" loading="lazy">'
      +'<span class="tag">🔥 '+esc(p.trend)+'</span>'
      +'<h3>'+esc(p.n)+'</h3>'
      +'<p class="trend-why">'+esc(p.why)+'</p>'
      +'<div class="pv-price">'+esc(p.p)+' <span class="pv-at">at '+esc(p.m)+'</span></div>'
      +'<div class="price-note">Listed price · checked '+esc(T.checked)+'</div>'
      +'<div class="price-note pv-ship">Shipping: shown at store</div>'
      +'<div class="pv-actions">'
      +'<a class="btn btn-sm" href="'+esc(p.u)+'" target="_blank" rel="noopener">View Deal →</a>'
      +'<button class="btn-ghost btn-sm" type="button" onclick="pvTrend('+i+')">Compare</button>'
      +'</div></div>';
  }).join("");
  if(window.PVX&&window.PVX.apply)window.PVX.apply(document.getElementById("trending"));
  lazyImages(grid);
}
function lazyImages(grid){
  var imgs=grid.querySelectorAll("img[data-timg]");
  if(!imgs.length)return;
  function apply(){
    if(!window.PV_TRENDIMG)return;
    imgs.forEach(function(img){
      var uri=window.PV_TRENDIMG[img.getAttribute("data-timg")];
      if(uri){img.src=uri;}
      else{img.style.display="none";var ic=img.parentNode.querySelector(".pv-fbicon");if(ic)ic.style.display="";}
    });
  }
  function load(){
    if(window.PV_TRENDIMG){apply();return;}
    var s=document.createElement("script");
    s.src="trending-images.js";s.onload=apply;s.onerror=apply;
    document.head.appendChild(s);
  }
  if(!("IntersectionObserver" in window)){load();return;}
  var io=new IntersectionObserver(function(es){
    for(var i=0;i<es.length;i++){if(es[i].isIntersecting){load();io.disconnect();break;}}
  },{rootMargin:"700px"});
  io.observe(imgs[0]);
}
/* Compare rows for a trending item — same layout as pvRowsHTML on the rest of
   the site, but with the trending catalogue's own checked date. */
function rowsHTML(q,listed,checked){
  var sites=window.PV_SITES;
  var listedSite=-1;
  if(listed){for(var i=0;i<sites.length;i++){if(sites[i][0]===listed.m)listedSite=i;}}
  var rows="";
  if(listed&&listedSite<0){
    rows+='<div class="pv-row listed"><span class="pv-row-store">'+esc(listed.m)+'</span><span class="pv-row-tag">✅ Listed price (checked '+esc(checked)+')</span><span class="pv-row-price">'+esc(listed.p)+'</span><a href="'+esc(listed.u)+'" target="_blank" rel="noopener">View Deal →</a></div>';
  }
  rows+=sites.map(function(st,i){
    if(i===listedSite){
      return '<div class="pv-row listed"><span class="pv-row-store">'+esc(st[0])+'</span><span class="pv-row-tag">✅ Listed price (checked '+esc(checked)+')</span><span class="pv-row-price">'+esc(listed.p)+'</span><a href="'+esc(listed.u)+'" target="_blank" rel="noopener">View Deal →</a></div>';
    }
    return '<div class="pv-row"><span class="pv-row-store">'+esc(st[0])+'</span><span class="pv-row-tag">🔎 Store search — see live price</span><a href="'+esc(st[1](q))+'" target="_blank" rel="nofollow sponsored noopener">Check price →</a></div>';
  }).join("");
  return '<div class="pv-rows"><div class="pv-rows-head">Compare prices for “'+esc(q)+'”</div>'+rows+'<div class="pv-row-ship">Shipping: shown at store</div></div>';
}
window.pvTrend=function(i){
  var T=window.PV_TRENDING, el=document.getElementById("trendCmp");
  if(!T||!el)return;
  var p=T.items[i];
  var listed={m:p.m,p:p.p,u:p.u};
  if(window.PV_SITES){el.innerHTML=rowsHTML(p.q,listed,T.checked);}
  else if(window.pvRender){window.pvRender(el,p.q,listed);}
  if(window.PVX&&window.PVX.apply)window.PVX.apply(el);
  el.scrollIntoView({behavior:"smooth",block:"nearest"});
};
if(window.PV_TRENDING){start();}
else{
  var s=document.createElement("script");
  s.src="trending-data.js";s.onload=start;s.onerror=function(){};
  document.head.appendChild(s);
}
})();
