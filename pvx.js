/* PriceVista currency converter (Pass A3).
   Converts the USD listed prices already printed on the page into the
   visitor's chosen currency (USD / PKR / GBP / EUR). Converted prices are
   ESTIMATES: they get an "≈" prefix and the original listed USD price stays
   visible (sub-line on cards, title on comparison rows). Rates come from
   open.er-api.com at runtime, are cached in localStorage, and fall back to
   the dated static rates below when the network is unavailable. */
(function(){
"use strict";
var FALLBACK={date:"2 Dec 2026",rates:{USD:1,PKR:276.750176,GBP:0.767414,EUR:0.919351}};
var SYM={USD:"$",PKR:"Rs ",GBP:"£",EUR:"€"};
var DEC={USD:2,PKR:0,GBP:2,EUR:2};
var CODES=["USD","PKR","GBP","EUR"];
var rates=FALLBACK.rates, ratesDate=FALLBACK.date, cur="USD";
try{
  var savedCur=localStorage.getItem("pv-cur");
  if(savedCur&&SYM[savedCur])cur=savedCur;
  var cached=localStorage.getItem("pv-rates");
  if(cached){var cj=JSON.parse(cached); if(cj&&cj.rates&&cj.rates.PKR){rates=cj.rates; ratesDate=cj.date||ratesDate;}}
}catch(e){}
function fmtDate(utcStr){
  var d=new Date(utcStr); if(isNaN(d))return ratesDate;
  var M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return d.getUTCDate()+" "+M[d.getUTCMonth()]+" "+d.getUTCFullYear();
}
function fmt(usd){
  if(cur==="USD"||!rates[cur])return null;
  var v=usd*rates[cur];
  return "≈ "+SYM[cur]+v.toLocaleString("en-US",{minimumFractionDigits:DEC[cur],maximumFractionDigits:DEC[cur]});
}
function parseUSD(txt){
  var m=/\$\s*([0-9][0-9,]*(?:\.[0-9]+)?)/.exec(txt||"");
  return m?parseFloat(m[1].replace(/,/g,"")):null;
}
function convertPriceEl(el){
  /* .pv-price on cards: first text node carries the price ("$179 "). */
  var node=null;
  for(var i=0;i<el.childNodes.length;i++){if(el.childNodes[i].nodeType===3&&el.childNodes[i].nodeValue.trim().length){node=el.childNodes[i];break;}}
  if(!node)return;
  if(el.getAttribute("data-origtext")===null)el.setAttribute("data-origtext",node.nodeValue);
  var orig=el.getAttribute("data-origtext");
  var usd=parseUSD(orig);
  var sib=el.nextElementSibling;
  var origEl=(sib&&sib.classList&&sib.classList.contains("pv-orig"))?sib:null;
  if(cur==="USD"||usd===null){
    node.nodeValue=orig;
    if(origEl)origEl.parentNode.removeChild(origEl);
    el.removeAttribute("title");
    return;
  }
  node.nodeValue=fmt(usd)+" ";
  el.setAttribute("title","Listed: "+orig.trim());
  if(!origEl){
    origEl=document.createElement("div");
    origEl.className="pv-orig";
    el.parentNode.insertBefore(origEl,el.nextSibling);
  }
  origEl.textContent="Listed: "+orig.trim();
}
function convertRowEl(el){
  /* .pv-row-price in comparison rows: whole text is the price. */
  if(el.getAttribute("data-origtext")===null)el.setAttribute("data-origtext",el.textContent);
  var orig=el.getAttribute("data-origtext");
  var usd=parseUSD(orig);
  if(cur==="USD"||usd===null){el.textContent=orig; el.removeAttribute("title"); return;}
  el.textContent=fmt(usd);
  el.setAttribute("title","Listed: "+orig.trim());
}
function applyNotes(){
  var els=document.querySelectorAll(".pv-price-note-global");
  for(var i=0;i<els.length;i++){
    var el=els[i];
    if(el.getAttribute("data-deftext")===null)el.setAttribute("data-deftext",el.textContent);
    if(cur==="USD"){el.textContent=el.getAttribute("data-deftext");}
    else{el.textContent="Prices converted from USD at the rate of "+ratesDate+" — estimates only; stores charge in their own currency.";}
  }
}
function applyAll(root){
  var scope=root||document;
  var a=scope.querySelectorAll?scope.querySelectorAll(".pv-price"):[];
  for(var i=0;i<a.length;i++)convertPriceEl(a[i]);
  var b=scope.querySelectorAll?scope.querySelectorAll(".pv-row-price"):[];
  for(var j=0;j<b.length;j++)convertRowEl(b[j]);
  if(!root)applyNotes();
}
function setCur(c){
  if(!SYM[c])return;
  cur=c;
  try{localStorage.setItem("pv-cur",c);}catch(e){}
  var sel=document.getElementById("pv-cur-sel"); if(sel)sel.value=c;
  applyAll();
}
function buildSelector(){
  if(document.getElementById("pv-cur-sel"))return;
  var nav=document.querySelector(".main-nav"); if(!nav)return;
  var sel=document.createElement("select");
  sel.id="pv-cur-sel"; sel.className="lang-sel pv-cur-sel"; sel.setAttribute("aria-label","Currency");
  CODES.forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent="💱 "+c;sel.appendChild(o);});
  sel.value=cur;
  sel.addEventListener("change",function(){setCur(sel.value);});
  var langSel=document.getElementById("mb-lang-sel");
  if(langSel&&langSel.parentNode===nav)nav.insertBefore(sel,langSel.nextSibling);
  else nav.appendChild(sel);
}
window.PVX={apply:applyAll,setCur:setCur,fmt:fmt,parse:parseUSD,get cur(){return cur;},get ratesDate(){return ratesDate;}};
document.addEventListener("DOMContentLoaded",function(){
  buildSelector();
  applyAll();
  if("MutationObserver" in window){
    var pending=false;
    var mo=new MutationObserver(function(muts){
      var relevant=false;
      for(var i=0;i<muts.length&&!relevant;i++){
        for(var j=0;j<muts[i].addedNodes.length;j++){
          var n=muts[i].addedNodes[j];
          if(n.nodeType===1&&(n.querySelector&&(n.querySelector(".pv-price,.pv-row-price")||n.classList.contains("pv-price")||n.classList.contains("pv-row-price"))))relevant=true;
        }
      }
      if(relevant&&!pending){pending=true;setTimeout(function(){pending=false;applyAll(document);},30);}
    });
    mo.observe(document.body,{childList:true,subtree:true});
  }
  /* Refresh rates in the background; re-apply if they change anything. */
  try{
    fetch("https://open.er-api.com/v6/latest/USD").then(function(r){return r.json();}).then(function(d){
      if(d&&d.result==="success"&&d.rates&&d.rates.PKR&&d.rates.GBP&&d.rates.EUR){
        rates={USD:1,PKR:d.rates.PKR,GBP:d.rates.GBP,EUR:d.rates.EUR};
        ratesDate=fmtDate(d.time_last_update_utc);
        try{localStorage.setItem("pv-rates",JSON.stringify({date:ratesDate,rates:rates}));}catch(e){}
        if(cur!=="USD")applyAll();
      }
    }).catch(function(){});
  }catch(e){}
});
})();
