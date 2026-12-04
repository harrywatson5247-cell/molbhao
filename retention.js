/* MolBhao retention — Recently Viewed + Watchlist (localStorage only).
   No backend, so NO live price alerts: saved prices are the listed prices
   from the date shown; shoppers re-check the live price at the store. */
(function(){
"use strict";
function get(k){try{return JSON.parse(localStorage.getItem(k)||"[]");}catch(e){return[];}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
if(window.MB_VIEW){
  var rv=get("mb_recent").filter(function(x){return x.slug!==window.MB_VIEW.slug;});
  rv.unshift({slug:window.MB_VIEW.slug,name:window.MB_VIEW.name,price:window.MB_VIEW.price,url:window.MB_VIEW.url,ts:Date.now()});
  set("mb_recent",rv.slice(0,12));
  var btn=document.getElementById("mb-watch-btn");
  function sync(){
    var w=get("mb_watchlist"),on=w.some(function(x){return x.slug===window.MB_VIEW.slug;});
    if(btn)btn.textContent=on?"★ In your Watchlist — tap to remove":"☆ Add to Watchlist";
  }
  if(btn){btn.addEventListener("click",function(){
    var w=get("mb_watchlist");
    if(w.some(function(x){return x.slug===window.MB_VIEW.slug;})){w=w.filter(function(x){return x.slug!==window.MB_VIEW.slug;});}
    else{w.unshift({slug:window.MB_VIEW.slug,name:window.MB_VIEW.name,price:window.MB_VIEW.price,url:window.MB_VIEW.url,ts:Date.now()});}
    set("mb_watchlist",w.slice(0,50));sync();
  });sync();}
}
function render(){
  var rv=get("mb_recent"),w=get("mb_watchlist");
  if(!rv.length&&!w.length)return;
  var base=(window.MB_BASE||"");
  function list(items){return items.map(function(x){return '<li><a href="'+base+x.url+'">'+x.name.replace(/</g,"&lt;")+'</a>'+(x.price?' — listed at '+x.price.replace(/</g,"&lt;"):'')+'</li>';}).join("");}
  var sec=document.createElement("section");sec.className="wrap";sec.id="mb-retention";
  sec.innerHTML=(w.length?'<h2>★ Your Watchlist</h2><ul>'+list(w)+'</ul>':"")
    +(rv.length?'<h2>🕘 Recently Viewed</h2><ul>'+list(rv)+'</ul>':"")
    +'<p class="fine">Prices saved here are the listed prices from when you viewed them — they are not live alerts. Tap a product to see its checked date and confirm the live price at the store.</p>';
  var main=document.querySelector("main");if(main)main.appendChild(sec);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
})();
