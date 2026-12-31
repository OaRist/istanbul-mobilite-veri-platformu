// Veri sayfası: indirilebilen veri setleri. Dosyalar Parquet biçiminde; satırları tarayıcı okur, filtreler ve sıralar.
// 1,2 milyon satırlık dosya bütünüyle inmez: seçilen hattın bulunduğu parçalar (row group) okunur.
"use strict";

const dataEnglish = {
 hatlarin_saatlik_yolculugu:["Hourly trips by line","Each row shows the number of taps on one line in a given hour."],
 hatlarin_gunluk_yolculugu:["Daily trips by line","Daily totals with route names and modes of transport."],
 istasyonlarin_saatlik_yolculugu:["Hourly station entries","Hourly gate entries at metro, tram and Marmaray stations."],
 koprulerin_saatlik_trafigi:["Hourly bridge traffic","Hourly vehicle counts and speeds recorded near five bridges."],
 trafik_haritasi_noktalari:["Traffic monitoring points","Hourly counts and speeds at each point, split into weekdays and weekends."],
 hatlar:["Line directory","Line codes, routes, modes of transport and total trips for the quarter."],
 takvim:["Calendar","Weekdays, weekends, public holidays, the school break and Ramadan in 2024."]
};
const columnNames = {
 hat:["Line","Line code"],gun:["Date","Date of the observation"],saat:["Hour","The start of the hour in Istanbul"],yolculuk:["Trips","Number of taps"],guzergah:["Route","The endpoints of the line"],tur:["Mode","Type of transport"],istasyon:["Station","All entrances combined"],kopru:["Bridge","Name of the bridge"],arac:["Vehicles","Vehicles recorded at the monitoring point"],hiz:["Speed (km/h)","Recorded speed in kilometres per hour"],nokta:["Point","Monitoring point ID"],enlem:["Latitude","Degrees north"],boylam:["Longitude","Degrees east"],gun_turu:["Day type","Weekday or weekend"],ad:["Name","Public line name"],alt_tur:["Type","More specific mode of transport"],ilk_gun:["First date","First date in the data"],son_gun:["Last date","Last date in the data"],gun_adi:["Day","Day of the week"],ozel_gun:["Occasion","Holiday or special period"],resmi_tatil:["Public holiday","Whether the date is a public holiday"]
};
function localiseSet(set){
  if(!en) return;
  [set.baslik,set.aciklama]=dataEnglish[set.ad]||[set.baslik,set.aciklama];
  set.donem=set.donem.includes("Mart")?"Jan–Mar 2024":"Jan–Dec 2024";
  for(const k of set.kolonlar) [k.baslik,k.aciklama]=columnNames[k.ad]||[k.baslik,k.aciklama]
}
const SAYFA = 25, AZ_DEGER = 40;
const siralayici = new Intl.Collator("tr", { numeric: true });
let setler, hatlar, acik, veri = null, filtreler = {}, sira = null, sayfaNo = 0, gorunen = [], istek = 0;

/* ---------- Okuma ---------- */

async function oku(set, hat) {
  const adres = `veri/${set.ad}.parquet`;
  try { return await satirlariOku(hyparquet.cachedAsyncBuffer(await hyparquet.asyncBufferFromUrl({ url: adres, byteLength: set.boyut })), set, hat); }
  catch { return satirlariOku(await fetch(adres).then(y => y.arrayBuffer()), set, hat); }    // sunucu parça vermiyorsa dosyanın bütünü okunur
}

async function satirlariOku(dosya, set, hat) {
  const ust = await hyparquet.parquetMetadataAsync(dosya, { initialFetchSize: 65536 }), parcalar = [];    // dosyanın sonu: hangi parça nerede
  let bas = 0;
  for (const g of ust.row_groups) {    // her parçanın ilk ve son hat kodu dosyanın sonunda yazar
    const n = Number(g.num_rows), s = g.columns[0].meta_data.statistics;
    if (!hat || (s.min_value <= hat && hat <= s.max_value)) parcalar.push([bas, bas + n]);
    bas += n;
  }
  const satirlar = [];
  for (const [rowStart, rowEnd] of parcalar) {
    await hyparquet.parquetRead({ file: dosya, metadata: ust, rowStart, rowEnd, columns: set.kolonlar.map(k => k.ad), onComplete: s => { for (const x of s) if (!hat || x[0] === hat) satirlar.push(x); } });
  }
  set.kolonlar.forEach((k, i) => {
    for (const s of satirlar) if (s[i] !== null && s[i] !== undefined) s[i] = k.tip === "gun" ? s[i].toISOString().slice(0, 10) : k.tip === "sayi" ? Number(s[i]) : typeof s[i] === "boolean" ? (s[i] ? tr("evet","yes") : tr("hayır","no")) : s[i];
  });
  return satirlar;
}

