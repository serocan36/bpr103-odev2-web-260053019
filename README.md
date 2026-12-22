# BPR 103 Ödev 2 Kafe Sipariş Sistemi
Ders Kodu: BPR 103
Ders Adı: Web Tasarımı ve Kodlama
Dönem: 2026-2027 Güz
Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
Ödev No: 2
Ödev Adı: Kafe Sipariş Sistemi
Öğrenci Adı Soyadı: Serhat Mazak
Öğrenci No: 260053019
Program: Bilgisayar Programcılığı
GitHub Kullanıcı Adı: serocan36
GitHub Repo Linki: https://github.com/serocan36/bpr103-odev2-api-260053019, https://github.com/serocan36/bpr103-odev2-web-260053019
Yayın Adresi (Ön Yüz): https://serocan36.github.io/bpr103-odev2-web-260053019/
API Adresi: https://bpr103-odev2-api-260053019.onrender.com

## Özellikler
- Müşteri ve Yönetim olmak üzere iki sekmeli arayüz ve localStorage ile sekme hafızası
- Sunucu taraflı kategori, arama, vejetaryen, stok durumu ve fiyat sıralama filtreleri
- Frankfurter API üzerinden güncel EUR ve USD kur dönüşümü
- Yerel sepette adet yönetimi, sunucuda hesaplanan sipariş toplamı ve canlı sipariş takibi
- Yönetim sekmesinde istatistik kartları, ürün ekleme-düzenleme-silme ve sipariş durum yönetimi

## Kullanılan Teknolojiler ve Paketler
- Vite (Vanilla JavaScript şablonu), HTML5, CSS3 (Grid ve Flexbox)
- canvas-confetti: Sipariş başarıyla oluşturulduğunda ekranda kutlama efekti gösterir

## Dış API Bilgisi
- API Adı: Frankfurter API
- Belgeler: https://frankfurter.dev/
- Kullanılan Uç Nokta: https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD

## Kurulum ve Çalıştırma
```bash
npm install
npm run dev
npm run build
```

## Bilinen Sınırlar
API sunucusu Render ücretsiz planında barındırıldığı için 15 dakika boyunca istek almadığında uyku moduna geçer ve ilk istekte yanıt süresi uzayabilir. Ayrıca Render ücretsiz planında dosya sistemi geçici olduğundan sunucu yeniden başlatıldığında veya uyandıktan sonra eklenen ürün ve sipariş verileri sıfırlanıp başlangıç dosyalarına döner.