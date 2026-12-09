/* MolBhao Trending Now renderer.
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
    var stores="";
    if(p.o&&p.o.length){
      var all=[p.p].concat(p.o.map(function(o){return o.p;}));
      var cheap=all.slice().sort(function(a,b){return pvNum(a)-pvNum(b);})[0];
      stores='<div class="price-note pv-stores">'+(p.o.length+1)+' stores par hai · from '+esc(cheap)+'</div>';
    }
    return '<div class="card">'
      +'<div class="icon pv-fbicon" style="display:none">'+(EMOJI[slug]||"🛍️")+'</div>'
      +'<img class="pv-img" data-timg="'+esc(p.img)+'" alt="'+esc(p.n)+'" loading="lazy">'
      +'<span class="tag">🔥 '+esc(p.trend)+'</span>'
      +'<h3>'+esc(p.n)+'</h3>'
      +'<p class="trend-why">'+esc(p.why)+'</p>'
      +'<div class="pv-price">'+esc(p.p)+' <span class="pv-at">at '+esc(p.m)+'</span></div>'
      +'<div class="price-note">Listed price · checked '+esc(p.d||T.checked)+'</div>'
      +'<div class="price-note pv-ship">Shipping: shown at store</div>'
      +stores
      +'<div class="pv-actions">'
      +'<a class="btn btn-sm" href="'+esc(p.u)+'" target="_blank" rel="noopener">View Deal →</a>'
      +'<button class="btn-ghost btn-sm" type="button" onclick="pvTrend('+i+')">Compare</button>'
      +'</div></div>';
  }).join("");
  if(window.PVX&&window.PVX.apply)window.PVX.apply(document.getElementById("trending"));
  lazyImages(grid);
  renderSlider(T);
  renderHotDeals(T);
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

var SL_GRADS=["linear-gradient(115deg,#7C3AED,#A78BFA)","linear-gradient(115deg,#0F4FD8,#38B6FF)","linear-gradient(115deg,#5B2EE5,#B04DFF)"];
var SL_BADGES=["\uD83D\uDD25 TRENDING NOW","\u26A1 HOT DEAL","\u2B50 TOP PICK"];
function renderSlider(T){
  var box=document.getElementById("pv-slider");
  if(!box)return;
  var items=T.items.slice(0,3);
  if(!items.length)return;
  box.innerHTML=items.map(function(p,i){
    return '<div class="pv-slide'+(i===0?" on":"")+'" style="background:'+SL_GRADS[i%3]+'">'
      +'<div class="sl-copy"><span class="sl-badge">'+SL_BADGES[i%3]+'</span>'
      +'<h3>'+esc(p.n)+'</h3>'
      +'<div class="sl-price"><b>'+esc(p.p)+'</b> at '+esc(p.m)+'</div>'
      +'<div class="sl-btns"><a class="sl-btn" href="'+esc(p.u)+'" target="_blank" rel="noopener">View Deal \u2192</a>'
      +'<button class="sl-btn ghost" type="button" onclick="pvTrend('+i+')">Compare</button></div></div>'
      +'<img class="sl-img" data-timg="'+esc(p.img)+'" alt="'+esc(p.n)+'">'
      +'</div>';
  }).join("")
  +'<button class="pv-arrow prev" type="button" aria-label="Previous slide">\u2039</button>'
  +'<button class="pv-arrow next" type="button" aria-label="Next slide">\u203A</button>'
  +'<div class="pv-dots">'+items.map(function(_,i){return '<button class="pv-dot'+(i===0?" on":"")+'" type="button" aria-label="Slide '+(i+1)+'"></button>';}).join("")+'</div>';
  lazyImages(box);
  var slides=box.querySelectorAll(".pv-slide"),dots=box.querySelectorAll(".pv-dot"),cur=0,timer=null;
  function go(n){
    slides[cur].classList.remove("on");dots[cur].classList.remove("on");
    cur=(n+slides.length)%slides.length;
    slides[cur].classList.add("on");dots[cur].classList.add("on");
  }
  function play(){stop();timer=setInterval(function(){go(cur+1);},4500);}
  function stop(){if(timer)clearInterval(timer);timer=null;}
  box.querySelector(".pv-arrow.prev").addEventListener("click",function(){go(cur-1);play();});
  box.querySelector(".pv-arrow.next").addEventListener("click",function(){go(cur+1);play();});
  dots.forEach(function(d,i){d.addEventListener("click",function(){go(i);play();});});
  box.addEventListener("mouseenter",stop);
  box.addEventListener("mouseleave",play);
  var tx=null;
  box.addEventListener("touchstart",function(e){tx=e.touches[0].clientX;stop();},{passive:true});
  box.addEventListener("touchend",function(e){
    if(tx===null)return;
    var dx=e.changedTouches[0].clientX-tx;
    if(Math.abs(dx)>40)go(cur+(dx<0?1:-1));
    tx=null;play();
  },{passive:true});
  play();
}
function renderHotDeals(T){
  var grid=document.getElementById("hd-grid");
  if(!grid)return;
  var items=T.items.slice().sort(function(a,b){
    var ao=(a.o||[]).length,bo=(b.o||[]).length;
    if(bo!==ao)return bo-ao;
    return pvNum(a.p)-pvNum(b.p);
  }).slice(0,8);
  grid.innerHTML=items.map(function(p){
    var idx=T.items.indexOf(p);
    var slug=slugOf(p);
    var priceHtml,note="";
    if(p.o&&p.o.length){
      var all=[{m:p.m,p:p.p}].concat(p.o);
      var cheap=all.slice().sort(function(a,b){return pvNum(a.p)-pvNum(b.p);})[0];
      priceHtml='<div class="pv-price">'+esc(cheap.p)+' <span class="pv-at">se shuru · '+esc(cheap.m)+'</span></div>';
      note='<div class="price-note pv-stores">'+(p.o.length+1)+' stores par hai</div>';
    }else{
      priceHtml='<div class="pv-price">'+esc(p.p)+' <span class="pv-at">at '+esc(p.m)+'</span></div>';
    }
    return '<div class="card">'
      +'<div class="icon pv-fbicon" style="display:none">'+(EMOJI[slug]||"\uD83D\uDECD\uFE0F")+'</div>'
      +'<img class="pv-img" data-timg="'+esc(p.img)+'" alt="'+esc(p.n)+'" loading="lazy">'
      +'<span class="tag">\u26A1 Hot Deal</span>'
      +'<h3>'+esc(p.n)+'</h3>'
      +priceHtml
      +'<div class="price-note">Listed price \u00B7 checked '+esc(p.d||T.checked)+'</div>'
      +'<div class="price-note pv-ship">Shipping: shown at store</div>'
      +note
      +'<div class="pv-actions">'
      +'<a class="btn btn-sm" href="'+esc(p.u)+'" target="_blank" rel="noopener">View Deal \u2192</a>'
      +'<button class="btn-ghost btn-sm" type="button" onclick="pvTrend('+idx+')">Compare</button>'
      +'</div></div>';
  }).join("");
  if(window.PVX&&window.PVX.apply)window.PVX.apply(grid);
  lazyImages(grid);
}
/* Compare rows for a trending item — same offers-first layout as pvRowsHTML
   on the rest of the site, with the trending catalogue's own checked date. */