const goster = (d, k) => (d === null || d === undefined ? "" : k.tip === "gun" ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : k.ad === "saat" ? saat(d) : k.tip === "sayi" ? sayi(d, ["enlem", "boylam"].includes(k.ad) ? 4 : 1) : d);

/* ---------- Filtre ve sıralama ---------- */

function suz() {
  const kosullar = Object.entries(filtreler).map(([i, f]) => [Number(i), f]);
  gorunen = kosullar.length ? veri.filter(s => kosullar.every(([i, f]) => f(s[i]))) : veri;
  if (sira) {
    const { i, azalan } = sira, yon = azalan ? -1 : 1;
    gorunen = [...gorunen].sort((a, b) => (a[i] === null ? 1 : b[i] === null ? -1 : yon * (typeof a[i] === "number" ? a[i] - b[i] : siralayici.compare(a[i], b[i]))));
  }
}

function filtreKutusu(k, i) {
  const farkli = new Set();
  for (const s of veri) { farkli.add(s[i]); if (farkli.size > AZ_DEGER) break; }
  const uygula = (kutu, f) => { if (f) filtreler[i] = f; else delete filtreler[i]; kutu.classList.toggle("dolu", !!f); sayfaNo = 0; suz(); satirlariYaz(); };
  if (farkli.size <= 1) return null;
  if (farkli.size <= AZ_DEGER && (k.tip !== "sayi" || k.ad === "saat")) {
    const degerler = [...farkli].sort((a, b) => (typeof a === "number" ? a - b : siralayici.compare(a ?? "", b ?? "")));
    const s = el("select", { ariaLabel: tr(`${k.baslik} filtresi`,`Filter by ${k.baslik}`) }, el("option", { value: "" }, tr("Hepsi","All")), degerler.map((d, j) => el("option", { value: j }, goster(d, k) || tr("boş","empty"))));
    s.onchange = () => { const d = degerler[s.value]; uygula(s, s.value === "" ? null : v => v === d); };
    return s;
  }
  if (k.tip === "gun") {
    const g = el("input", { type: "date", ariaLabel: tr(`${k.baslik} filtresi`,`Filter by ${k.baslik}`) });
    g.onchange = () => uygula(g, g.value ? v => v === g.value : null);
    return g;
  }
  const g = el("input", { type: "text", placeholder: k.tip === "sayi" ? tr("örneğin >1000","e.g. >1000") : tr("ara","search"), ariaLabel: tr(`${k.baslik} filtresi`,`Filter by ${k.baslik}`) });
  let bekle;
  g.oninput = () => {
    clearTimeout(bekle);
    bekle = setTimeout(() => {
      const m = g.value.trim();
      if(!g.isConnected || !veri) return;
      if (!m) { uygula(g, null); return; }
      if (k.tip !== "sayi") { const a = sade(m); uygula(g, v => v !== null && sade(v).includes(a)); return; }
      const p = (en?m.replaceAll(",",""):m.replaceAll(".", "").replace(",", ".")).match(/^(>=|<=|>|<)?\s*(-?[\d.]+)$/);
      if (!p || !Number.isFinite(Number(p[2]))) { uygula(g, null); return; }
      const n = Number(p[2]);
      uygula(g, { ">": v => v!=null && v > n, "<": v => v!=null && v < n, ">=": v => v!=null && v >= n, "<=": v => v!=null && v <= n }[p[1]] || (v => v === n));
    }, 250);
  };
  return g;
}

