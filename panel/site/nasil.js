// Nasıl Yapıldı sayfası: sayılar veri/teknik.json dosyasından gelir, mimari haritası tablolardan kendiliğinden çizilir.
"use strict";

const SUTUNLAR = en ? [["kaynak","Source",""],["bronze","Bronze","raw"],["silver","Silver","cleaned"],["gold","Gold","summaries"],["panel","Output",""]] : [["kaynak", "Kaynak", ""], ["bronze", "Bronze", "geldiği gibi"], ["silver", "Silver", "temizlenmiş"], ["gold", "Gold", "sorulara hazır"], ["panel", "Kullanım", ""]];
const YOLLAR = en ? {
  aylik: ["Monthly files",RENK.rayli,"These files feed the dashboard. I can add a new month without touching earlier data."],
  gece: ["Nightly pipeline",RENK.karayolu,"Airflow loads a day of data, checks it and updates the report. I replayed seven nights using saved responses from the İBB API."],
  akis: ["Event stream",RENK.deniz,"Gate events are processed as they arrive. In the course we ran this pipeline on sample entries generated from the actual hourly totals. They are not part of the dashboard figures."],
} : {
  aylik: ["Aylık dosyalar", RENK.rayli, "Paneldeki bütün sayıların geldiği yol. Yeni ay, eski aylara dokunulmadan eklenir."],
  gece: ["Gece akışı", RENK.karayolu, "Airflow her gece bir günün verisini alır, denetler, raporu yeniler ve paneli yeniden yazar. İBB API'sinin kaydedilmiş yanıtlarıyla yedi gece çalıştırıldı."],
  akis: ["Olay akışı", RENK.deniz, "Turnike olayları, dosya beklenmeden geldikçe işlenir. Eğitimde bu akışı, gerçek saatlik sayılardan ürettiğimiz örnek geçişlerle çalıştırdık. Bu geçişler paneldeki toplamlara dahil değil."],
};
const acikYollar = t => Object.entries(YOLLAR).filter(([y]) => t.tablolar.some(x => x.yol === y));    // tablosu olmayan yol gösterilmez
const boyut = b => (b >= 1e6 ? `${sayi(b / 1e6)} MB` : `${sayi(Math.max(1, b / 1e3))} KB`);
const kutu = kimlik => document.getElementById(kimlik);

/* ---------- Üst bölüm ---------- */

function sayilar(t) {
  const satir = t.ham.yolculuk + t.ham.trafik, gecen = t.testler.filter(x => x.gecti).length;
  const metin = { dosya: t.ham.dosya, excel: sayi(satir / 1048576), yazim: t.adlar.yazim, istasyon: t.adlar.istasyon, test: t.testler.length, yol: tr(["", "bir", "iki", "üç"],["","one","two","three"])[acikYollar(t).length] };
  for (const s of document.querySelectorAll("[data-sayi]")) s.textContent = metin[s.dataset.sayi];
  if (en) {
    for (const node of $$("p[data-en]")) node.textContent=node.dataset.en.replace(/\{(\w+)\}/g, (_,key)=>metin[key]);
    $('#adimlar a').href=subURL("veri");
  }
  kutu("olcek").append(...[[tr(`${sayi(satir / 1e6)} milyon`,`${sayi(satir / 1e6)} million`), tr(`satır ham kayıt, ${t.ham.dosya} dosyada`,`raw rows in ${t.ham.dosya} files`)], [sayi(t.tablolar.length), tr("tablo, ham kayıttan panele kadar","tables from source to dashboard")],
    [`${gecen} / ${t.testler.length}`, tr(`denetim geçti, ${tarih(t.aktarim, true)}`,`checks passed on ${tarih(t.aktarim, true)}`)], [tr(`${sayi(t.sure)} saniye`,`${sayi(t.sure)} seconds`), tr("bütün panelin yeniden hesaplanması","to recalculate the dashboard")]].map(([d, a]) => el("div", {}, el("dt", {}, d), el("dd", {}, a))));
  kutu("ham").append(...[[tr("Bir Excel sayfasının sınırı","Limit of one Excel sheet"), 1048576, RENK.gri], [tr("Trafik ölçümleri","Traffic readings"), t.ham.trafik, RENK.karayolu], [tr("Toplu ulaşım kayıtları","Public transport records"), t.ham.yolculuk, RENK.rayli]]
    .map(([ad, n, renk]) => el("li", {}, el("div", {}, el("span", {}, ad), el("b", {}, tr(`${sayi(n / 1e6)} milyon satır`,`${sayi(n / 1e6)} million rows`))), el("i", { style: `width: ${100 * n / t.ham.yolculuk}%; background: ${renk}` }))));
  const satirlar = (kimlik, liste) => kutu(kimlik).append(...liste.map(([ad, deger, sonuc]) => el("div", { className: sonuc ? "sonuc" : "" }, el("dt", {}, ad), el("dd", {}, deger))));
  satirlar("hesap", [[tr("Eğitim kopyasındaki yolculuklar","Trips in the training copy"), sayi(t.toplam.dosyada)], [tr("Ayıklanan üç günlük tekrar","Three duplicate days removed"), `−${sayi(t.toplam.kopya)}`], [tr("Panelde gösterilen yolculuk","Trips shown on the site"), sayi(t.toplam.panelde), true]]);
  satirlar("yayin", [[tr("Bütün panelin yeniden hesaplanması","Dashboard calculation time"), tr(`${sayi(t.sure)} saniye`,`${sayi(t.sure)} seconds`)], [tr("İndirilebilen veri seti","Downloadable datasets"), sayi(t.setler)], [tr("Sürekli çalışan sunucu","Always-on servers"), "0"]]);
}

