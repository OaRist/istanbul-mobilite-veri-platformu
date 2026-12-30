# İstanbul Mobilite Veri Platformu

[![Netlify](https://api.netlify.com/api/v1/badges/b326a110-7f77-4d5a-bc45-387b56302da9/deploy-status)](https://istanbul.oarist.com/)
[![GitHub Pages](https://github.com/OaRist/istanbul-mobilite-veri-platformu/actions/workflows/yayin.yml/badge.svg)](https://github.com/OaRist/istanbul-mobilite-veri-platformu/actions/workflows/yayin.yml)

Bu paneli, hattının ne zaman sakin olduğunu ya da köprülerin hangi saatlerde yoğunlaştığını merak eden herkes açıp bakabilsin diye kurdum.

[İstanbul’un 24 saati](https://istanbul.oarist.com/) · [Trafik atlası](https://istanbul.oarist.com/?tasarim=atlas) · [English](https://istanbul.oarist.com/?lang=en)

Hazırlayan: [Erman Ergeç](https://www.linkedin.com/in/ermanergec), Yapay Zeka Eğitmeni

## Neler Var

- Ocak-Mart 2024'ün 644.870.949 yolculuğu ve 2024'ün 19.080.773 trafik ölçümü: hat hat, istasyon istasyon, köprü köprü, saat saat.
- Herkesin kullanabileceği bir panel: hattınızı ya da köprünüzü seçip sakin saatini bulabilir, veri setlerini indirebilirsiniz.
- Gece zinciri: o gecenin verisini alıyor, sınıyor, raporları kuruyor ve paneli yeniden yazıyor. Yedi gecenin kaydıyla çalıştırıldı.
- Panelin tablolarında 17 test. Dosyalardaki yolculuk sayısı ile paneldeki sayı tutmazsa panel yayına çıkmıyor.
- Zincir durunca telefona gelen uyarı ve ne yapılacağını yazan bir [runbook](RUNBOOK.md).

## Mimari

```mermaid
flowchart LR
    A["Aylık dosyalar<br>toplu ulaşım, trafik"] --> B[("Bronze<br>geldiği gibi")]
    G1["Gece gelen veri<br>API ve üç dosya"] --> B
    B --> K{"Kalite<br>sayılar tutuyor mu?"}
    K --> S[("Silver<br>temiz, tekil")]
    S --> G[("Gold<br>sorulara hazır")]
    G --> D["Panel dosyaları<br>main"]
    D --> N["Netlify denetimi"] --> W["istanbul.oarist.com"]
    D --> A["GitHub Actions denetimi"] --> P["GitHub Pages"]
    K -. "sayı tutmazsa" .-> U["Telegram uyarısı<br>ve runbook"]
```

Tabloların tek tek yolu panelin [Nasıl Yapıldı](https://istanbul.oarist.com/nasil.html#mimari) sayfasında.

| Katman | Araç |
|---|---|
| Depolama | Apache Iceberg tabloları, Apache Polaris kataloğu |
| İşleme | DuckDB, dbt, Apache Spark |
| Olay akışı | Apache Kafka, Spark Structured Streaming |
| Orkestrasyon | Apache Airflow 3 |
| Denetim ve yayın | dbt, Netlify, GitHub Actions, GitHub Pages |

## Yayın

`main` dalına bir değişiklik gönderildiğinde [Netlify](netlify.toml) ve [GitHub Actions](.github/workflows/yayin.yml) ayrı ayrı `bash panel/denetle.sh` komutunu çalıştırır. Her biri kendi denetimi geçince `panel/site` klasörünü yayımlar. Böylece GitHub Pages sırasını beklerken [istanbul.oarist.com](https://istanbul.oarist.com/) güncellenebilir.

## Beni En Çok Uğraştıran

Gece raporu hiç hata vermiyordu ama sayılar yanlıştı. Yolculukları toplamam gerekirken yolcu sayısını toplamışım. Rapordaki toplamı kaynaktakiyle karşılaştıran testi çalıştırınca fark ettim, tek satırı düzeltince sayılar tuttu.

## Verdiğim Bir Karar

Köprü raporunu belli bir saate kurmadım. Okuduğu tablolar hazır olunca çalışıyor, veri gecikirse o da bekliyor. Saate bağlasaydım, gece işi uzadığında rapor eksik sayılarla çıkabilirdi.

## Nereden Başlanır

| Dosya | İçerik |
|---|---|
| [panel/dbt/models](panel/dbt/models) | Panelin tabloları |
| [panel/dbt/tests](panel/dbt/tests) | Testler: yolculuk kayboldu mu, bir gün iki kez mi yüklendi? |
| [dags/platform.py](dags/platform.py) | Gece zincirinin bütünü |
| [panel/site](panel/site) | Panelin sayfaları |
| [.github/workflows/yayin.yml](.github/workflows/yayin.yml) | Denetim ve yayın hattı |
| [lab/KURULUM.md](lab/KURULUM.md) | Ortamın kurulması |

## Veri Ve Lisans

Kaynak: İstanbul Büyükşehir Belediyesi Açık Veri Portalı (data.ibb.gov.tr), İBB Açık Veri Lisansı. Veri eğitim için yeniden düzenlendi.

Bu siteyi Tech Istanbul Data Engineering Bootcamp katılımcılarına bitirme projesi örneği olarak hazırladım. [Eğitim şablonu](https://github.com/veri-muhendisligi-bootcamp/istanbul-mobilite-veri-platformu)
