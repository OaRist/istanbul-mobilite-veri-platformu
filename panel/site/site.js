// Bütün sayfaların ortak betiği: üst menü, alt bilgi, sayı ve saat yazımı, hat arama kutusu, çizgi ve çubuk grafikler.
"use strict";

const AYLAR = en ? "January February March April May June July August September October November December".split(" ") : ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const RENK = { rayli: "#007673", karayolu: "#e9531e", deniz: "#247da3", gri: "#7896ab", lacivert: "#082c40" };
const KOYU = { "#e9531e": "#c8430f", "#247da3": "#07665f", "#7896ab": "#455f70", "#c3cbe0": "#455f70" };    // açık renkli çizginin yazısı, okunacak kadar koyu
const SAATLER = Array.from({ length: 24 }, (_, i) => i);

const sayi = (n, basamak = 0) => Number(n).toLocaleString(en?"en-GB":"tr-TR", { maximumFractionDigits: basamak });
const okunur = n => en ? (n>=1e6?sayi(n/1e6,1)+"M":n>=1e4?sayi(n/1000,1)+"k":sayi(n)) : (n >= 1e6 ? `${sayi(n / 1e6, 1)} milyon` : n >= 1e4 ? `${sayi(n / 1e3)} bin` : n >= 1e3 ? sayi(Math.round(n / 10) * 10) : sayi(n));   // 545229 -> 545 bin
const saat = s => `${String(s).padStart(2, "0")}${tr(".00",":00")}`;
const EKLER = "da de de te te te da de de da da de de te te te da de de da de de de te".split(" ");
const saatte = s => `${saat(s)}'${EKLER[s]}`;                                                                                                           // 18 -> 18.00'de, 4 -> 04.00'te
const tarih = (t, yil = false) => `${Number(t.slice(8, 10))} ${AYLAR[t.slice(5, 7) - 1]}${yil ? ` ${t.slice(0, 4)}` : ""}`;                         // 2024-03-11 -> 11 Mart
const yukle = ad => fetch(`veri/${ad}.json`).then(y => { if (!y.ok) throw new Error(`veri/${ad}.json okunamadı`); return y.json(); });
const sade = m => String(m).toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");                          // arama: şişli = sisli
const ortanca = d => { const s = [...d].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };    // ortadaki değer (medyan)
const toplam = d => d.reduce((a, b) => a + b, 0);
const ortalama = d => toplam(d) / d.length;
const turSinifi = t => (["Otobüs", "Metrobüs"].includes(t) ? "karayolu" : t === "Vapur" ? "deniz" : "rayli");

function el(ad, ozellik = {}, ...icerik) {
  const e = Object.assign(document.createElement(ad), ozellik);
  e.append(...icerik.flat().filter(i => i !== null && i !== undefined && i !== false));
  return e;
}

/* ---------- Üst menü, alt bilgi ve hazırlayan ---------- */

const github = (() => {    // GitHub Pages adresinden depo adresi: ad.github.io/depo -> github.com/ad/depo
  const [ad] = location.hostname.split("."), depo = location.pathname.split("/")[1];
  return location.hostname.endsWith(".github.io") ? `https://github.com/${ad}/${depo}` : "https://github.com/OaRist/istanbul-mobilite-veri-platformu";
})();