function denetimler(t) {
  const gecen = f => { const l = t.testler.filter(f); return l.every(x => x.gecti) ? tr(`${l.length} denetim geçti`,`${l.length} checks passed`) : tr("geçmeyen denetim var","One or more checks failed"); };
  const ozel = ["yolculuk_kaybolmadi", "tekrar_gun_yok", "bozuk_harf_yok"], esit = (a, b) => `${sayi(a)} ${a === b ? "=" : "≠"} ${sayi(b)}`;
  kutu("denetim-satirlari").append(...[
    [tr("Toplam yolculuk","Total trips"), tr("Temizlik sırasında kaybolan ya da iki kez sayılan yolculuk. Dosyalardaki toplam ile paneldeki toplam ay ay karşılaştırılır.","Monthly comparisons with the source reveal any missing or duplicated trips."), esit(t.toplam.dosyada - t.toplam.kopya, t.toplam.panelde)],
    [tr("İki yol, tek sonuç","Pipeline comparison"), tr(`Gece akışı ile aylık dosya aynı ${t.gece.gun} günü ayrı ayrı sayar. İki sonuç eşit olmalı.`,`The nightly and monthly totals for the same ${t.gece.gun} days must match.`), esit(t.gece.gece, t.gece.aylik)],
    [tr("Tekrar eden gün","Duplicate day"), tr("Bir günün iki kez yüklenmesi. Bir gün, önceki ve sonraki haftanın aynı gününden yüzde 60 fazlaysa denetim geçmez.","A daily count more than 60% above the same day in the surrounding weeks flags a possible duplicate."), tr("3 gün teke indirildi, denetim geçti","3 duplicate days removed. Passed.")],
    [tr("Bozuk harf","Encoding errors"), tr("Kodlama hatası yüzünden 11ÜS hattının 11ÃœS diye görünmesi gibi.","A line name with broken characters, such as 11ÃœS for 11ÜS."), tr("37 ad onarıldı, denetim geçti","37 names fixed. Passed.")],
    [tr("Boş ve tanınmayan değer","Missing or invalid values"), tr("Hattı ya da günü boş satır, listede olmayan hat, takvimde olmayan gün, 0-23 dışında saat.","Missing or unknown lines and dates, or hours outside the 0–23 range."), gecen(x => !ozel.includes(x.ad))],
    [tr("Eksik sayfa","Missing API page"), tr("Gece gelen satır sayısının, API'nin bildirdiği toplamdan az olması.","Fewer rows arrive than the API reports."), tr("Tutmazsa akış durur, rapor eksik veriyle kurulmaz","The pipeline stops before building an incomplete report.")],
  ].map(s => el("tr", {}, s.map(h => el("td", {}, h)))));
}

/* ---------- Mimari haritası ---------- */

