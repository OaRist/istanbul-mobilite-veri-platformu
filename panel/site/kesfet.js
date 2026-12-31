// Keşfet sayfası: hatlar, köprüler ve trafik haritası. Adresin sonu açık olanı söyler: #hat-M2, #hat-M2:Seyrantepe, #kopru-1, #harita
"use strict";

const GUNLER = en ? ["Weekday", "Saturday", "Sunday"] : ["Hafta içi", "Cumartesi", "Pazar"];
const week = tr("Hafta içi","Weekday"), weekend = tr("Hafta sonu","Weekend");
const titleEnd = tr("İstanbul Mobilite Veri Platformu", "Istanbul Mobility Data Platform");
const dayName = value => en ? ({"Pazartesi":"Monday","Salı":"Tuesday","Çarşamba":"Wednesday","Perşembe":"Thursday","Cuma":"Friday","Cumartesi":"Saturday","Pazar":"Sunday","Yarıyıl tatili":"School break","Yılbaşı":"New Year’s Day","Ramazan":"Ramadan"}[value] || value) : value;
const byHour=tr("Saat saat","Hourly"), byDay=tr("Gün gün","Daily"), quarter=tr("Ocak–Mart 2024","Jan–Mar 2024");
const trips=tr("yolculuk","trips"),entries=tr("geçiş","entries"),speedUnit=tr("km/sa","km/h");
let viewNo=0;
function clearCharts() { gorunum().querySelectorAll("canvas").forEach(eskiGrafik); }
const GUN_SERISI = [{ renk: RENK.rayli, kalin: 4.5 }, { renk: RENK.karayolu, etiketRengi: "#c8430f" }, { renk: RENK.gri, etiketRengi: "#455f70" }];
const saatEtiketi = SAATLER.map(i => String(i).padStart(2, "0"));
const arasi = i => `${saat(i)}–${saat((i + 1) % 24)}`;
const topla = d => d.reduce((a, b) => a + b, 0);
const enBuyuk = (d, bas = 0, son = 23) => { let i = bas; for (let s = bas; s <= son; s++) if (d[s] !== null && (d[i] === null || d[s] > d[i])) i = s; return i; };
const enKucuk = (d, bas = 0, son = 23) => { let i = bas; for (let s = bas; s <= son; s++) if (d[s] !== null && (d[i] === null || d[s] < d[i])) i = s; return i; };
const gorunum = () => document.getElementById("gorunum");
const kalin = m => el("b", {}, m);

function secenekler(liste, secili, degisince) {
  const kutu = el("div", { className: "secenekler" });
  kutu.append(...liste.map(([deger, ad]) => {
    const b = el("button", { type: "button" }, ad);
    b.setAttribute("aria-pressed", deger === secili);
    b.onclick = () => { for (const x of kutu.children) x.setAttribute("aria-pressed", x === b); degisince(deger); };
    return b;
  }));
  return kutu;
}

/* ---------- Hatlar ---------- */

let hatlar, detay, istasyonlar, istasyonGunluk, sehir;