// A drawing of the bridge in elevation. Its grid is decorative, not a plot.
function bridgePrint(){
  const line=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}"/>`
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const tower=x=>`<g transform="translate(${x} 0)">
    <path d="M-10 284L-6 43H6L10 284Z" fill="#09324b"/>
    <path d="M-6 278L-4 48H0L-1 278Z" fill="#426d7e"/>
    <path fill="#092e44" d="M-14 276H14V287H-14ZM-18 287H18V291H-18Z"/>
    <rect x="-3" y="36" height="6" width="6" rx="1" fill="#ff5120"/>
    <path d="M-7 54h15m-15 9h15m-15 9h15" stroke="#fff4c3" stroke-width="1"/>
  </g>`
  const span=386, x0=258
  const suspension=repeat(31,i=>{
    const t=(i+1)/32
    return line(x0+t*span,47+558*t*(1-t),x0+t*span,206)
  })
  const anchor=repeat(17,i=>{
    const dx=12*(i+1),y=47+dx*.86-.00045*dx*dx
    return line(x0-dx,y,x0-dx,206)+line(x0+span+dx,y,x0+span+dx,206)
  })
  return `<svg viewBox="0 0 840 320" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="graph" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 30V0H30" stroke="#16566b" stroke-width=".7" opacity=".36" fill="none"/></pattern>
      <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fa4710"/><stop offset="1" stop-color="#ffad3a"/></linearGradient>
    </defs>
    <rect width="840" height="310" fill="url(#graph)"/>
    <circle cx="514" cy="151" r="100" fill="url(#sun)"/>
    <path fill="#78a7a8" d="M0 280L100 228l24 3 24-10 34 14 17-5 90 38 36-3 50 18 129-10 58-27 20 3 52-16 45 3 94-58 57 1 20-9V320H0Z"/>
    <path fill="#367582" d="M0 205l63 28 54 28 52 9 80 22 315-2 62-22 53-5 71-40 90-16V320H0Z"/>
    <g fill="#15465c">${repeat(85,i=>{
      const x=i*10,y=Math.min(292,238+Math.sin(i*.51)*9+Math.min(i,84-i)*2.25)-(i*19%17)
      return `<path d="M${x} ${y}l5 -3 5 3V300h-10Z"/>`
    })}</g>
    <path d="M0 292h840v28H0z" fill="#0b4059"/>
    <path d="M0 292H840M0 301h357m35-4h232m-437 13h186m321-10h140" stroke="#b8e1dd" stroke-width="1.4" fill="none"/>
    <g fill="none" stroke="#0a3a52" stroke-width="1.35">${suspension}${anchor}</g>
    <path d="M33 218Q145 144 258 47Q451 326 644 47Q765 151 861 218" fill="none" stroke="#092e44" stroke-width="4"/>
    ${tower(258)}${tower(644)}
    <g fill="#0b3145"><path d="M0 204h840v12H0z"/>${repeat(4,i=>`<rect x="${[73,160,744,815][i]}" y="209" width="6" height="65"/>`)}</g>
    <path d="M0 208H840" fill="none" stroke="#82bcc6" stroke-width="1.4"/>
    <g stroke="#0b4863" stroke-width="1" stroke-dasharray="4 4" opacity=".58"><path d="M258 0V316M644 0V316M55 45H790M72 19H815"/></g>
    <g fill="#ffeeba">${repeat(27,i=>`<circle cx="${40+i*30}" cy="212" r="1.35"/>`)}</g>
    <g class="bridge-traffic" fill="#fa541e"><rect x="292" y="197" width="16" height="7" rx="2"/><rect x="345" y="199" width="10" height="5" rx="2"/><rect x="510" y="198" width="11" height="6" rx="2"/><rect x="667" y="197" width="16" height="7" rx="2"/></g>
    <g fill="none" stroke="#0b374b" stroke-width="2.8" stroke-linecap="round"><path d="M348 69q10 -2 17 6 1-10 18-13m-62 25q8-1 12 4 3-6 10-7m274-63q-10-2-19 6-2-8-16-10"/></g>
  </svg>`
}

