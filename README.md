# Valorant Sens Finder

Tarayıcıda çalışan, en iyi Valorant hassasiyetini bulan bir aim trainer. Kurulum yok.

## Kullanım

1. `index.html` dosyasını Chrome veya Edge ile aç.
2. Şu anki sensini ve DPI değerini gir, **Flick testi** veya **Tracking testi**'ne bas.
3. Tarayıcıyı tam ekran yap (F11).
   - Flick: hedefleri olabildiğince hızlı vur (yaklaşık 14 dakika).
   - Tracking: tıklamadan nişangâhı hareketli hedefin üstünde tut (yaklaşık 12 dakika). Puan, hedefin üstünde geçirdiğin sürenin oranıdır; sonuç ekranında aşama başına doğruluk ve sens bazlı grafik gösterilir.

## Aim antrenmanı

Sens hesaplamaz, girdiğin sensle 60 saniyelik pratiktir. Düşmanlar sağa sola koşar, aniden durur ve farklı mesafelerde (6-20 m) çıktığı için boyutları değişir. Sadece kafa vuruşu sayılır. Sonunda vuruş sayısı, isabet ve ortalama vuruş süresi gösterilir.

## PSA modu

Topluluktaki "Perfect Sensitivity Approximation" yönteminin karşılığı. Sensinin %50 ve %150'si A/B olarak denenir (25 saniye koşan düşman takibi + 4 kez 90°-180° arkaya dönüp vurma), hislerine göre birini seçersin ve aralık yarıya iner. 6 turda biter. Sonuç öznel bir tercihtir, ölçülmüş bir performans farkı değildir; yöntemin bağımsız bir doğrulaması yok.

## Nasıl hesaplıyor?

- Her turda mevcut tahminin etrafındaki 5 farklı sens, hangisi olduğu gösterilmeden, rastgele sırayla denenir.
- Hedef boyutu (1°–4°) ve flick mesafesi (7°–25°) değişkendir; aralıklar [Boudaoud ve ark.](https://arxiv.org/abs/2203.12050) çalışmasına yakındır.
- Her blokta ilk 15 atış alışma sayılır ve puana katılmaz.
- Testin başında ve sonunda kendi sensinle birer kontrol bloğu oynanır; aradaki fark ısınma ya da yorgunluğu gösterir.
- Her atış Fitts yasasına göre puanlanır (hedefin zorluğu / vurma süresi), ıskalar puanı ciddi düşürür.
- Puanlara `ln(sens)` üzerinden bir parabol oturtulur; tepe noktası senin sensindir. Her turda arama aralığı daralır ve girdiğin sensin 1.4 katından fazla uzaklaşmaz.
- Güven aralığı, atışlar değil bloklar yeniden örneklenerek (bootstrap) hesaplanır. Aralık çok genişse sayı yerine "güvenilir sonuç çıkmadı" yazar.

Mouse hareketi ham okunur (Windows ivmesi devre dışı), dönüş Valorant ile aynıdır: `sens × 0.07°` / count, yatay FOV 103°.

## Hassasiyet hakkında

Sonuç 6 haneli gösterilir ama insan performansı o kadar tutarlı değildir; güven aralığına bak. Valorant oyun içinde 3 ondalık hane kabul eder. Simüle edilen oyuncularda tipik hata %2-6 civarındadır; gerçek oyuncuda daha yüksek olabilir. Sensler arasındaki fark küçükse çoğu zaman "güvenilir sonuç çıkmadı" görürsün.

## Test

```
node test.js
```