function satirlariYaz() {
  const son = Math.max(1, Math.ceil(gorunen.length / SAYFA)), k = acik.kolonlar, $ = x => document.getElementById(x);
  $("satirlar").replaceChildren(...(gorunen.length ? gorunen.slice(sayfaNo * SAYFA, (sayfaNo + 1) * SAYFA).map(s => el("tr", {}, s.map((d, i) => el("td", { className: k[i].tip === "sayi" ? "sag" : "" }, goster(d, k[i])))))
    : [el("tr", {}, el("td", { colSpan: k.length }, tr("Bu filtreye uyan satır yok.","No rows match these filters.")))]));
  $("durum").textContent = `${sayi(gorunen.length)} ${tr("satır","rows")}${Object.keys(filtreler).length ? tr(" filtreye uyuyor"," matching your filters") : ""}`;
  $("temizle").hidden=!Object.keys(filtreler).length;
  $("no").textContent = `${sayi(sayfaNo + 1)} / ${sayi(son)}`;
  $("geri").disabled = sayfaNo === 0;
  $("ileri").disabled = sayfaNo + 1 >= son;
}

/* ---------- Veri setinin sayfası ---------- */

async function setAc(set, hat) {
  const no = ++istek, buyuk = set.ad === "hatlarin_saatlik_yolculugu", kutu = document.getElementById("set");
  acik = set; veri = null; filtreler = {}; sira = null; sayfaNo = 0;
  if (buyuk) hat ||= "M2";
  document.getElementById("set-sec").value=set.ad;
  for (const b of document.querySelectorAll("#liste button")) b.setAttribute("aria-pressed", b.dataset.ad === set.ad);
  const csv = el("button", { className: "dugme", type: "button", disabled: true }, tr("Excel için indir (CSV)","Download CSV")), tablo = el("div", {}, el("p", { style: "margin-top: 26px" }, tr("Satırlar okunuyor...","Loading rows…")));
  const arama = el("div", { id: "hat-arama" }), kayit = buyuk && hatlar.find(h => h.k === hat || (h.k === "METROBUS" && hat === "34"));
  kutu.replaceChildren(el("h2", {}, set.baslik), el("p", { style: "margin-top: 10px" }, set.aciklama),
    el("p", { className: "kucuk", style: "margin-top: 8px" }, `${set.donem}. ${sayi(set.satir)} ${tr("satır","rows")}, ${sayi(set.boyut / 1e6, 1) === "0" ? `${sayi(set.boyut / 1e3)} KB` : `${sayi(set.boyut / 1e6, 1)} MB`}.`),
    el("div", { className: "indir" }, csv, el("a", { className: "dugme ikinci", href: `veri/${set.ad}.parquet`, download: "" }, tr("Bütün dosyayı indir (Parquet)","Full dataset (Parquet)"))),
    ...(buyuk ? [el("div", { className: "hat-sec" }, el("p", { style: "font-weight: 700; margin-bottom: 8px" }, tr("Gösterilen hat · ","Line · "), hatKodu(kayit), " ", kayit.g), arama)] : []),
    tablo,
    el("h3", { style: "margin-top: 34px" }, tr("Sütunlar","Columns")),
    el("dl", { className: "kolonlar" }, set.kolonlar.flatMap(k => [el("dt", {}, k.baslik), el("dd", {}, `${k.aciklama}. `, el("code", {}, k.ad))])),
    el("p", { className: "kucuk", style: "margin-top: 18px" }, tr("Kaynak tablo · ","Source table · "), el("code", {}, set.tablo), ". ", el("a", { href: `${subURL("nasil")}#tablo-${set.tablo.split(",")[0]}` }, tr("Nasıl üretildiğine bakın","See how this table was built"))));
  for(const d of kutu.querySelectorAll(".indir .dugme"))d.insertAdjacentHTML("afterbegin",icon("download",18));
  if (buyuk) hatArama(arama, hatlar, h => setAc(set, h.k === "METROBUS" ? "34" : h.k), tr("Başka bir hat arayın","Find another line"));
  let satirlar;
  try { satirlar = await oku(set, buyuk ? hat : null); } catch (hata) { if (no === istek) tablo.replaceChildren(el("p", {}, `Dosya okunamadı: ${hata.message}`)); return; }
  if (no !== istek) return;
  veri = satirlar;
  suz();
  const basliklar = set.kolonlar.map((k, i) => {
    const b = el("button", { type: "button", title: k.aciklama }, k.baslik), th = el("th", { className: k.tip === "sayi" ? "sag" : "" }, b, filtreKutusu(k, i));
    b.onclick = () => {
      sira = sira?.i !== i ? { i, azalan: true } : sira.azalan ? { i, azalan: false } : null;
      for (const x of tablo.querySelectorAll("th")) x.removeAttribute("aria-sort");
      if (sira) th.setAttribute("aria-sort", sira.azalan ? "descending" : "ascending");
      sayfaNo = 0; suz(); satirlariYaz();
    };
    return th;
  });
  const geri = el("button", { id: "geri", type: "button" }, tr("Önceki","Previous")), ileri = el("button", { id: "ileri", type: "button" }, tr("Sonraki","Next"));
  geri.onclick = () => { sayfaNo--; satirlariYaz(); };
  ileri.onclick = () => { sayfaNo++; satirlariYaz(); };
  const temizle=el("button",{id:"temizle",type:"button",hidden:true},tr("Filtreleri temizle","Clear filters"));
  temizle.onclick=()=>{
    for(const g of tablo.querySelectorAll("th input,th select")){g.value="";g.classList.remove("dolu")}
    filtreler={};sayfaNo=0;suz();satirlariYaz()
  };
  tablo.replaceChildren(el("div", { className: "cubuk" }, el("b", { id: "durum", role: "status" }), temizle, el("span", { className: "sona" }, geri, el("span", { id: "no", className: "soluk" }), ileri)),
    el("div", { className: "tablo", tabIndex:0, role:"region",ariaLabel:set.baslik }, el("table", {}, el("thead", {}, el("tr", {}, basliklar)), el("tbody", { id: "satirlar" }))));
  satirlariYaz();
  for(const b of [geri,ileri]) b.addEventListener('click',()=>{tablo.querySelector('.tablo').scrollTop=0});
  csv.disabled = false;
  csv.onclick = csvIndir;
  if(location.hash==="#notlar") document.getElementById("notlar").scrollIntoView({behavior:"instant"});
}