function cerceve(){
  const app=$('#app')
  app.insertAdjacentHTML('afterbegin',header())
  app.insertAdjacentHTML('beforeend',footer())
  initNav()
  if(en){
    $$('[data-en]').forEach(e=>e.textContent=e.dataset.en)
    document.title=$('h1').textContent+' · Istanbul Mobility Data Platform'
    if($('#sekmeler')) $('#sekmeler').ariaLabel='Explore'
    if($('.atla')) $('.atla').ariaLabel='On this page'
  }
  if($('.cable-art')) $('.cable-art').innerHTML=bridgePrint()
  if($('.sub-cover .coast')) $('.coast').insertAdjacentHTML('beforeend',vessel())
  if($('.atla')) {
    const anchors=$$('.atla a')
    const update=()=>anchors.forEach(a=>{
      if(a.hash===(location.hash.startsWith('#tablo-')?'#mimari':location.hash||'#adimlar'))a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
    addEventListener('hashchange',update);update()
  }
  const sectionIcons={hat:'rail',kopru:'dots',harita:'target'}
  for(const b of $$('[data-sekme]')){
    b.insertAdjacentHTML('afterbegin',icon(sectionIcons[b.dataset.sekme],19))
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,select')&&$('.arama input')){
      e.preventDefault();$('.arama input').focus()
    }
  })
}
cerceve()

// Panelin son hesaplandığı an: gece akışı her çalıştığında yenilenir. Panelin verisi henüz yoksa sayfada tek bir cümle durur.
async function aktarim() {
  const yanit = await fetch("veri/aktarim.json");
  if (yanit.status === 404) {
    document.querySelector("main").replaceChildren(el("section", { className: "kap bos-panel" },
      el("h1", {}, "Yayın hattı çalışıyor"), el("p", { className: "giris" }, "Denetim geçti ve bu sayfa yayına çıktı. Panel, verisi yazıldığında burada açılacak.")));
    return;
  }
  const { zaman } = await yanit.json();
  document.getElementById("aktarim").textContent = `${tr("Son hesaplama","Last calculated")} · ${tarih(zaman, true)} · ${zaman.slice(11).replace(":", tr(".",":"))}`;
}

/* ---------- Kişisel bulgu: bulgum.js ---------- */