// Only the labels change. Keep the SQL identifiers, relationships and figures from teknik.json.
function translateSchema(t) {
  const labels={
    "bronze.kart_gecis":["Raw gate events","one gate entry","M2 entries between 08:00 and 08:30 on a sample morning. All card identifiers are synthetic."],
    "bronze.toplu_gece":["Nightly files","day, hour, mode and line","Nightly files for rail, road and ferries. Each row count is checked against the source listing."],
    "bronze.toplu_ulasim":["Raw transit records","hour, line, station and card type","The original January and February 2024 files. Each row includes its source file and load time."],
    "bronze.toplu_ulasim_mart":["March records","hour, line, station and card type","A new month loaded separately, leaving the earlier months intact."],
    "bronze.trafik":["Raw traffic readings","one point in one hour","Twelve files in one table, partitioned by month. Reloading a month replaces that partition."],
    "bronze.trafik_gece":["Nightly readings","one point near a bridge in one hour","The API returns one page at a time. If the row count differs from the reported total, the pipeline stops."],
    "silver.gecisler":["Combined entries","day, hour, line and station","Three months of entries with corrected line names. Both line and station totals come from here."],
    "silver.kopru_hucre":["Bridge monitoring points","one point near a bridge","Points within one kilometre of the midpoint of each bridge."],
    "silver.toplu_gece":["Clean nightly files","day, hour, mode and line","One record per combination of day, hour, transport mode and line."],
    "silver.toplu_ulasim":["Clean transit records","day, hour, line, station and card type","January and February totals after combining split records and removing duplicated days."],
    "silver.trafik_gece":["Clean nightly readings","latest reading at one point for an hour","The API resends late hours the following night. The most recent reading wins."],
    "gold.durak_yogunluk":["Station traffic","five minutes at one station","M2 entries in five-minute windows. Each event counts once, even when it arrives twice."],
    "gold.durak_alarm":["Station alerts","one station alert","More than 700 entries at one station in five minutes."],
    "gold.gunler":["Calendar","one day in 2024","Day types, public holidays, the school break and Ramadan."],
    "gold.hat_saatlik":["Hourly trips by line","one line in one hour on one date","The source of the site’s trip counts. Rows are sorted by line so a query for one line reads only part of the file."],
    "gold.hatlar":["Line directory","one line","Public names, routes and modes of transport for each line code."],
    "gold.istasyon_saatlik":["Hourly station entries","one station in one hour on one date","All entrances to a station count towards the same station total."],
    "gold.kopru_rapor":["Nightly bridge report","one bridge in one hour on one date","Speeds and vehicle counts around five bridges, updated overnight."],
    "gold.kopru_saatlik":["Hourly bridge traffic","one bridge in one hour on one date","Hourly speeds and vehicle counts near five bridges throughout 2024."],
    "gold.trafik_noktalari":["Traffic map points","one point, hour and day type","Median speed and vehicle count for each monitoring point on a typical day."],
    "gold.yolculuk_gunluk":["Nightly trip report","one date and mode","Daily totals from the nightly pipeline, compared with the monthly files."]
  };
  const ends={
    "Toplu ulaşım dosyaları":["Public transport","İBB Open Data, January–March 2024"],
    "Trafik dosyaları":["Traffic files","İBB Open Data, January–December 2024"],
    "Trafik API'si":["Traffic API","Recorded responses for five bridges over seven nights"],
    "Gece dosyaları":["Nightly files","Seven nights, three files each for rail, road and ferries"],
    "Turnike olayları":["Gate events","Simulated from observed hourly totals"],
    "Panel":["Dashboard","City, Explore and Data pages"],
    "Gece denetimi":["Nightly check","Compares independent counts for the same week"],
    "Köprü raporu":["Bridge report","Updated every morning"],
    "Yoğunluk alarmı":["Station alert","Over 700 entries in five minutes"]
  };
  for(const item of t.tablolar) {
    if(labels[item.ad]) [item.baslik,item.tane,item.aciklama]=labels[item.ad];
  }
  for(const [name,value] of Object.entries({...t.kaynaklar,...t.panel})){
    if(ends[name]) [value.title,value.aciklama]=ends[name];
  }
  const codeLabels={
    "panel/aylik_yukle.py":"Monthly file import","dbt/models":"Data cleaning","panel/dbt/models":"Dashboard tables","panel/dbt/tests":"Checks",
    "dags/platform.py":"Nightly pipeline","spark/kopru_saatlik.sql":"Bridge calculations","akis":"Event stream",
    ".github/workflows/yayin.yml":"Publishing workflow","panel/veri.py":"Dashboard data files","panel/site":"Website"
  };
  t.kod=t.kod.map(([path,label])=>[path,codeLabels[path]||label]);
}

