/* PriceVista multi-language: auto-detect + manual switcher. Translates UI text on every page. */
(function(){
"use strict";
var SUPPORTED={en:"English",ur:"اردو","ur-rom":"Roman Urdu",ar:"العربية",es:"Español",hi:"हिन्दी",fr:"Français",de:"Deutsch",pt:"Português",ru:"Русский",id:"Bahasa Indonesia"};
var RTL={ur:1,ar:1};
var T={
ur:{Tools:"ٹولز",Store:"اسٹور",Categories:"زمرے",Guides:"رہنما",About:"ہمارے بارے میں",Contact:"رابطہ",Home:"ہوم","Privacy Policy":"رازداری پالیسی","Terms of Use":"استعمال کی شرائط","Affiliate Disclosure":"ایفیلیٹ انکشاف","Popular tools":"مقبول ٹولز","Helpful guides":"مددگار رہنما","Featured comparisons":"منتخب موازنہ","Shop by age":"عمر کے حساب سے خریداری","Compare Prices ↓":"قیمتیں موازنہ کریں ↓","Browse the tools ↓":"ٹولز دیکھیں ↓","How privacy works":"رازداری کیسے کام کرتی ہے","Admin Login":"ایڈمن لاگ ان","Free Online Tools That":"مفت آن لائن ٹولز جو","Run in Your Browser":"آپ کے براؤزر میں چلتے ہیں","No uploads":"کوئی اپ لوڈ نہیں","Files stay on your device":"فائلیں آپ کے آلے پر ہی رہتی ہیں","Live price →":"اصل قیمت →","Compare Prices,":"قیمتیں موازنہ کریں،","Then Buy the Cheapest":"پھر سب سے سستا خریدیں"},
ar:{Tools:"الأدوات",Store:"المتجر",Categories:"الفئات",Guides:"الأدلة",About:"من نحن",Contact:"اتصل بنا",Home:"الرئيسية","Privacy Policy":"سياسة الخصوصية","Terms of Use":"شروط الاستخدام","Affiliate Disclosure":"إفصاح الشركاء","Popular tools":"الأدوات الشائعة","Helpful guides":"أدلة مفيدة","Featured comparisons":"مقارنات مميزة","Shop by age":"تسوق حسب العمر","Compare Prices ↓":"قارن الأسعار ↓","Browse the tools ↓":"تصفح الأدوات ↓","How privacy works":"كيف تعمل الخصوصية","Admin Login":"دخول المدير","Free Online Tools That":"أدوات مجانية عبر الإنترنت","Run in Your Browser":"تعمل في متصفحك","No uploads":"بدون رفع ملفات","Files stay on your device":"تبقى الملفات على جهازك","Live price →":"السعر المباشر →"},
es:{Tools:"Herramientas",Store:"Tienda",Categories:"Categorías",Guides:"Guías",About:"Nosotros",Contact:"Contacto",Home:"Inicio","Privacy Policy":"Política de privacidad","Terms of Use":"Términos de uso","Affiliate Disclosure":"Divulgación de afiliados","Popular tools":"Herramientas populares","Helpful guides":"Guías útiles","Featured comparisons":"Comparaciones destacadas","Shop by age":"Comprar por edad","Compare Prices ↓":"Comparar precios ↓","Browse the tools ↓":"Ver herramientas ↓","How privacy works":"Cómo funciona la privacidad","Admin Login":"Acceso admin","Free Online Tools That":"Herramientas en línea gratuitas que","Run in Your Browser":"funcionan en tu navegador","No uploads":"Sin subidas","Files stay on your device":"Tus archivos permanecen en tu dispositivo","Live price →":"Precio en vivo →"},
hi:{Tools:"टूल्स",Store:"स्टोर",Categories:"श्रेणियाँ",Guides:"गाइड",About:"हमारे बारे में",Contact:"संपर्क",Home:"होम","Privacy Policy":"गोपनीयता नीति","Terms of Use":"उपयोग की शर्तें","Affiliate Disclosure":"एफिलिएट प्रकटीकरण","Popular tools":"लोकप्रिय टूल्स","Helpful guides":"मददगार गाइड","Featured comparisons":"चुनी हुई तुलना","Shop by age":"उम्र के हिसाब से खरीदें","Compare Prices ↓":"कीमतें तुलना करें ↓","Browse the tools ↓":"टूल्स देखें ↓","How privacy works":"गोपनीयता कैसे काम करती है","Admin Login":"एडमिन लॉगिन","Free Online Tools That":"मुफ़्त ऑनलाइन टूल्स जो","Run in Your Browser":"आपके ब्राउज़र में चलते हैं","No uploads":"कोई अपलोड नहीं","Files stay on your device":"फ़ाइलें आपके डिवाइस पर ही रहती हैं","Live price →":"लाइव कीमत →"},
fr:{Tools:"Outils",Store:"Boutique",Categories:"Catégories",Guides:"Guides",About:"À propos",Contact:"Contact",Home:"Accueil","Privacy Policy":"Politique de confidentialité","Terms of Use":"Conditions d'utilisation","Affiliate Disclosure":"Divulgation d'affiliation","Popular tools":"Outils populaires","Compare Prices ↓":"Comparer les prix ↓","Browse the tools ↓":"Voir les outils ↓","Admin Login":"Connexion admin"},
de:{Tools:"Tools",Store:"Shop",Categories:"Kategorien",Guides:"Anleitungen",About:"Über uns",Contact:"Kontakt",Home:"Start","Privacy Policy":"Datenschutz","Terms of Use":"Nutzungsbedingungen","Affiliate Disclosure":"Affiliate-Offenlegung","Popular tools":"Beliebte Tools","Compare Prices ↓":"Preise vergleichen ↓","Browse the tools ↓":"Tools ansehen ↓","Admin Login":"Admin-Login"},
pt:{Tools:"Ferramentas",Store:"Loja",Categories:"Categorias",Guides:"Guias",About:"Sobre",Contact:"Contato",Home:"Início","Privacy Policy":"Política de privacidade","Terms of Use":"Termos de uso","Affiliate Disclosure":"Divulgação de afiliados","Popular tools":"Ferramentas populares","Compare Prices ↓":"Comparar preços ↓","Browse the tools ↓":"Ver ferramentas ↓","Admin Login":"Login admin"},
ru:{Tools:"Инструменты",Store:"Магазин",Categories:"Категории",Guides:"Гиды",About:"О нас",Contact:"Контакты",Home:"Главная","Privacy Policy":"Политика конфиденциальности","Terms of Use":"Условия использования","Affiliate Disclosure":"Раскрытие партнёрских ссылок","Popular tools":"Популярные инструменты","Compare Prices ↓":"Сравнить цены ↓","Browse the tools ↓":"Смотреть инструменты ↓","Admin Login":"Вход для админа"},
id:{Tools:"Alat",Store:"Toko",Categories:"Kategori",Guides:"Panduan",About:"Tentang",Contact:"Kontak",Home:"Beranda","Privacy Policy":"Kebijakan privasi","Terms of Use":"Ketentuan penggunaan","Affiliate Disclosure":"Pengungkapan Afiliasi","Popular tools":"Alat populer","Compare Prices ↓":"Bandingkan harga ↓","Browse the tools ↓":"Lihat alat ↓","Admin Login":"Login admin"}
};
var EXTRA={
ur:{"Today's Top Savings":"آج کی سب سے بڑی بچت","Frequently Asked Questions":"اکثر پوچھے جانے والے سوالات","Best Deals":"بہترین ڈیلز","Price Alerts":"قیمت الرٹس","Price History":"قیمت کی تاریخ","How It Works":"یہ کیسے کام کرتا ہے","Popular Categories":"مقبول زمرے","Today's Best Deals":"آج کی بہترین ڈیلز","Trending Products":"ٹرینڈنگ مصنوعات","Find the Best Price.":"بہترین قیمت تلاش کریں۔","Anywhere in the World.":"دنیا میں کہیں بھی۔","Search":"تلاش کریں","Compare Prices →":"قیمتیں موازنہ کریں →"},
ar:{"Today's Top Savings":"أكبر توفير اليوم","Frequently Asked Questions":"الأسئلة الشائعة","Best Deals":"أفضل العروض","Price Alerts":"تنبيهات الأسعار","Price History":"سجل الأسعار","How It Works":"كيف يعمل","Popular Categories":"الفئات الشائعة","Today's Best Deals":"أفضل عروض اليوم","Trending Products":"المنتجات الرائجة","Find the Best Price.":"اعثر على أفضل سعر.","Anywhere in the World.":"في أي مكان في العالم.","Search":"بحث","Compare Prices →":"قارن الأسعار →"},
es:{"Today's Top Savings":"El mayor ahorro de hoy","Frequently Asked Questions":"Preguntas frecuentes","Best Deals":"Mejores ofertas","Price Alerts":"Alertas de precios","Price History":"Historial de precios","How It Works":"Cómo funciona","Popular Categories":"Categorías populares","Today's Best Deals":"Mejores ofertas de hoy","Trending Products":"Productos en tendencia","Find the Best Price.":"Encuentra el mejor precio.","Anywhere in the World.":"En cualquier parte del mundo.","Search":"Buscar","Compare Prices →":"Comparar precios →"},
hi:{"Today's Top Savings":"आज की सबसे बड़ी बचत","Frequently Asked Questions":"अक्सर पूछे जाने वाले सवाल","Best Deals":"बेस्ट डील्स","Price Alerts":"कीमत अलर्ट","Price History":"कीमत इतिहास","How It Works":"यह कैसे काम करता है","Popular Categories":"लोकप्रिय श्रेणियाँ","Today's Best Deals":"आज की बेस्ट डील्स","Trending Products":"ट्रेंडिंग उत्पाद","Find the Best Price.":"सबसे अच्छी कीमत खोजें।","Anywhere in the World.":"दुनिया में कहीं भी।","Search":"खोजें","Compare Prices →":"कीमतें तुलना करें →"},
fr:{"Today's Top Savings":"La meilleure économie du jour","Frequently Asked Questions":"Questions fréquentes","Best Deals":"Meilleures offres","Price Alerts":"Alertes prix","Price History":"Historique des prix","How It Works":"Comment ça marche","Popular Categories":"Catégories populaires","Today's Best Deals":"Offres du jour","Trending Products":"Produits tendance","Find the Best Price.":"Trouvez le meilleur prix.","Anywhere in the World.":"Partout dans le monde.","Search":"Rechercher","Compare Prices →":"Comparer les prix →"},
de:{"Today's Top Savings":"Die Top-Ersparnis des Tages","Frequently Asked Questions":"Häufige Fragen","Best Deals":"Top-Angebote","Price Alerts":"Preisalarme","Price History":"Preisverlauf","How It Works":"So funktioniert es","Popular Categories":"Beliebte Kategorien","Today's Best Deals":"Top-Angebote des Tages","Trending Products":"Trendende Produkte","Find the Best Price.":"Finden Sie den besten Preis.","Anywhere in the World.":"Überall auf der Welt.","Search":"Suchen","Compare Prices →":"Preise vergleichen →"},
pt:{"Today's Top Savings":"A maior economia de hoje","Frequently Asked Questions":"Perguntas frequentes","Best Deals":"Melhores ofertas","Price Alerts":"Alertas de preço","Price History":"Histórico de preços","How It Works":"Como funciona","Popular Categories":"Categorias populares","Today's Best Deals":"Melhores ofertas de hoje","Trending Products":"Produtos em alta","Find the Best Price.":"Encontre o melhor preço.","Anywhere in the World.":"Em qualquer lugar do mundo.","Search":"Pesquisar","Compare Prices →":"Comparar preços →"},
ru:{"Today's Top Savings":"Лучшая экономия дня","Frequently Asked Questions":"Частые вопросы","Best Deals":"Лучшие предложения","Price Alerts":"Оповещения о ценах","Price History":"История цен","How It Works":"Как это работает","Popular Categories":"Популярные категории","Today's Best Deals":"Лучшие предложения дня","Trending Products":"Популярные товары","Find the Best Price.":"Найдите лучшую цену.","Anywhere in the World.":"В любой точке мира.","Search":"Поиск","Compare Prices →":"Сравнить цены →"},
id:{"Today's Top Savings":"Penghematan Terbesar Hari Ini","Frequently Asked Questions":"Pertanyaan Umum","Best Deals":"Penawaran Terbaik","Price Alerts":"Peringatan Harga","Price History":"Riwayat Harga","How It Works":"Cara Kerja","Popular Categories":"Kategori Populer","Today's Best Deals":"Penawaran Terbaik Hari Ini","Trending Products":"Produk Trending","Find the Best Price.":"Temukan Harga Terbaik.","Anywhere in the World.":"Di Mana Saja di Dunia.","Search":"Cari","Compare Prices →":"Bandingkan harga →"}
};
Object.keys(EXTRA).forEach(function(k){T[k]=Object.assign({},EXTRA[k],T[k]||{});});
T["ur-rom"]={Tools:"Tools",Store:"Store",Categories:"Categories",Guides:"Guides",About:"Hamare Baray Mein",Contact:"Rabta",Home:"Home","Privacy Policy":"Privacy Policy","Terms of Use":"Istimal Ki Sharait","Affiliate Disclosure":"Affiliate Disclosure","Popular tools":"Maqbool Tools","Helpful guides":"Madadgar Guides","Featured comparisons":"Numayan Mawaznay","Shop by age":"Umar Ke Hisab Se Kharidari","Compare Prices ↓":"Qeematein Compare Karein ↓","Browse the tools ↓":"Tools Dekhein ↓","How privacy works":"Privacy Kaise Kaam Karti Hai","Admin Login":"Admin Login","Free Online Tools That":"Muft Online Tools Jo","Run in Your Browser":"Aap Ke Browser Mein Chalte Hain","No uploads":"Koi Upload Nahi","Files stay on your device":"Files Aap Ke Device Par Hi Rehti Hain","Live price →":"Live Price →","Compare Prices,":"Qeematein Compare Karein,","Then Buy the Cheapest":"Phir Sab Se Sasta Khareedein","Today's Top Savings":"Aaj Ki Sab Se Bari Bachat","Frequently Asked Questions":"Aksar Poochay Jane Walay Sawalat","Best Deals":"Behtareen Deals","Price Alerts":"Price Alerts","Price History":"Price History","How It Works":"Ye Kaise Kaam Karta Hai","Popular Categories":"Maqbool Categories","Today's Best Deals":"Aaj Ki Behtareen Deals","Trending Products":"Trending Products","Find the Best Price.":"Behtareen Qeemat Talash Karein.","Anywhere in the World.":"Duniya Mein Kahin Bhi.","Search":"Search Karein","Compare Prices →":"Qeematein Compare Karein →"};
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
    if(dict[key]){n.nodeValue=n.nodeValue.replace(key,dict[key]);return;}
    var bare=key.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]+$/u,"").trim();
    if(bare&&bare!==key&&dict[bare]){n.nodeValue=n.nodeValue.replace(bare,dict[bare]);}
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