// bulgum.js tek bir çağrıdan oluşur: bulgu(async () => ({ baslik, metin: ["...", "..."], cubuk: { ... } ya da cizgi: { ... }, not }))
// Bir hata olursa nedeni yalnızca önizlemede yazar; canlı panelde bölüm gizli kalır.
const onizleme = /^(localhost|127\.0\.0\.1)$|\.app\.github\.dev$/.test(location.hostname);
async function bulgu(hazirla) {
  const bolum = document.getElementById("bulgum");
  try {
    const b = await hazirla(), metinler = [b.metin].flat().filter(Boolean), kisi = await fetch("kunye.json").then(y => y.json()).catch(() => ({}));
    const bozuk = [b.baslik, b.not, ...metinler].filter(Boolean).find(m => /undefined|NaN|\[object/.test(m));
    if (!b.baslik || !metinler.length) throw new Error("başlık ya da metin boş");
    if (bozuk) throw new Error(`metinde hesaplanamayan bir değer var: "${bozuk}"`);
    if (!b.cubuk && !b.cizgi) throw new Error("grafik yok: cubuk ya da cizgi verilmeli");
    bolum.replaceChildren(el("div", { className: "ikili" },
      el("div", {}, el("h2", {}, b.baslik), metinler.map(m => el("p", {}, m)), el("p", { className: "kucuk" }, kisi.ad && el("span", {}, "Bulguyu hazırlayan: ", el("b", {}, kisi.ad), ". "), b.not || "")),
      el("div", { className: "grafik" }, el("canvas", { id: "bulgum-grafigi", role: "img", ariaLabel: b.baslik }))));
    bolum.hidden = false;
    if (b.cubuk) cubuk("bulgum-grafigi", b.cubuk); else cizgi("bulgum-grafigi", { ...b.cizgi, kesik: true });
  } catch (hata) { bulguHatasi(hata.message); }
}
function bulguHatasi(mesaj) {
  const bolum = document.getElementById("bulgum");
  if (!onizleme) { bolum.hidden = true; return; }
  bolum.replaceChildren(el("h2", {}, "Bulgu gösterilemedi"), el("p", { style: "margin-top: 14px" }, "panel/site/bulgum.js: ", el("b", {}, mesaj)), el("p", { className: "kucuk", style: "margin-top: 8px" }, "Bu satırı AI asistanınıza yapıştırın. Mesaj yalnızca önizlemede görünür."));
  bolum.hidden = false;
}
addEventListener("error", o => { if (/bulgum\.js/.test(o.filename)) bulguHatasi(`${o.message}, ${o.lineno}. satır`); });

/* ---------- Hat arama kutusu ---------- */

// kutu: boş bir div. secince(hat) seçilen hattın kaydıyla çağrılır. Hat kodu, güzergah ya da tür yazılabilir.
function hatArama(kutu, hatlar, secince, yer = tr("Hat veya istasyon ara","Search by line or station")) {
  const liste = el("ul", { id: `${kutu.id}-liste`, role: "listbox", hidden: true });
  const giris = el("input", { type: "text", placeholder: yer, autocomplete: "off", spellcheck: false, role: "combobox", ariaLabel: tr("Hat ara","Search for a line") });
  giris.setAttribute("aria-controls", liste.id);
  giris.setAttribute("aria-expanded", "false");
  const aranacak = hatlar.map(h => sade(`${h.a} ${h.k} ${h.g} ${h.t} ${routeText(h.t)} ${h.station || ""}`));
  let sonuc = [], sira = 0;
  const kapat = () => { giris.removeAttribute("aria-activedescendant"); liste.hidden = true; giris.setAttribute("aria-expanded", "false"); };
  const sec = h => { giris.value = ""; giris.blur(); kapat(); secince(h); };
  const goster = () => {
    const m = sade(giris.value.trim());
    sonuc = hatlar.map((h, i) => [h, h.station ? (!m ? 9 : sade(h.station) === m ? 0 : sade(h.station).startsWith(m) ? 1 : sade(h.station).includes(m) ? 3 : 9) : sade(h.a) === m || sade(h.k) === m ? 0 : sade(h.a).startsWith(m) ? 1 : aranacak[i].split(/[\s/()-]+/).some(p => p.startsWith(m)) ? 2 : aranacak[i].includes(m) ? 3 : 9])
      .filter(x => x[1] < 9).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]);
    sira = 0;
    giris.removeAttribute("aria-activedescendant");
    ciz();
    liste.scrollTop=0;
    liste.hidden = false;
    giris.setAttribute("aria-expanded", "true");
  };
  const ciz = () => liste.replaceChildren(...(sonuc.length ? sonuc.map((h, i) => {
    const li = el("li", { role: "option" }, hatKodu(h), el("span", {}, h.station || h.g, " ", el("span", { className: "kucuk" }, h.station ? tr("İstasyon","Station") : h.a === h.t ? "" : routeText(h.t))));
    li.id = `${liste.id}-${i}`;
    li.setAttribute("aria-selected", i === sira);
    if (i === sira) giris.setAttribute("aria-activedescendant", li.id);
    li.onmousedown = o => o.preventDefault();
    li.onclick = () => sec(h);
    return li;
  }) : [el("li", {}, tr("Bu adla bir hat yok. Kodu ya da güzergahtaki bir yeri deneyin.","No match. Try a line number or stop name."))]));
  giris.oninput = giris.onfocus = goster;
  giris.onblur = () => setTimeout(kapat, 120);
  giris.onkeydown = o => {
    if (o.key === "ArrowDown" || o.key === "ArrowUp") { o.preventDefault(); if(liste.hidden){goster();return;} sira = (sira + (o.key === "ArrowDown" ? 1 : sonuc.length - 1)) % Math.max(1, sonuc.length); ciz(); liste.children[sira]?.scrollIntoView({block:"nearest"}); }
    else if (o.key === "Enter" && !liste.hidden && sonuc[sira]) { o.preventDefault(); sec(sonuc[sira]); }
    else if (o.key === "Escape") kapat();
  };
  kutu.classList.add("arama");
  kutu.replaceChildren(giris, liste);
  kutu.insertAdjacentHTML("afterbegin",icon("search",21));
  return giris;
}
const routeText = h=>en?({Füniküler:"Funicular",Otobüs:"Bus",Metrobüs:"Metrobus",Tramvay:"Tram",Vapur:"Ferry",Teleferik:"Cable car",Tren:"Train"}[h]||h):h;
const hatKodu = h => el("span", { className: `kod ${turSinifi(h.t || h.tur)}`,style:"--line:"+({M2:"#08805b",M4:"#b33469",M5:"#794292",T1:"#2058a3",METROBUS:"#a3421e",MARMARAY:"#026780","500T":"#613c83"}[h.k]||"var(--accent)") }, routeText(h.a || h.ad));
const hatAdresi = h => `${subURL("kesfet")}#hat-${encodeURIComponent(h.k || h.hat)}`;