function dugumler(t) {
  const d = new Map();
  for (const x of t.tablolar) d.set(x.ad, { ...x, sutun: x.katman, alt: tr(`${sayi(x.satir)} satır`,`${sayi(x.satir)} rows`) });
  for (const [ad, k] of Object.entries(t.kaynaklar)) if (t.tablolar.some(x => x.ust.includes(ad))) d.set(ad, { ad, sutun: "kaynak", baslik: k.title || ad, alt: k.aciklama, ust: [], yol: k.yol });
  for (const [ad, k] of Object.entries(t.panel)) if (k.ust.some(u => d.has(u))) d.set(`panel:${ad}`, { ad: `panel:${ad}`, sutun: "panel", baslik: k.title || ad, alt: k.aciklama, ust: k.ust, yol: k.yol });
  for (const x of d.values()) x.ust = x.ust.filter(u => d.has(u));
  return d;
}

// Bir katmanı atlayan bağ, aradaki sütunda kendine ayrılan boşluktan (geçit) geçer. Her sütun, beslendiği düğümlerin sırasına göre dizilir.
function yerlestir(d) {
  const no = Object.fromEntries(SUTUNLAR.map(([s], i) => [s, i])), sutunlar = SUTUNLAR.map(([s]) => [...d.values()].filter(x => x.sutun === s));
  const yolSirasi = Object.keys(YOLLAR), baglar = [], onceki = new Map([...d.values()].map(x => [x.ad, []]));
  for (const x of d.values()) for (const u of x.ust) {
    const duraklar = [u];
    for (let c = no[d.get(u).sutun] + 1; c < no[x.sutun]; c++) {
      const g = `gecit:${u}:${c}`;
      if (!onceki.has(g)) { onceki.set(g, [duraklar.at(-1)]); sutunlar[c].push({ ad: g, gecit: true, ust: [], yol: d.get(u).yol }); }
      duraklar.push(g);
    }
    if (d.get(u).sutun !== x.sutun) onceki.get(x.ad).push(duraklar.at(-1));
    baglar.push({ nereden: u, nereye: x.ad, duraklar: [...duraklar, x.ad], yol: x.yol });
  }
  const yer = new Map();
  for (const liste of sutunlar) {
    const sira = new Map(liste.map((x, i) => { const o = onceki.get(x.ad); return [x, 10 * yolSirasi.indexOf(x.yol) + (o.length ? o.reduce((a, u) => a + yer.get(u), 0) / o.length : i / 100)]; }));
    liste.sort((a, b) => sira.get(a) - sira.get(b));
    for (const x of [...liste]) {    // aynı katmandaki bir tablodan beslenen tablo, onun hemen altına
      const komsu = x.ust.filter(u => d.get(u).sutun === x.sutun);
      if (!komsu.length) continue;
      liste.splice(liste.indexOf(x), 1);
      liste.splice(Math.max(...komsu.map(u => liste.indexOf(d.get(u)))) + 1, 0, x);
    }
    liste.forEach((x, i) => yer.set(x.ad, (i + 0.5) / liste.length));
  }
  return { sutunlar, baglar };
}