function pvNum(s){var m=/([0-9][0-9,]*(?:\.[0-9]+)?)/.exec(s||"");return m?parseFloat(m[1].replace(/,/g,"")):null;}
function rowsHTML(q,listed,checked){
  var sites=window.PV_SITES;
  var rows="";
  if(listed){
    var d=listed.d||checked;
    var all=[{m:listed.m,p:listed.p,u:listed.u}].concat(listed.o||[]);
    var byM={};
    all.forEach(function(o){var k=(o.m||"").toLowerCase();if(!byM[k]||pvNum(o.p)<pvNum(byM[k].p))byM[k]=o;});
    var offers=Object.keys(byM).map(function(k){return byM[k];}).sort(function(a,b){return pvNum(a.p)-pvNum(b.p);});
    rows+=offers.map(function(o,i){
      return '<div class="pv-row listed'+(i===0?" cheapest":"")+'"><span class="pv-row-store">'+esc(o.m)+'</span><span class="pv-row-tag">✅ Listed price (checked '+esc(d)+')</span><span class="pv-row-price">'+esc(o.p)+'</span>'+(i===0?'<span class="pv-cheap">🏆 Cheapest · Sab se sasta</span>':"")+'<a href="'+esc(o.u)+'" target="_blank" rel="noopener">Buy →</a></div>';
    }).join("");
    rows+='<div class="pv-row-ship">Aur stores par live price dekho:</div>';
  }
  rows+=sites.map(function(st){
    return '<div class="pv-row"><span class="pv-row-store">'+esc(st[0])+'</span><span class="pv-row-tag">🔎 Store search — see live price</span><a href="'+esc(st[1](q))+'" target="_blank" rel="nofollow sponsored noopener">Check price →</a></div>';
  }).join("");
  return '<div class="pv-rows"><div class="pv-rows-head">Compare prices for “'+esc(q)+'”</div>'+rows+'<div class="pv-row-ship">Shipping: shown at store</div></div>';
}
window.pvTrend=function(i){
  var T=window.PV_TRENDING, el=document.getElementById("trendCmp");
  if(!T||!el)return;
  var p=T.items[i];
  var listed={m:p.m,p:p.p,u:p.u,o:p.o||null,d:p.d||null};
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