/* ---------- Grafikler (Chart.js) ---------- */

// Serinin adını çizginin yanına yazar; ayrı bir renk açıklaması gerekmez. Yer verilmezse ad, çizginin en yüksek noktasına gider;
// orada başka bir çizgi daha yukarıdaysa altına iner.
const ucEtiketi = {
  id: "ucEtiketi",
  afterDatasetsDraw(grafik) {
    const { ctx, chartArea: alan } = grafik, seriler = grafik.data.datasets, yazilan = [];
    if (!grafik.options.plugins.ucEtiketi?.acik) return;
    ctx.save();
    ctx.font = `700 13px ${Chart.defaults.font.family}`;
    seriler.forEach((s, i) => {
      if (!s.label || !grafik.isDatasetVisible(i)) return;
      const no = s.etiketNoktasi ?? s.data.indexOf(Math.max(...s.data)), n = grafik.getDatasetMeta(i).data[no];
      if (!n) return;
      const altta = s.etiketNoktasi === undefined && seriler.some((d, j) => j !== i && d.data[no] > s.data[no]);
      const w = ctx.measureText(s.label).width, x = Math.min(Math.max(alan.left, n.x - w / 2), alan.right - w);
      let y = n.y + (s.etiketKaydir ?? (altta ? 24 : -12));
      while (yazilan.some(o => Math.abs(o.y - y) < 16 && x < o.x + o.w && o.x < x + w)) y += 17;
      yazilan.push({ x, y, w });
      ctx.lineWidth = 5; ctx.strokeStyle = "#fff"; ctx.lineJoin = "round"; ctx.strokeText(s.label, x, y);
      ctx.fillStyle = s.etiketRengi || s.borderColor; ctx.fillText(s.label, x, y);
    });
    ctx.restore();
  },
};

function grafikAyarla() {
  Chart.defaults.font.family = 'Figtree, "Segoe UI", system-ui, sans-serif';
  Chart.defaults.font.size = 13;
  Chart.defaults.color = "#455f70";
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.animation = false;
}
const eskiGrafik = kutu => { Chart.getChart(kutu)?.destroy(); };
// Grafiğin üstündeki renk açıklaması: [["ad", renk], ...]
const renkAciklamasi = ogeler => ({ display: ogeler.length > 0, align: "start", onClick: null, labels: { boxWidth: 14, boxHeight: 14, padding: 14,
  generateLabels: () => ogeler.map(([text, r]) => ({ text, fillStyle: r, strokeStyle: r, lineWidth: 0, fontColor: "#0b2d41" })) } });