async function hatGoster(kod, istasyon) {
  const requested=viewNo;
  [hatlar, detay, istasyonlar, istasyonGunluk, sehir] = await Promise.all([hatlar || yukle("hatlar"), detay || yukle("hat_detay"), istasyonlar || yukle("istasyonlar"), istasyonGunluk || yukle("istasyon_gunluk"), sehir || yukle("sehir")]);
  if (requested!==viewNo) return;
  const h = hatlar.find(x => x.k === kod) || hatlar.find(x => x.k === "M2") || hatlar[0], d = detay[h.k], [ici, ct, pz] = d.s, gunluk = topla(ici);
  const arama = el("div", { id: "hat-arama" }), sira = hatlar.indexOf(h) + 1, liste = istasyonlar[h.k];
  const zirve = enBuyuk(ici);

  // Olağan bir hafta içi günün en sakin iki saati: 07.00 ile 21.00 arasında
  let sakin = null;
  for (let s = 7; s <= 19; s++) if (ici[s]>0 && ici[s+1]>0 && (sakin===null || ici[s] + ici[s + 1] < ici[sakin] + ici[sakin + 1])) sakin = s;
  const cevap = el("p", { className: "cevap" });
  const sunday=topla(pz);
  if (gunluk < 20) cevap.append(tr("Bu hatta saatleri karşılaştırmaya yetecek kadar yolculuk kaydı yok.","There are too few trips on this line to compare individual hours."));
  else {
    cevap.append(tr("Hafta içi en yoğun saat ","The weekday peak is at "), kalin(saat(zirve)), ". ");
    if (sakin!==null)
      cevap.append(tr("Gündüz en sakin iki saat ","The quietest daytime stretch is "), kalin(`${saat(sakin)}–${saat(sakin + 2)}`), ". ");
    cevap.append(tr(`Hafta içi günde ortalama ${okunur(gunluk)} yolculuk yapılıyor.`, `The line averages ${okunur(gunluk)} trips per weekday.`),
      sunday > 0 ? tr(` Pazar günleri bu sayı ${okunur(sunday)}.`, ` On Sundays it averages ${okunur(sunday)}.`) : tr(" Pazar günleri için kayıt yok."," No trips were recorded on Sundays."));
  }
  const ranked=tr(`Yolculuk sayısına göre ${sayi(hatlar.length)} hat içinde ${sayi(sira)}. sırada.`,`Ranked ${sayi(sira)} of ${sayi(hatlar.length)} lines by trips.`);
  const grafikBasligi = el("h3", {}, byHour), gunBasligi = el("h3", {}, `${byDay} · ${quarter}`);
  gorunum().replaceChildren(
    el("div", { className: "hat-ustu" },
      el("div", {}, el("h2", {}, hatKodu(h), h.g), cevap, el("p", { className: "kucuk", style: "margin-top: 12px" }, h.t === h.a ? ranked : `${routeText(h.t)} · ${ranked}`)),
      el("div", {}, el("p", { style: "font-weight: 700; margin-bottom: 8px" }, tr("Hat veya istasyon seçin","Find a line or station")), arama)),
    el("div", { className: `panel-alani${liste ? " yan-yana" : ""}` },
      el("div", {}, el("div", { className: "ust-satir" }, grafikBasligi, el("span", { id:"saat-birim",className: "kucuk" }, tr("saatlik ortalama","average trips per hour"))),
        el("div", { className: "grafik", style: "margin-top: 10px" }, el("canvas", { id: "saat-grafigi", role: "img", ariaLabel: tr(`${h.a} hattında saatlik yolculuk`,`Hourly trips on ${h.a}`) }))),
      liste && el("div", {}, el("div", { className: "ust-satir" }, el("h3", {}, tr("İstasyonlar","Stations")), el("span", { className: "kucuk" }, tr("hafta içi günlük geçiş","entries per weekday"))), el("ul", { className: "istasyonlar", id: "istasyonlar" }))),
    el("div", { className: "panel-alani" }, el("div", { className: "ust-satir" }, gunBasligi, el("span", { className: "kucuk" }, tr("Boyalı günler yarıyıl tatilini ve Ramazan’ı gösteriyor","Shading marks the school break and Ramadan"))),
      el("div", { className: "grafik", style: "height: 260px; margin-top: 10px" }, el("canvas", { id: "gun-grafigi", role: "img", ariaLabel: tr(`${h.a} hattında günlük yolculuk`,`Daily trips on ${h.a}`) })),
      el("p", { style: "margin-top: 18px" }, dugmeCsv(h, d)),
      el("p", { className: "kucuk", style: "margin-top: 18px" }, tr("Saatlik ortalamalara resmi tatilleri, yarıyıl tatilini ve Ramazan’ı katmadım. Her kart okutuşu ayrı bir yolculuk sayılıyor.","Hourly averages exclude public holidays, the school break and Ramadan. Each tap counts as a trip, including transfers."))));
  document.title = `${h.a} ${h.g} | ${titleEnd}`;
  const searchItems=hatlar.flatMap(line=>[line,...(istasyonlar[line.k]||[]).map(st=>({...line,station:st.a}))]);
  hatArama(arama, searchItems, x => { location.hash = `hat-${encodeURIComponent(x.k)}${x.station?":"+encodeURIComponent(x.station):""}`; });

  const hattinGrafigi = () => cizgi("saat-grafigi", { etiketler: saatEtiketi, birim: trips, baslik: arasi, seriler: d.s.map((v, i) => ({ ad: GUNLER[i], veri: v, ...GUN_SERISI[i], nokta: [zirve, 13, 15][i], kaydir: i === 2 ? 24 : -12 })).filter(s => topla(s.veri) > 0) });
  hattinGrafigi();
  gunGrafigi(d.g);
  if (!liste) return;
  const enCok = topla(liste[0].s[0]);
  let secili = null;
  document.getElementById("istasyonlar").append(...liste.map(i => {
    const b = el("button", { type: "button", title: tr(`${i.a} istasyonunu saat saat incele`, `View hourly entries at ${i.a}`) }, el("span", {}, i.a), el("i", { style: `width: ${Math.max(1, 100 * topla(i.s[0]) / enCok)}%` }), el("span", {}, okunur(topla(i.s[0]))));
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      secili = secili === i ? null : i;
      for (const x of document.querySelectorAll("#istasyonlar button")) x.setAttribute("aria-pressed", x === b && secili === i);
      grafikBasligi.textContent = secili ? `${byHour} · ${i.a}` : byHour;
      gunBasligi.textContent = `${byDay} · ${secili ? i.a+" · " : ""}${quarter}`;
      history.replaceState(null, "", `#hat-${encodeURIComponent(h.k)}${secili ? `:${encodeURIComponent(i.a)}` : ""}`);
      langLinks();
      $("#saat-birim").textContent=secili?tr("saatlik ortalama geçiş","average entries per hour"):tr("saatlik ortalama","average trips per hour");
      $("#saat-grafigi").ariaLabel=`${secili?i.a:h.a} · ${byHour}`;
      $("#gun-grafigi").ariaLabel=`${secili?i.a:h.a} · ${byDay}`;
      gunGrafigi(secili ? istasyonGunluk[h.k][i.a] : d.g, secili ? entries : trips);
      if (!secili) { hattinGrafigi(); return; }
      cizgi("saat-grafigi", { etiketler: saatEtiketi, birim: entries, baslik: arasi, seriler: [{ ad: week, veri: i.s[0], ...GUN_SERISI[0], nokta: enBuyuk(i.s[0]) }, { ad: weekend, veri: i.s[1], ...GUN_SERISI[1], nokta: 14 }] });
    };
    if (i.a === istasyon) requestAnimationFrame(() => {
      if (!b.isConnected || requested!==viewNo) return;
      b.click();
      const list=b.closest("ul");
      list.scrollTop=b.getBoundingClientRect().top-list.getBoundingClientRect().top;
      grafikBasligi.scrollIntoView({block:"nearest"});
    });
    return el("li", {}, b);
  }));
}

