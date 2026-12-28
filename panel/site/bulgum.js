bulgu(async () => {
  const gunler = (await yukle("sehir")).gunler;
  const gecis = (await yukle("istasyon_gunluk")).M2.Seyrantepe;
  const macGunleri = new Set([
    "2024-01-07",
    "2024-01-15",
    "2024-01-18",
    "2024-01-25",
    "2024-01-29",
    "2024-02-06",
    "2024-02-10",
    "2024-02-15",
    "2024-02-26",
    "2024-02-29",
    "2024-03-08",
  ]);
  const macMask = gunler.map(g => macGunleri.has(g.gun));
  const haftaIciOlagan = gunler.filter(
    (g, i) => !macMask[i] && g.ad !== "Cumartesi" && g.ad !== "Pazar" && !g.ozel
  );
  const olaganDeger = ortanca(
    haftaIciOlagan.map(g => gecis[gunler.indexOf(g)])
  );
  const macSayilari = gecis.filter((_, i) => macMask[i]);
  const enAzMac = Math.min(...macSayilari);
  const enCokMac = Math.max(...macSayilari);

  return {
    baslik: "Seyrantepe'de maç günleri geçiş sıçrıyor",
    metin: [
      `Seyrantepe'de olağan bir hafta içi gününde ${okunur(olaganDeger)} geçiş oluyor. Bu ${macSayilari.length} günde geçiş ${okunur(enAzMac)} ile ${okunur(enCokMac)} arasına çıkıyor.`,
      `Bu günlerde Galatasaray'ın kendi sahasında maçı oynanıyor.`,
    ],
    cubuk: {
      etiketler: gunler.map(g => tarih(g.gun)),
      veri: gecis,
      birim: "geçiş",
      renk: gecis.map((_, i) => (macMask[i] ? RENK.karayolu : "#c3cbe0")),
      aciklama: [
        ["Maç günleri", RENK.karayolu],
        ["Diğer günler", "#c3cbe0"],
      ],
    },
    not: "Ocak-Mart 2024, turnike geçişleri. Kaynak: 2023-24 sezonu fikstürü.",
  };
});// yer-tutucu
// Ana sayfanın ilk bölümü: sizin bulgunuz. Bu dosyanın tamamı, AI asistanınızın yazdığı kodla değişir (panel/istek.md).
// Dosya bu haliyle dururken ana sayfada bölüm görünmez.
