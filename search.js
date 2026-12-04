/* MolBhao on-site product search (Pass A1).
   Searches the real catalogue (assistant-data.js — the same checked listed
   prices shown on the cards) and renders product cards with sorting and
   filters. Anything not in the catalogue can still be compared live at the
   6 stores via the existing compare builder. Lazy-loaded by the homepage. */
(function(){
"use strict";
var EMOJI={"electronics":"🎧","smartphones":"📱","laptops":"💻","computers":"🖥️","tvs":"📺","home-appliances":"🔌","fashion":"👕","shoes":"👟","gaming":"🎮","home-kitchen":"🍽️","beauty":"💄","watches":"⌚","clothing":"👗","eyewear":"🕶️","jewellery":"💍","toys":"🧸","sports":"🏋️","baby":"👶","perfumes":"🌸","pets":"🐾","digital":"💾"};
var state={q:"",matched:[],rendered:[]};
var hpMap=null;         /* merchant_url -> products-data.js key (hp0..) */
var catImgCache={};     /* slug -> {key: dataURI} captured from category images-data.js */
var catImgLoading={};
function slugOf(p){var parts=p.cp.split("/");return parts[1]||"";}
function priceNum(p){var m=/([0-9][0-9,]*(?:\.[0-9]+)?)/.exec(p.p);return m?parseFloat(m[1].replace(/,/g,"")):Infinity;}
function toks(s){return (s||"").toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(Boolean);}
function loadScript(src,cb){
  var s=document.createElement("script");s.src=src;
  s.onload=function(){cb(true);};s.onerror=function(){cb(false);};
  document.head.appendChild(s);
}
function ensureData(cb){
  if(window.PVA_DATA){cb(true);return;}
  loadScript("assistant-data.js",function(ok){cb(ok&&!!window.PVA_DATA);});
}
function buildHpMap(){
  if(hpMap)return; hpMap={};
  var imgs=document.querySelectorAll("img[data-prod]");
  for(var i=0;i<imgs.length;i++){
    var card=imgs[i].closest(".card"); if(!card)continue;
    var a=card.querySelector("a.btn[href]"); if(!a)continue;
    hpMap[a.getAttribute("href")]=imgs[i].getAttribute("data-prod");
  }
}
function catIndex(p){
  /* index of p within its category, in PVA_DATA order — verified to match
     the card order (and images-data.js keys) on the category pages. */
  var slug=slugOf(p), n=0;
  var list=window.PVA_DATA.products;
  for(var i=0;i<list.length;i++){if(list[i]===p)return n; if(slugOf(list[i])===slug)n++;}
  return n;
}
function setImg(img,uri){
  img.src=uri;
  img.style.display="";
  var ic=img.parentNode?img.parentNode.querySelector(".pv-fbicon"):null;
  if(ic)ic.style.display="none";
}
function resolveImages(scope){
  var imgs=scope.querySelectorAll("img[data-simg]");
  if(!imgs.length)return;
  var needHp=false, needCats={}, needTrend=false;
  imgs.forEach(function(img){
    var kind=img.getAttribute("data-simg");
    if(kind==="hp"){
      if(window.PV_PRODIMG){var k=img.getAttribute("data-skey"); if(window.PV_PRODIMG[k])setImg(img,window.PV_PRODIMG[k]);}
      else needHp=true;
    }else if(kind==="cat"){
      var slug=img.getAttribute("data-skey").split("-")[0];
      if(catImgCache[slug]){var key=img.getAttribute("data-skey"); if(catImgCache[slug][key])setImg(img,catImgCache[slug][key]);}
      else needCats[slug]=true;
    }else if(kind==="trend"){
      if(window.PV_TRENDIMG){var tkey=img.getAttribute("data-skey"); if(window.PV_TRENDIMG[tkey])setImg(img,window.PV_TRENDIMG[tkey]);}
      else needTrend=true;
    }
  });
  if(needHp&&!resolveImages._hpLoading){
    resolveImages._hpLoading=true;
    loadScript("products-data.js",function(){resolveImages(scope);});
  }
  if(needTrend&&!resolveImages._trendLoading){
    resolveImages._trendLoading=true;
    loadScript("trending-images.js",function(){resolveImages(scope);});
  }
  Object.keys(needCats).forEach(function(slug){
    if(catImgLoading[slug])return; catImgLoading[slug]=true;
    loadScript("category/"+slug+"/images-data.js",function(){
      if(window.PV_CATIMG){catImgCache[slug]=window.PV_CATIMG; window.PV_CATIMG=null;}
      resolveImages(scope);
    });
  });
  /* Anything still without an image falls back to the category emoji tile. */
  setTimeout(function(){
    imgs.forEach(function(img){if(!img.getAttribute("src")&&window.pvImgFallback)window.pvImgFallback(img);});
  },6000);
}
function score(p,qt,phrase){
  var nT=toks(p.n), qT=toks(p.q), cT=toks(p.c), s=0;
  var hay=" "+(p.n+" "+p.q+" "+p.c).toLowerCase()+" ";
  if(phrase&&hay.indexOf(" "+phrase+" ")>-1)s+=5;
  qt.forEach(function(t){
    if(nT.indexOf(t)>-1)s+=3;
    else if(qT.indexOf(t)>-1)s+=2;
    else if(cT.indexOf(t)>-1)s+=1;
    else{
      var pre=false;
      nT.concat(qT).forEach(function(w){if(w.indexOf(t)===0||t.indexOf(w)===0)pre=true;});
      if(pre)s+=1;
    }
  });
  return s;
}
function esc(s){return (s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function cardHTML(p,i){
  buildHpMap();
  var slug=slugOf(p), hp=hpMap[p.u];
  var imgKind=p.ti?"trend":(hp?"hp":"cat"), imgKey=p.ti?p.ti:(hp?hp:slug+"-"+catIndex(p));
  return '<div class="card">'
    +'<div class="icon pv-fbicon" style="display:none">'+(EMOJI[slug]||"🛍️")+'</div>'
    +'<img class="pv-img" data-simg="'+imgKind+'" data-skey="'+imgKey+'" alt="'+esc(p.n)+'" loading="lazy" onerror="pvImgFallback(this)">'
    +'<span class="tag">'+esc(p.c)+'</span>'
    +'<h3>'+esc(p.n)+'</h3>'
    +'<div class="pv-price">'+esc(p.p)+' <span class="pv-at">at '+esc(p.m)+'</span></div>'
    +'<div class="price-note">Listed price · checked '+(p.d||window.PVA_DATA.checked||"1 Dec 2026")+'</div>'
    +'<div class="price-note pv-ship">Shipping: shown at store</div>'
    +(p.o&&p.o.length?'<div class="price-note pv-stores">'+(p.o.length+1)+' stores par hai · from '+esc([p].concat(p.o).sort(function(a,b){return priceNum(a)-priceNum(b);})[0].p)+'</div>':"")
    +'<div class="pv-actions">'
    +'<a class="btn btn-sm" href="'+esc(p.u)+'" target="_blank" rel="noopener">View Deal →</a>'
    +(window.MB_PAGES&&window.MB_PAGES[p.n]?'<a class="btn-ghost btn-sm" href="'+window.MB_PAGES[p.n]+'">Full price comparison →</a>':"")
    +'<button class="btn-ghost btn-sm" type="button" onclick="pvSearchCompare('+i+')">Compare</button>'
    +'</div></div>';
}
function currentFilters(){
  return {
    sort:document.getElementById("srch-sort").value,
    cat:document.getElementById("srch-cat").value,
    store:document.getElementById("srch-store").value,
    max:document.getElementById("srch-max").value
  };
}
function render(){
  var f=currentFilters();
  var list=state.matched.filter(function(p){
    if(f.cat&&p.c!==f.cat)return false;
    if(f.store&&p.m!==f.store)return false;
    if(f.max&&priceNum(p)>parseFloat(f.max))return false;
    return true;
  });
  if(f.sort==="price-asc")list.sort(function(a,b){return priceNum(a)-priceNum(b);});
  else if(f.sort==="price-desc")list.sort(function(a,b){return priceNum(b)-priceNum(a);});
  else if(f.sort==="name")list.sort(function(a,b){return a.n.localeCompare(b.n);});
  else list.sort(function(a,b){return (b._s-a._s)||(priceNum(a)-priceNum(b));});
  state.rendered=list;
  var grid=document.getElementById("srch-grid");
  var empty=document.getElementById("srch-empty");
  var sub=document.getElementById("srch-sub");
  document.getElementById("srch-cmp").innerHTML="";
  if(!list.length){
    grid.innerHTML="";
    empty.hidden=false;
    var msg;
    if(!state.matched.length){
      msg='No products found for “'+esc(state.q)+'” — try a shorter word, check the spelling, or browse the categories below.';
    }else{
      msg='No products match those filters for “'+esc(state.q)+'” — try clearing a filter, or browse the categories below.';
    }
    document.getElementById("srch-empty-msg").textContent=msg;
    sub.textContent="";
  }else{
    empty.hidden=true;
    grid.innerHTML=list.map(cardHTML).join("");
    sub.textContent=list.length+(list.length===1?" product":" products")+" in our checked catalogue for “"+state.q+"” — listed prices, checked "+(window.PVA_DATA.checked||"1 Dec 2026")+".";
    resolveImages(grid);
  }
  var anyBtn=document.getElementById("srch-compare-any");
  anyBtn.textContent="Not in our catalogue? Compare “"+state.q+"” at 6 stores →";
  if(window.PVX)window.PVX.apply(document.getElementById("search-results"));
}
function fillFilters(){
  var catSel=document.getElementById("srch-cat");
  var storeSel=document.getElementById("srch-store");
  if(catSel.options.length<=1){
    window.PVA_DATA.categories.forEach(function(c){
      var o=document.createElement("option");o.value=c.title;o.textContent=c.title;catSel.appendChild(o);
    });
    var stores={};
    window.PVA_DATA.products.forEach(function(p){stores[p.m]=1;});
    Object.keys(stores).sort().forEach(function(m){
      var o=document.createElement("option");o.value=m;o.textContent=m;storeSel.appendChild(o);
    });
    ["srch-sort","srch-cat","srch-store","srch-max"].forEach(function(id){
      document.getElementById(id).addEventListener("change",render);
    });
    var cats=document.getElementById("srch-cats");
    cats.innerHTML=window.PVA_DATA.categories.map(function(c){
      return '<a class="btn-ghost btn-sm" href="'+c.path+'">'+(EMOJI[c.slug]||"")+" "+esc(c.title)+'</a>';
    }).join("");
  }
}
function go(q){
  q=(q||"").trim(); if(!q)return;
  state.q=q;
  ensureData(function(ok){
    var sec=document.getElementById("search-results");
    if(!ok||!window.PVA_DATA){
      /* Data unavailable: fall back to the classic compare-links behaviour. */
      if(window.pvRender)window.pvRender(document.getElementById("pvOut"),q);
      return;
    }
    fillFilters();
    var qt=toks(q), phrase=q.toLowerCase();
    state.matched=window.PVA_DATA.products.filter(function(p){
      p._s=score(p,qt,phrase); return p._s>0;
    });
    sec.hidden=false;
    document.getElementById("srch-title").textContent="Results for “"+q+"”";
    render();
    var out=document.getElementById("pvOut");
    if(out)out.innerHTML='<span class="pv-note">Catalogue results are below ↓ — the 6-store live comparison sits under them.</span>';
    sec.scrollIntoView({behavior:"smooth",block:"start"});
  });
}
window.pvSearchCompare=function(i){
  var p=state.rendered[i]; if(!p||!window.pvRowsHTML)return;
  var el=document.getElementById("srch-cmp");
  el.innerHTML=window.pvRowsHTML(p.q,{q:p.q,m:p.m,p:p.p,u:p.u,o:p.o||null,d:p.d||null});
  if(window.PVX)window.PVX.apply(el);
  el.scrollIntoView({behavior:"smooth",block:"nearest"});
};
var anyBtn=document.getElementById("srch-compare-any");
if(anyBtn)anyBtn.addEventListener("click",function(){
  if(window.pvRender&&state.q)window.pvRender(document.getElementById("srch-cmp"),state.q);
});
window.PV_SEARCH={go:go,compare:go};
})();