// cizgi("kimlik", { etiketler, seriler: [{ ad, veri, renk, kalin, nokta }], birim: "yolculuk", baslik: i => "..." })
// kesik (bulgum.js): değeri boş (null) olan saatte çizgi kesilir, iki yanı boş kalan değer nokta olarak görünür; sonraki seri öncekinin
// üstüne çizilir. Birden çok seri varsa adları çizgilerin yanında değil, grafiğin üstünde durur.
function cizgi(kimlik, { etiketler, seriler, birim = "", baslik, enAz, tikSayisi = innerWidth < 700 ? 6 : 9, kesik = false }) {
  grafikAyarla();
  const kutu = document.getElementById(kimlik), ustte = kesik && seriler.length > 1 ? seriler.filter(s => s.ad).map(s => [s.ad, s.renk]) : [];
  eskiGrafik(kutu);
  return new Chart(kutu, {
    type: "line", plugins: [ucEtiketi],
    data: { labels: etiketler, datasets: seriler.map((s, sira) => ({ label: s.ad, order: kesik ? -sira : 0, data: s.veri, borderColor: s.renk, backgroundColor: s.renk, borderWidth: s.kalin ?? 3.5, pointHoverRadius: 6,
      pointRadius: ({ dataIndex: i }) => (kesik && [s.veri[i - 1], s.veri[i + 1]].every(n => n === null || n === undefined) ? 6 : 0),
      cubicInterpolationMode: "monotone", spanGaps: !kesik, etiketNoktasi: s.nokta, etiketKaydir: s.kaydir, etiketRengi: s.etiketRengi ?? KOYU[s.renk] })) },
    options: { interaction: { mode: "index", intersect: false }, layout: { padding: { top: ustte.length ? 4 : 18 } },
      scales: { x: { grid: { display: false }, border: { color: "#bccfd3" }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: tikSayisi } },
                y: { beginAtZero: enAz === undefined, min: enAz, grid: { color: "#dce7e9" }, border: { display: false }, ticks: { maxTicksLimit: 6, callback: n => (n === 0 ? "0" : okunur(n)) } } },
      plugins: { ucEtiketi: { acik: !ustte.length }, legend: renkAciklamasi(ustte),
        tooltip: { displayColors: seriler.length > 1, padding: 12, backgroundColor: "#0b2d41", titleFont: { weight: 700 },
          callbacks: { title: t => (baslik ? baslik(t[0].dataIndex) : t[0].label), label: t => `${seriler.length > 1 ? `${t.dataset.label}: ` : ""}${sayi(t.parsed.y, t.parsed.y < 100 ? 1 : 0)} ${birim}`.trim() } } } },
  });
}

// cubuk("kimlik", { etiketler, veri, renk: "#007673" ya da her çubuğa bir renk, birim: "geçiş", aciklama: [["ad", renk]], not: i => "..." })
function cubuk(kimlik, { etiketler, veri, renk = RENK.rayli, birim = "", aciklama = [], not = () => "", tikSayisi = 8 }) {
  grafikAyarla();
  const kutu = document.getElementById(kimlik);
  eskiGrafik(kutu);
  return new Chart(kutu, {
    type: "bar",
    data: { labels: etiketler, datasets: [{ data: veri, backgroundColor: renk, borderRadius: 2, categoryPercentage: 1, barPercentage: .8 }] },
    options: { interaction: { mode: "index", intersect: false }, layout: { padding: { top: 4 } },
      scales: { x: { grid: { display: false }, border: { color: "#bccfd3" }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: tikSayisi } },
                y: { beginAtZero: true, grid: { color: "#dce7e9" }, border: { display: false }, ticks: { maxTicksLimit: 6, callback: n => (n === 0 ? "0" : okunur(n)) } } },
      plugins: {
        legend: renkAciklamasi(aciklama),
        tooltip: { displayColors: false, padding: 12, backgroundColor: "#0b2d41", callbacks: { label: t => `${sayi(t.parsed.y)} ${birim}`.trim(), afterLabel: t => not(t.dataIndex) } } } },
  });
}

document.addEventListener("DOMContentLoaded", () => { aktarim().catch(() => null); });
