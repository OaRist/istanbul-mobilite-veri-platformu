# İstanbul Mobilite Veri Platformu

[![Yayın](https://github.com/OaRist/istanbul-mobilite-veri-platformu/actions/workflows/yayin.yml/badge.svg)](https://github.com/OaRist/istanbul-mobilite-veri-platformu/actions/workflows/yayin.yml)

İstanbul Büyükşehir Belediyesi'nin teknoloji merkezi Tech Istanbul'da verdiğim Data Engineering Bootcamp eğitiminde, belediyenin resmi ulaşım verisiyle çalışan bir veri platformunu katılımcılarla birlikte sıfırdan kurduk. Bu depo, eğitim için örnek olarak hazırladığım sürümü içeriyor.

Platform, toplu ulaşım ve trafik kayıtlarını kaynağından alıp otomatik olarak işliyor, bir aksaklık olduğunda durup haber veriyor ve sonucu herkesin anlayabileceği bir siteye dönüştürüyor. Şirketlerde bir veri ekibinin üstlendiği bu işi katılımcılar, verinin toplanmasından sitenin hazırlanmasına kadar kendileri yürüttü.

[İstanbul’un 24 saati](https://istanbul.oarist.com/) · [Trafik atlası](https://istanbul.oarist.com/?tasarim=atlas) · [English](https://istanbul.oarist.com/en.html)

Hazırlayan: [Erman Ergeç](https://www.linkedin.com/in/ermanergec), OaRist Kurucusu ve Yapay Zeka Eğitmeni

## Eğitim

- Toplam 40 saat süren 10 oturum, baştan sona bu platformun üzerine kuruldu.
- Kafka, Spark, Iceberg, dbt ve Airflow gibi sektörün kullandığı araçlar, platformun her birine ihtiyaç duyduğu noktada devreye girdi.
- Bitirme projesinde her katılımcı platformunu kendi adıyla yayımlıyor ve iş görüşmesinde açıp gösterebileceği çalışan bir ürünle ayrılıyor.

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
    G --> D{"Denetim<br>testler, GitHub Actions"}
    D --> W["istanbul.oarist.com<br>GitHub Pages"]
    K -. "sayı tutmazsa" .-> U["Telegram uyarısı<br>ve runbook"]
```

Tabloların tek tek yolu panelin [Nasıl Yapıldı](https://istanbul.oarist.com/nasil.html#mimari) sayfasında.

| Katman | Araç |
|---|---|
| Depolama | Apache Iceberg tabloları, Apache Polaris kataloğu |
| İşleme | DuckDB, dbt, Apache Spark |
| Olay akışı | Apache Kafka, Spark Structured Streaming |
| Orkestrasyon | Apache Airflow 3 |
| Denetim ve yayın | dbt testleri, GitHub Actions, GitHub Pages |

## Yayın

`main` dalına bir değişiklik gönderildiğinde [GitHub Actions](.github/workflows/yayin.yml) `bash panel/denetle.sh` komutunu çalıştırır. Bütün denetimler geçerse `panel/site` klasörü [istanbul.oarist.com](https://istanbul.oarist.com/) adresinde yayımlanır, geçmezse önceki sürüm yayında kalır.

## Denetimin Yakaladığı Hata

Gece raporu hiçbir uyarı vermeden çalışıyor, ancak toplamı kaynakla tutmuyordu. Toplamları karşılaştıran test, yolculuk sayısı yerine yolcu sayısının toplandığını ortaya çıkardı ve rapor yayına çıkmadan düzeltildi.

## Bir Tasarım Kararı

Köprü raporu belirli bir saate değil, okuduğu tabloların hazır olmasına bağlı çalışıyor. Gece işi uzadığında rapor eksik sayılarla çıkmak yerine veriyi bekliyor.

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

Katılımcıların kullandığı başlangıç deposu: [Eğitim şablonu](https://github.com/veri-muhendisligi-bootcamp/istanbul-mobilite-veri-platformu)