// Noktalı virgül ve ondalık virgülle yazılır; Türkçe Excel dosyayı doğrudan açar. Filtrelenmiş satırlar iner.
function csvIndir() {
  const hucre = (d, k) => { const m = d === null || d === undefined ? "" : k.tip === "gun" ? goster(d, k) : typeof d === "number" ? String(d).replace(".", ",") : String(d); return /[;"\n]/.test(m) ? `"${m.replaceAll('"', '""')}"` : m; };
  const metin = "\ufeff" + [acik.kolonlar.map(k => k.baslik).join(";"), ...gorunen.map(s => s.map((d, i) => hucre(d, acik.kolonlar[i])).join(";"))].join("\r\n");
  const a = el("a", { href: URL.createObjectURL(new Blob([metin], { type: "text/csv" })), download: `${acik.ad}.csv` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

document.addEventListener("DOMContentLoaded", async () => {
  [setler, hatlar] = await Promise.all([yukle("setler"), yukle("hatlar")]);
  setler.forEach(localiseSet);
  document.querySelector(".data-guide span").textContent=sayi(setler.length)+tr(" veri seti"," datasets");
  const choose=document.getElementById("set-sec");
  choose.replaceChildren(...setler.map(s=>el("option",{value:s.ad},s.baslik)));
  choose.onchange=()=>{location.hash=choose.value};
  document.getElementById("liste").append(...setler.map(s => {
    const b = el("button", { type: "button" }, s.baslik, el("small", {}, `${s.donem}, ${sayi(s.satir)} ${tr("satır","rows")}`));
    b.dataset.ad = s.ad;
    b.onclick = () => { location.hash = s.ad; };
    return b;
  }));
  const ac = () => {
    const set=setler.find(s=>s.ad===location.hash.slice(1)) || setler[0];
    if(["#notlar","#icerik"].includes(location.hash) && acik) return;
    if(acik!==set) setAc(set);
  };
  addEventListener("hashchange", ac);
  ac();
});