// Gün gün yolculuk; özel dönemler arkada renkli alan
function gunGrafigi(gunler, birim = trips) {
  const g = sehir.gunler, alanlar = [];
  g.forEach((x, i) => { if (!x.ozel) return; const son = alanlar.at(-1); if (son && son.ad === x.ozel && son.z === i - 1) son.z = i; else alanlar.push({ ad: x.ozel, a: i, z: i }); });
  const alanCiz = { id: "alanlar", beforeDatasetsDraw(c) {
    const { ctx, chartArea: k, scales: { x } } = c, adim = x.getPixelForValue(1) - x.getPixelForValue(0);
    ctx.save();
    ctx.font = `700 12px ${Chart.defaults.font.family}`;
    for (const o of alanlar.filter(o => o.z > o.a)) {
      const sol = Math.max(k.left, x.getPixelForValue(o.a) - adim / 2), sag = Math.min(k.right, x.getPixelForValue(o.z) + adim / 2);
      ctx.fillStyle = o.ad === "Ramazan" ? "rgba(238, 90, 36, .12)" : "rgba(11, 143, 134, .12)"; ctx.fillRect(sol, k.top, sag - sol, k.bottom - k.top);
      ctx.fillStyle = o.ad === "Ramazan" ? "#a8380b" : "#07665f"; ctx.fillText(dayName(o.ad), sol + 6, k.top + 14);
    }
    ctx.restore();
  } };
  const kutu = document.getElementById("gun-grafigi");
  grafikAyarla();
  eskiGrafik(kutu);
  new Chart(kutu, { type: "bar", plugins: [alanCiz], data: { labels: g.map(x => tarih(x.gun)), datasets: [{ data: gunler, backgroundColor: g.map(x => (["Cumartesi", "Pazar"].includes(x.ad) ? "#91c8c5" : RENK.rayli)), borderRadius: 2, categoryPercentage: 1, barPercentage: .78 }] },
    options: { layout: { padding: { top: 4 } }, scales: { x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: innerWidth<700?4:10 } }, y: { beginAtZero: true, grace: "12%", grid: { color: "#dce7e9" }, border: { display: false }, ticks: { maxTicksLimit: 5, callback: n => (n === 0 ? "0" : okunur(n)) } } },
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { display: false }, tooltip: { displayColors: false, padding: 12, backgroundColor: "#0b2d41", callbacks: { title: t => `${tarih(g[t[0].dataIndex].gun, true)}, ${dayName(g[t[0].dataIndex].ad)}`, label: t => `${sayi(t.parsed.y)} ${birim}`, afterLabel: t => dayName(g[t.dataIndex].ozel) || "" } } } } });
}

