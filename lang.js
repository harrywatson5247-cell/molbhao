/* MolBhao multi-language: auto-detect + manual switcher. Translates UI text on every page. */
(function(){
"use strict";
var SUPPORTED={en:"English",ur:"اردو",ar:"العربية",es:"Español",hi:"हिन्दी",fr:"Français",de:"Deutsch",pt:"Português",ru:"Русский",id:"Bahasa Indonesia"};
var RTL={ur:1,ar:1};
var T={
ur:{Tools:"ٹولز",Store:"اسٹور",Categories:"زمرے",Guides:"رہنما",About:"ہمارے بارے میں",Contact:"رابطہ",Home:"ہوم","Privacy Policy":"رازداری پالیسی","Terms of Use":"استعمال کی شرائط","Popular tools":"مقبول ٹولز","Helpful guides":"مددگار رہنما","Featured comparisons":"منتخب موازنہ","Shop by age":"عمر کے حساب سے خریداری","Compare Prices ↓":"قیمتیں موازنہ کریں ↓","Browse the tools ↓":"ٹولز دیکھیں ↓","How privacy works":"رازداری کیسے کام کرتی ہے","Admin Login":"ایڈمن لاگ ان","Free Online Tools That":"مفت آن لائن ٹولز جو","Run in Your Browser":"آپ کے براؤزر میں چلتے ہیں","No uploads":"کوئی اپ لوڈ نہیں","Files stay on your device":"فائلیں آپ کے آلے پر ہی رہتی ہیں","Live price →":"اصل قیمت →","Compare Prices,":"قیمتیں موازنہ کریں،","Then Buy the Cheapest":"پھر سب سے سستا خریدیں"},
ar:{Tools:"الأدوات",Store:"المتجر",Categories:"الفئات",Guides:"الأدلة",About:"من نحن",Contact:"اتصل بنا",Home:"الرئيسية","Privacy Policy":"سياسة الخصوصية","Terms of Use":"شروط الاستخدام","Popular tools":"الأدوات الشائعة","Helpful guides":"أدلة مفيدة","Featured comparisons":"مقارنات مميزة","Shop by age":"تسوق حسب العمر","Compare Prices ↓":"قارن الأسعار ↓","Browse the tools ↓":"تصفح الأدوات ↓","How privacy works":"كيف تعمل الخصوصية","Admin Login":"دخول المدير","Free Online Tools That":"أدوات مجانية عبر الإنترنت","Run in Your Browser":"تعمل في متصفحك","No uploads":"بدون رفع ملفات","Files stay on your device":"تبقى الملفات على جهازك","Live price →":"السعر المباشر →"},
es:{Tools:"Herramientas",Store:"Tienda",Categories:"Categorías",Guides:"Guías",About:"Nosotros",Contact:"Contacto",Home:"Inicio","Privacy Policy":"Política de privacidad","Terms of Use":"Términos de uso","Popular tools":"Herramientas populares","Helpful guides":"Guías útiles","Featured comparisons":"Comparaciones destacadas","Shop by age":"Comprar por edad","Compare Prices ↓":"Comparar precios ↓","Browse the tools ↓":"Ver herramientas ↓","How privacy works":"Cómo funciona la privacidad","Admin Login":"Acceso admin","Free Online Tools That":"Herramientas en línea gratuitas que","Run in Your Browser":"funcionan en tu navegador","No uploads":"Sin subidas","Files stay on your device":"Tus archivos permanecen en tu dispositivo","Live price →":"Precio en vivo →"},
hi:{Tools:"टूल्स",Store:"स्टोर",Categories:"श्रेणियाँ",Guides:"गाइड",About:"हमारे बारे में",Contact:"संपर्क",Home:"होम","Privacy Policy":"गोपनीयता नीति","Terms of Use":"उपयोग की शर्तें","Popular tools":"लोकप्रिय टूल्स","Helpful guides":"मददगार गाइड","Featured comparisons":"चुनी हुई तुलना","Shop by age":"उम्र के हिसाब से खरीदें","Compare Prices ↓":"कीमतें तुलना करें ↓","Browse the tools ↓":"टूल्स देखें ↓","How privacy works":"गोपनीयता कैसे काम करती है","Admin Login":"एडमिन लॉगिन","Free Online Tools That":"मुफ़्त ऑनलाइन टूल्स जो","Run in Your Browser":"आपके ब्राउज़र में चलते हैं","No uploads":"कोई अपलोड नहीं","Files stay on your device":"फ़ाइलें आपके डिवाइस पर ही रहती हैं","Live price →":"लाइव कीमत →"},
fr:{Tools:"Outils",Store:"Boutique",Categories:"Catégories",Guides:"Guides",About:"À propos",Contact:"Contact",Home:"Accueil","Privacy Policy":"Politique de confidentialité","Terms of Use":"Conditions d'utilisation","Popular tools":"Outils populaires","Compare Prices ↓":"Comparer les prix ↓","Browse the tools ↓":"Voir les outils ↓","Admin Login":"Connexion admin"},
de:{Tools:"Tools",Store:"Shop",Categories:"Kategorien",Guides:"Anleitungen",About:"Über uns",Contact:"Kontakt",Home:"Start","Privacy Policy":"Datenschutz","Terms of Use":"Nutzungsbedingungen","Popular tools":"Beliebte Tools","Compare Prices ↓":"Preise vergleichen ↓","Browse the tools ↓":"Tools ansehen ↓","Admin Login":"Admin-Login"},
pt:{Tools:"Ferramentas",Store:"Loja",Categories:"Categorias",Guides:"Guias",About:"Sobre",Contact:"Contato",Home:"Início","Privacy Policy":"Política de privacidade","Terms of Use":"Termos de uso","Popular tools":"Ferramentas populares","Compare Prices ↓":"Comparar preços ↓","Browse the tools ↓":"Ver ferramentas ↓","Admin Login":"Login admin"},
ru:{Tools:"Инструменты",Store:"Магазин",Categories:"Категории",Guides:"Гиды",About:"О нас",Contact:"Контакты",Home:"Главная","Privacy Policy":"Политика конфиденциальности","Terms of Use":"Условия использования","Popular tools":"Популярные инструменты","Compare Prices ↓":"Сравнить цены ↓","Browse the tools ↓":"Смотреть инструменты ↓","Admin Login":"Вход для админа"},
id:{Tools:"Alat",Store:"Toko",Categories:"Kategori",Guides:"Panduan",About:"Tentang",Contact:"Kontak",Home:"Beranda","Privacy Policy":"Kebijakan privasi","Terms of Use":"Ketentuan penggunaan","Popular tools":"Alat populer","Compare Prices ↓":"Bandingkan harga ↓","Browse the tools ↓":"Lihat alat ↓","Admin Login":"Login admin"}
};
function pick(){
  var saved=null; try{saved=localStorage.getItem("mb-lang");}catch(e){}
  if(saved&&SUPPORTED[saved])return saved;
  var nav=(navigator.language||"en").slice(0,2).toLowerCase();
  return SUPPORTED[nav]?nav:"en";
}
var lang=pick();
function translate(root){
  var dict=T[lang]; if(!dict)return;
  var walker=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
    var p=n.parentNode; if(!p||/SCRIPT|STYLE|TEXTAREA/.test(p.tagName))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;}});
  var nodes=[]; while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){
    var key=n.nodeValue.trim();
    if(dict[key]){n.nodeValue=n.nodeValue.replace(key,dict[key]);}
  });
  document.querySelectorAll("[placeholder]").forEach(function(el){
    var k=(el.getAttribute("placeholder")||"").trim(); if(dict[k])el.setAttribute("placeholder",dict[k]);
  });
}
function apply(l){
  lang=l; try{localStorage.setItem("mb-lang",l);}catch(e){}
  document.documentElement.lang=l;
  document.documentElement.dir=RTL[l]?"rtl":"ltr";
  if(l!=="en"){translate(document.body);}
  var sel=document.getElementById("mb-lang-sel"); if(sel)sel.value=l;
}
function buildSwitcher(){
  var nav=document.querySelector(".main-nav"); if(!nav||document.getElementById("mb-lang-sel"))return;
  var sel=document.createElement("select");
  sel.id="mb-lang-sel"; sel.className="lang-sel"; sel.setAttribute("aria-label","Language");
  Object.keys(SUPPORTED).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent="🌐 "+SUPPORTED[k];sel.appendChild(o);});
  sel.value=lang;
  sel.addEventListener("change",function(){apply(sel.value); if(sel.value==="en")location.reload();});
  nav.appendChild(sel);
}
document.addEventListener("DOMContentLoaded",function(){
  buildSwitcher(); apply(lang);
  var mo=new MutationObserver(function(muts){ if(lang!=="en"){ muts.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1)translate(n); }); }); }});
  mo.observe(document.body,{childList:true,subtree:true});
});
})();