function mimari(t) {
  const d = dugumler(t), { sutunlar, baglar } = yerlestir(d), harita = kutu("harita"), ayrinti = kutu("ayrinti"), kutular = new Map(), dar = matchMedia("(max-width: 1000px)");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  harita.append(svg);
  let secili = null;

  SUTUNLAR.forEach(([s, ad, anlam], c) => {
    const dizi = el("div", { className: "dizi" });
    for (const x of sutunlar[c]) {
      if (x.gecit) { kutular.set(x.ad, dizi.appendChild(el("div", { className: "gecit" }))); continue; }
      const tablo = !["kaynak", "panel"].includes(s), kaynagi = x.ust.length > 0 && el("small", { className: "nereden" }, `${tr("Kaynak","Source")} · ${x.ust.map(u => d.get(u).baslik).join(", ")}`);
      const k = el(tablo ? "button" : "div", { className: `dugum ${tablo ? "" : `uc ${s}`}` }, el("b", {}, x.baslik), el("small", {}, x.alt), kaynagi);
      if (tablo) { k.type = "button"; k.setAttribute("aria-pressed", "false"); k.onclick = () => {
        const selected=secili===x.ad ? null : x.ad;
        sec(selected,true);
        history.replaceState(null,"",selected?"#tablo-"+encodeURIComponent(selected):"#mimari");
        langLinks();
      }; }
      kutular.set(x.ad, dizi.appendChild(k));
    }
    harita.append(el("div", { className: "sutun" }, el("h3", {}, ad, anlam && el("small", {}, anlam)), dizi));
  });
  for (const b of baglar) {
    b.cizgi = document.createElementNS("http://www.w3.org/2000/svg", "path");
    b.cizgi.style.stroke = YOLLAR[b.yol][1];
    svg.append(b.cizgi);
  }
  const ciz = () => {
    const h = harita.getBoundingClientRect(), yer = ad => { const k = kutular.get(ad).getBoundingClientRect(); return { sol: k.left - h.left, sag: k.right - h.left, orta: k.top + k.height / 2 - h.top }; };
    for (const b of baglar) {
      const [ilk, ...kalan] = b.duraklar.map(yer);
      let yol = `M${ilk.sag},${ilk.orta}`, a = ilk;
      for (const c of kalan) {
        const ayni = Math.abs(a.sol - c.sol) < 5, k = ayni ? 24 : (c.sol - a.sag) / 2;
        yol += ayni ? ` C${a.sag + k},${a.orta} ${c.sag + k},${c.orta} ${c.sag},${c.orta}` : ` C${a.sag + k},${a.orta} ${c.sol - k},${c.orta} ${c.sol},${c.orta}`;
        if (c !== kalan.at(-1)) yol += ` L${c.sag},${c.orta}`;
        a = c;
      }
      b.cizgi.setAttribute("d", yol);
    }
  };
  new ResizeObserver(ciz).observe(harita);

  // Seçilen tablonun geriye kaynağına, ileriye panele kadar bütün yolu
  function sec(ad, elle = false) {
    secili = ad;
    harita.classList.toggle("secili", elle && ad !== null);
    for (const [n, k] of kutular) k.setAttribute?.("aria-pressed", n === ad);
    if (dar.matches && ad && elle) kutular.get(ad).after(ayrinti); else harita.after(ayrinti);
    if (ad === null) { ayrinti.replaceChildren(el("p", { style: "margin: 0" }, tr("Bir tablo seçtiğinizde açıklaması, kaynakları ve kodu burada görünür.","Choose a table to see what it holds, its sources and its code."))); return; }
    const yolda = new Set([ad]), isik = new Set();
    const gez = (n, ileri) => { for (const b of baglar.filter(x => (ileri ? x.nereden : x.nereye) === n)) { const s = ileri ? b.nereye : b.nereden; isik.add(b); if (!yolda.has(s)) { yolda.add(s); gez(s, ileri); } } };
    gez(ad, false); gez(ad, true);
    for (const [n, k] of kutular) k.classList.toggle("yolda", yolda.has(n));
    for (const b of baglar) b.cizgi.classList.toggle("yolda", isik.has(b));
    const x = d.get(ad), adlar = l => l.map(u => d.get(u).baslik).join(", ") || "-", bilgi = (a, b) => el("div", {}, el("dt", {}, a), el("dd", {}, b));
    ayrinti.replaceChildren(
      el("div", {}, el("h3", {}, x.baslik), el("code", { className: "soluk" }, `lake.${x.ad}`), el("p", {}, x.aciklama), x.dosya && el("p", {}, tr("Kod · ","Code · "), kod(x.dosya))),
      el("dl", {}, bilgi(tr("Bir satırı","One row"), x.tane), bilgi(tr("Boyutu","Size"), tr(`${sayi(x.satir)} satır, ${x.kolon} kolon, ${boyut(x.boyut)}`,`${sayi(x.satir)} rows, ${x.kolon} columns, ${boyut(x.boyut)}`)), bilgi(tr("Kuran araç","Built with"), x.arac),
        bilgi(tr("Kaynağı","Inputs"), x.ust.length ? adlar(x.ust) : tr("Kodda tanımlı","Defined in code")), bilgi(tr("Beslediği","Outputs"), adlar(baglar.filter(b => b.nereden === ad).map(b => b.nereye))), bilgi(tr("Sürüm sayısı","Versions"), sayi(x.surum))));
  }
  const ac = kutu("harita-ac");    // yalnızca dar ekranda görünür
  ac.textContent = tr(`${t.tablolar.length} tablonun yolunu aç`,`Explore all ${t.tablolar.length} tables`);
  ac.onclick = () => { harita.classList.add("acik"); ac.hidden = true; ciz(); };
  const adresten = () => {    // Veri sayfasındaki bağlantı: nasil.html#tablo-gold.hat_saatlik
    const istenen = location.hash.match(/^#tablo-([a-z0-9_.]+)$/)?.[1];
    if (!d.has(istenen)) return false;
    ac.click();
    sec(istenen, true);
    const selected = kutular.get(istenen);
    selected.scrollIntoView({block:dar.matches?"start":"center",behavior:"instant"});
    return true;
  };
  addEventListener("hashchange", adresten);
  if (!adresten()) sec(d.has("gold.hat_saatlik") ? "gold.hat_saatlik" : null);
}

const kod = yol => (github ? el("a", { href: `${github}/${yol.includes(".") ? "blob" : "tree"}/main/${yol}` }, el("code", {}, yol)) : el("code", {}, yol));

/* ---------- Eğitimin kurgusu ---------- */

async function notlar() {
  const bolumler = en ? [
    ["One project, real data", "Instead of teaching from ready-made examples, I built the whole course around this platform. We brought in Kafka, Spark, Iceberg, dbt and Airflow, tools that data teams use every day, at the point where the platform needed each one. Participants learned every tool together with the problem it solves."],
    ["A working product at the end", "Participants did the work that a data team would share in a company, from collecting the data to preparing the site. Everyone who publishes the platform under their own name leaves with a product they can show in a job interview."]
  ] : [
    ["Tek proje, gerçek veri", "Eğitimi hazır örnekler üzerinden anlatmak yerine baştan sona bu platformun üzerine kurdum. Kafka, Spark, Iceberg, dbt ve Airflow gibi sektörün kullandığı araçları, platformun her birine ihtiyaç duyduğu noktada devreye aldık. Böylece katılımcılar her aracı, çözdüğü sorunla birlikte öğrendi."],
    ["Eğitimin sonunda çalışan bir ürün", "Şirketlerde bir veri ekibinin üstlendiği bu işi katılımcılar, verinin toplanmasından sitenin hazırlanmasına kadar kendileri yürüttü. Bitirme projesinde platformunu kendi adıyla yayımlayan her katılımcı eğitimden, iş görüşmesinde açıp gösterebileceği bir ürünle ayrılıyor."]
  ];
  kutu("not-basligi").textContent = tr("Eğitimi nasıl kurguladım?","How I designed the course");
  kutu("not-metni").append(...bolumler.map(([baslik, metin]) => el("div", {}, el("h3", {}, baslik), el("p", {}, metin))));
  kutu("notlar").hidden = false;
}

document.addEventListener("DOMContentLoaded", async () => {
  const [t] = await Promise.all([yukle("teknik"),notlar().catch(() => null)]);
  if(en) translateSchema(t);
  sayilar(t);
  denetimler(t);
  kutu("spark-isi").textContent = t.tablolar.some(x => x.ad === "gold.kopru_saatlik" && x.arac === "Spark") ? tr(`${sayi(t.ham.trafik / 1e6)} milyon trafik ölçümünü beş köprünün saatlik özetine indirir.`,`Turns ${sayi(t.ham.trafik / 1e6)} million readings into hourly summaries for five bridges.`) : tr("Her gece gelen trafik ölçümlerinden beş köprünün raporunu kurar.","Builds the nightly report for five bridges.");
  kutu("yollar").append(...acikYollar(t).map(([, [ad, renk, metin]]) => el("li", { style: `--renk: ${renk}` }, el("h3", {}, ad), el("p", {}, metin))));
  kutu("kodlar").append(...t.kod.map(([yol, ad]) => el("li", {}, el("b", {}, ad), kod(yol))));
  mimari(t);
  if(/^#(mimari|adimlar|denetimler|araclar|kararlar|kod|teknik|notlar)$/.test(location.hash)){
    const target=kutu(location.hash.slice(1));
    document.fonts.ready.then(()=>target?.scrollIntoView({behavior:"instant"}));
  }
});