function dugmeCsv(h, d) {
  const b = el("button", { className: "dugme ikinci", type: "button" }, tr("Hattın günlük yolculuk sayılarını indir (CSV)","Download daily trips for this line (CSV)"));
  b.onclick = () => {
    const satirlar = [en?["Date","Day","Line","Route","Trips","Special period"]:["Tarih", "Gün", "Hat", "Güzergah", "Yolculuk", "Özel gün"], ...sehir.gunler.map((g, i) => [`${g.gun.slice(8, 10)}.${g.gun.slice(5, 7)}.${g.gun.slice(0, 4)}`, dayName(g.ad), h.a, h.g, d.g[i], dayName(g.ozel) || ""])];
    const a = el("a", { href: URL.createObjectURL(new Blob(["\ufeff" + satirlar.map(s => s.join(";")).join("\r\n")], { type: "text/csv" })), download: `${h.k.toLowerCase()}_gunluk_yolculuk.csv` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  return b;
}

/* ---------- Köprüler ---------- */

let kopruVerisi;
async function kopruGoster(no = 0, gun = 0) {
  const requested=viewNo;
  kopruVerisi ||= await yukle("kopruler");
  if(requested!==viewNo) return;
  clearCharts();
  const k = kopruVerisi[no] || kopruVerisi[0], hiz = k.hiz[gun], arac = k.arac[gun], yavas = enKucuk(hiz), hizli = enBuyuk(hiz), gunduz = enBuyuk(hiz, 7, 20);
  const kisa = ad => ad.replace(" Köprüsü", "");
  const summary=el("p",{className:"cevap"});
  const day=tr(["Hafta içi","Cumartesi günleri","Pazar günleri"],["On weekdays","On Saturdays","On Sundays"])[gun];
  const km=i=>`${sayi(hiz[i],1)} ${speedUnit}`;
  summary.append(day,tr(" trafik en çok "," traffic is slowest at "),kalin(tr(saatte(yavas),saat(yavas))),
    tr(" yavaşlıyor. Ortalama hız "," with an average speed of "),kalin(km(yavas)),
    tr(`. Gündüz trafik en rahat ${saatte(gunduz)} akıyor (${km(gunduz)}).`,`. During the day, speeds peak at ${saat(gunduz)} (${km(gunduz)}).`));
  if(hizli!==gunduz) summary.append(tr(` Günün en yüksek hızı ${saatte(hizli)} ölçülmüş (${km(hizli)}).`,` The fastest hour overall is ${saat(hizli)} (${km(hizli)}).`));
  gorunum().replaceChildren(
    el("div", { className: "kopru-secimi" }, kopruVerisi.map((x, i) => {
      const b = el("button", { type: "button" }, kisa(x.ad), el("small", {}, tr(`hafta içi en yavaş ${saat(enKucuk(x.hiz[0]))}`,`slowest weekday hour ${saat(enKucuk(x.hiz[0]))}`)));
      b.setAttribute("aria-pressed", x === k);
      b.onclick = () => { location.hash = `kopru-${i + 1}`; };
      return b;
    })),
    el("div", { style: "margin-top: 34px" }, el("div", { className: "ust-satir" }, el("h2", {}, k.ad), secenekler(GUNLER.map((g, i) => [i, g]), gun, g => kopruGoster(no, g))),
      summary),
    el("div", { className: "panel-alani yan-yana esit" },
      el("div", {}, el("h3", {}, tr("Ortalama hız","Average speed")), el("p", { className: "kucuk" }, tr("km/sa, saat saat","hourly, km/h")), el("div", { className: "grafik" }, el("canvas", { id: "hiz-grafigi", role: "img", ariaLabel: k.ad+" · "+tr("saat saat ortalama hız","hourly speeds") }))),
      el("div", {}, el("h3", {}, tr("Araç sayısı","Vehicles")), el("p", { className: "kucuk" }, tr("köprü çevresindeki bir ölçüm noktasında, saatte","per hour at a monitoring point near the bridge")), el("div", { className: "grafik" }, el("canvas", { id: "arac-grafigi", role: "img", ariaLabel: k.ad+" · "+tr("saat saat araç sayısı","hourly vehicle counts") })))),
    el("div", { className: "panel-alani" }, el("h3", {}, tr("Yıl boyunca","Across the year")), el("p", { className: "kucuk" }, tr("Hafta içi 07.00-20.00 arasının ortalama hızı, aylara göre, km/sa","Average weekday speed between 07:00 and 20:00 by month, km/h")),
      el("div", { className: "grafik", style: "height: 240px" }, el("canvas", { id: "ay-grafigi", role: "img", ariaLabel: k.ad+" · "+tr("aylara göre hız","monthly speeds") }))),
    el("p", { className: "kucuk", style: "margin-top: 18px" }, tr("Her saat için 2024 boyunca o saatte yapılan ölçümlerin ortanca değerini aldım. Resmi tatilleri hesaba katmadım.","Each hour shows the median of readings for that hour in 2024, excluding public holidays.")));
  document.title = `${k.ad} | ${titleEnd}`;
  cizgi("hiz-grafigi", { etiketler: saatEtiketi, birim: speedUnit, baslik: arasi, seriler: [{ ad: "", veri: hiz, renk: RENK.karayolu, kalin: 4.5 }] });
  cizgi("arac-grafigi", { etiketler: saatEtiketi, birim: tr("araç","vehicles"), baslik: arasi, seriler: [{ ad: "", veri: arac, renk: RENK.lacivert, kalin: 4.5 }] });
  cizgi("ay-grafigi", { etiketler: AYLAR.map(m=>m.slice(0,3)), birim: speedUnit, tikSayisi: innerWidth < 700 ? 6 : 12, seriler: [{ ad: "", veri: k.ay, renk: RENK.karayolu, kalin: 4 }] });
}

/* ---------- Trafik haritası ---------- */

async function haritaGoster() {
  const kutu = el("div", { id: "harita" }), yan = el("div", {}, el("h3", {}, tr("Bir nokta seçin","Choose a point")), el("p", { className: "soluk", style: "margin-top: 8px" }, tr("Haritada bir noktaya tıklayınca oranın 24 saati burada açılır.","Select a point to see all 24 hours.")));
  let harita, secili = -1, gun = "ici", olcu = "arac";
  const noktaYaz = () => {
    if (secili < 0 || !harita || !kutu.isConnected) return;
    const v = harita.veri, vehicles=olcu==="arac";
    if(!v[olcu])return;
    const values=v[olcu][gun].slice(secili * 24, secili * 24 + 24);
    const [enlem, boylam] = v.nokta[secili];
    const unit=vehicles?tr("araç","vehicles"):speedUnit;
    const label=vehicles?tr("Saatlik araç sayısı","Hourly vehicle count"):tr("Saatlik hız","Hourly speed");
    const min=enKucuk(values), max=enBuyuk(values);
    const formatted=i=>values[i]==null?"—":`${sayi(values[i],1)} ${unit} · ${saat(i)}`;
    if($("#nokta-grafigi")) eskiGrafik($("#nokta-grafigi"));
    yan.replaceChildren(el("h3", {},label),
      el("p", { className: "kucuk" },`${sayi(enlem,4)}° N · ${sayi(boylam,4)}° E`),
      el("p", {style:"margin-top:12px"}, tr("En yüksek ","High "),kalin(formatted(max)),el("br"),tr("En düşük ","Low "),kalin(formatted(min))),
      el("div", { className: "grafik", style: "height: 240px; margin-top: 8px" }, el("canvas", { id: "nokta-grafigi", role: "img", ariaLabel: label })),
      el("p", { className: "kucuk", style: "margin-top: 10px" }, el("a", { href: `https://www.openstreetmap.org/?mlat=${enlem}&mlon=${boylam}#map=15/${enlem}/${boylam}` }, tr("Bu noktayı sokak haritasında aç","Open on OpenStreetMap"))));
    cizgi("nokta-grafigi", { etiketler: saatEtiketi, birim:unit, baslik: arasi, tikSayisi: 7, kesik:true, seriler: [{ ad: "", veri: values, renk:vehicles?RENK.rayli:RENK.karayolu, kalin: 4 }] });
  };
  gorunum().replaceChildren(
    el("div", { className: "harita-ustu" }, secenekler([["ici", week], ["sonu", weekend]], gun, g => { gun = g; harita?.ayarla({ gun }); noktaYaz(); }),
      secenekler([["arac", tr("Araç sayısı","Vehicles")], ["hiz", tr("Hız","Speed")]], olcu, async o => { olcu = o; await harita?.ayarla({ olcu }); noktaYaz(); }),
      el("a",{href:mapLink},tr("Trafik atlasını aç ↗","Open traffic atlas ↗"))),
    el("div", { className: "harita-yan" }, kutu, yan));
  document.title = tr("Trafik haritası","Traffic map")+" | "+titleEnd;
  harita = await trafikHaritasi(kutu, { genis: true, sec: [41.037, 28.985], secince: i => { secili = i; noktaYaz(); } });
  if (!kutu.isConnected) return;
  await harita.ayarla({gun,olcu});
  noktaYaz();
}

/* ---------- Sayfanın işleyişi ---------- */

function ac() {
  let hash;
  try {hash=decodeURIComponent(location.hash.slice(1));} catch {hash="";}
  if(hash==="icerik")return;
  const requested=++viewNo;
  clearCharts();
  const [, sekme, ek, istasyon] = hash.match(/^(hat|kopru|harita)(?:-([^:]+))?(?::(.+))?$/) || [0, "hat", "M2"];
  for (const b of document.querySelectorAll("#sekmeler button")) b.setAttribute("aria-pressed", b.dataset.sekme === sekme);
  const is = sekme === "kopru" ? kopruGoster(Number(ek || 1) - 1) : sekme === "harita" ? haritaGoster() : hatGoster(ek, istasyon);
  is.catch(hata => { if(requested===viewNo) gorunum().replaceChildren(el("p", {},tr("Veri okunamadı. ","Could not read the data. ")+hata.message)); });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("sekmeler").onclick = o => { if (o.target.dataset.sekme) location.hash = o.target.dataset.sekme; };
  addEventListener("hashchange", ac);
  ac();
});
