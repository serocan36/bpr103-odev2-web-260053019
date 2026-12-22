import { KATEGORILER, DURUM_ETIKETLERI } from "./config.js";

function kategoriEtiketiBul(deger) {
  const bulunan = KATEGORILER.find((k) => k.deger === deger);
  return bulunan ? bulunan.etiket : deger;
}

export function durumGoster(eleman, tur, mesaj) {
  eleman.textContent = "";
  if (!tur) {
    eleman.className = "durum-kutusu gizli";
    return;
  }
  eleman.className = `durum-kutusu ${tur}`;
  eleman.textContent = mesaj;
}

export function hataListesiCiz(kapsayici, anaMesaj, ayrintilar = []) {
  kapsayici.textContent = "";
  const kutu = document.createElement("div");
  kutu.className = "hata-kutusu";

  const baslik = document.createElement("p");
  baslik.textContent = anaMesaj;
  kutu.appendChild(baslik);

  if (ayrintilar.length > 0) {
    const liste = document.createElement("ul");
    for (const madde of ayrintilar) {
      const li = document.createElement("li");
      li.textContent = madde;
      liste.appendChild(li);
    }
    kutu.appendChild(liste);
  }

  kapsayici.appendChild(kutu);
}

export function bilgiMesajiCiz(kapsayici, mesaj) {
  kapsayici.textContent = "";
  const kutu = document.createElement("div");
  kutu.className = "basari-kutusu";
  kutu.textContent = mesaj;
  kapsayici.appendChild(kutu);
}

export function urunListesiCiz(kapsayici, urunler, kurlar, sepeteEkleOlayi) {
  kapsayici.textContent = "";

  for (const urun of urunler) {
    const kart = document.createElement("article");
    kart.className = urun.stokta ? "urun-kart" : "urun-kart tukendi";

    const ust = document.createElement("div");
    ust.className = "urun-kart-ust";

    const kat = document.createElement("span");
    kat.className = "etiket";
    kat.textContent = kategoriEtiketiBul(urun.kategori);
    ust.appendChild(kat);

    if (urun.vejetaryen) {
      const vej = document.createElement("span");
      vej.className = "etiket vej";
      vej.textContent = "Vejetaryen";
      ust.appendChild(vej);
    }

    if (!urun.stokta) {
      const tuk = document.createElement("span");
      tuk.className = "etiket tukendi-etiket";
      tuk.textContent = "Tükendi";
      ust.appendChild(tuk);
    }

    const baslik = document.createElement("h3");
    baslik.textContent = urun.ad;

    const aciklama = document.createElement("p");
    aciklama.className = "urun-aciklama";
    aciklama.textContent = urun.aciklama || "Açıklama bulunmuyor.";

    const alt = document.createElement("div");
    alt.className = "urun-kart-alt";

    const fiyat = document.createElement("p");
    fiyat.className = "fiyat-metin";
    if (kurlar) {
      const eurFiyat = (urun.fiyat * kurlar.eur).toFixed(2).replace(".", ",");
      const usdFiyat = (urun.fiyat * kurlar.usd).toFixed(2).replace(".", ",");
      fiyat.textContent = `${urun.fiyat} TL ≈ ${eurFiyat} € / ${usdFiyat} $`;
    } else {
      fiyat.textContent = `${urun.fiyat} TL`;
    }

    const ekleBtn = document.createElement("button");
    ekleBtn.type = "button";
    ekleBtn.className = "kucuk-btn";
    ekleBtn.textContent = urun.stokta ? "Sepete ekle" : "Tükendi";
    ekleBtn.disabled = !urun.stokta;
    ekleBtn.addEventListener("click", () => sepeteEkleOlayi(urun.id));

    alt.appendChild(fiyat);
    alt.appendChild(ekleBtn);

    kart.appendChild(ust);
    kart.appendChild(baslik);
    kart.appendChild(aciklama);
    kart.appendChild(alt);
    kapsayici.appendChild(kart);
  }
}

export function sepetCiz(kapsayici, toplamEleman, sepet, tumUrunler, olaylar) {
  kapsayici.textContent = "";

  if (sepet.length === 0) {
    const bos = document.createElement("p");
    bos.className = "bos-metin";
    bos.textContent = "Sepetiniz henüz boş.";
    kapsayici.appendChild(bos);
    toplamEleman.textContent = "0 TL";
    return;
  }

  let toplam = 0;

  for (const kalem of sepet) {
    const urun = tumUrunler.find((u) => u.id === kalem.urunId);
    const ad = urun ? urun.ad : `Ürün #${kalem.urunId}`;
    const birimFiyat = urun ? urun.fiyat : 0;
    const araToplam = birimFiyat * kalem.adet;
    toplam += araToplam;

    const satir = document.createElement("div");
    satir.className = "sepet-satir";

    const bilgi = document.createElement("div");
    const adEl = document.createElement("strong");
    adEl.textContent = ad;
    const fiyatEl = document.createElement("span");
    fiyatEl.textContent = ` (${birimFiyat} TL x ${kalem.adet} = ${araToplam} TL)`;
    bilgi.appendChild(adEl);
    bilgi.appendChild(fiyatEl);

    const kontroller = document.createElement("div");
    kontroller.className = "sepet-kontroller";

    const azaltBtn = document.createElement("button");
    azaltBtn.type = "button";
    azaltBtn.className = "mini-btn";
    azaltBtn.textContent = "-";
    azaltBtn.addEventListener("click", () => olaylar.azalt(kalem.urunId));

    const adetEl = document.createElement("span");
    adetEl.textContent = String(kalem.adet);

    const artirBtn = document.createElement("button");
    artirBtn.type = "button";
    artirBtn.className = "mini-btn";
    artirBtn.textContent = "+";
    artirBtn.addEventListener("click", () => olaylar.artir(kalem.urunId));

    const silBtn = document.createElement("button");
    silBtn.type = "button";
    silBtn.className = "mini-btn sil";
    silBtn.textContent = "Sil";
    silBtn.addEventListener("click", () => olaylar.cikar(kalem.urunId));

    kontroller.appendChild(azaltBtn);
    kontroller.appendChild(adetEl);
    kontroller.appendChild(artirBtn);
    kontroller.appendChild(silBtn);

    satir.appendChild(bilgi);
    satir.appendChild(kontroller);
    kapsayici.appendChild(satir);
  }

  toplamEleman.textContent = `${toplam} TL`;
}

export function siparisOnayiCiz(kapsayici, siparis) {
  kapsayici.textContent = "";
  const kutu = document.createElement("div");
  kutu.className = "basari-kutusu";

  const baslik = document.createElement("strong");
  baslik.textContent = `Siparişiniz alındı! Sipariş No: #${siparis.id} (Masa ${siparis.masaNo})`;
  kutu.appendChild(baslik);

  const liste = document.createElement("ul");
  for (const k of siparis.kalemler) {
    const li = document.createElement("li");
    li.textContent = `${k.ad} x ${k.adet} = ${k.araToplam} TL`;
    liste.appendChild(li);
  }
  kutu.appendChild(liste);

  const ozet = document.createElement("p");
  ozet.textContent = `Kesin Toplam: ${siparis.toplam} TL | Durum: ${DURUM_ETIKETLERI[siparis.durum] || siparis.durum}`;
  kutu.appendChild(ozet);

  kapsayici.appendChild(kutu);
}

export function siparisTakipCiz(kapsayici, siparis) {
  kapsayici.textContent = "";
  const kutu = document.createElement("div");
  kutu.className = "takip-kutu";

  const ust = document.createElement("div");
  ust.className = "takip-ust";

  const noEl = document.createElement("strong");
  noEl.textContent = `Sipariş #${siparis.id} (Masa ${siparis.masaNo})`;

  const rozet = document.createElement("span");
  rozet.className = `durum-rozet durum-${siparis.durum}`;
  rozet.textContent = DURUM_ETIKETLERI[siparis.durum] || siparis.durum;

  ust.appendChild(noEl);
  ust.appendChild(rozet);
  kutu.appendChild(ust);

  const liste = document.createElement("ul");
  for (const k of siparis.kalemler) {
    const li = document.createElement("li");
    li.textContent = `${k.ad} x ${k.adet} (${k.araToplam} TL)`;
    liste.appendChild(li);
  }
  kutu.appendChild(liste);

  const toplamEl = document.createElement("p");
  toplamEl.textContent = `Toplam: ${siparis.toplam} TL`;
  kutu.appendChild(toplamEl);

  kapsayici.appendChild(kutu);
}

export function istatistikCiz(kapsayici, veri) {
  kapsayici.textContent = "";

  const kartlar = [
    { etiket: "Toplam Ürün", deger: String(veri.urunSayisi) },
    { etiket: "Ortalama Fiyat", deger: `${veri.ortalamaFiyat} TL` },
    { etiket: "Tükenen Ürün", deger: String(veri.stoktaOlmayan) }
  ];

  for (const kat of KATEGORILER) {
    const sayi = (veri.kategoriler && veri.kategoriler[kat.deger] !== undefined) ? veri.kategoriler[kat.deger] : 0;
    kartlar.push({ etiket: kat.etiket, deger: String(sayi) });
  }

  for (const item of kartlar) {
    const kart = document.createElement("div");
    kart.className = "istatistik-kart";

    const d = document.createElement("strong");
    d.textContent = item.deger;

    const e = document.createElement("span");
    e.textContent = item.etiket;

    kart.appendChild(d);
    kart.appendChild(e);
    kapsayici.appendChild(kart);
  }
}

export function yonetimUrunListesiCiz(kapsayici, urunler, olaylar) {
  kapsayici.textContent = "";

  for (const urun of urunler) {
    const satir = document.createElement("div");
    satir.className = "yonetim-satir";

    const sol = document.createElement("div");
    const ad = document.createElement("strong");
    ad.textContent = urun.ad;

    const detay = document.createElement("p");
    detay.className = "kucuk-metin";
    const stokMetin = urun.stokta ? "Stokta" : "Tükendi";
    detay.textContent = `${kategoriEtiketiBul(urun.kategori)} | ${urun.fiyat} TL | ${stokMetin}`;

    sol.appendChild(ad);
    sol.appendChild(detay);

    const sag = document.createElement("div");
    sag.className = "buton-yan";

    const duzenleBtn = document.createElement("button");
    duzenleBtn.type = "button";
    duzenleBtn.className = "kucuk-btn";
    duzenleBtn.textContent = "Düzenle";
    duzenleBtn.addEventListener("click", () => olaylar.duzenle(urun));

    const silBtn = document.createElement("button");
    silBtn.type = "button";
    silBtn.className = "kucuk-btn tehlike";
    silBtn.textContent = "Sil";
    silBtn.addEventListener("click", () => olaylar.sil(urun));

    sag.appendChild(duzenleBtn);
    sag.appendChild(silBtn);

    satir.appendChild(sol);
    satir.appendChild(sag);
    kapsayici.appendChild(satir);
  }
}

export function yonetimSiparisListesiCiz(kapsayici, siparisler, olaylar) {
  kapsayici.textContent = "";

  for (const siparis of siparisler) {
    const kart = document.createElement("div");
    kart.className = "siparis-kart";

    const ust = document.createElement("div");
    ust.className = "takip-ust";

    const baslik = document.createElement("strong");
    baslik.textContent = `#${siparis.id} — Masa ${siparis.masaNo}`;

    const rozet = document.createElement("span");
    rozet.className = `durum-rozet durum-${siparis.durum}`;
    rozet.textContent = DURUM_ETIKETLERI[siparis.durum] || siparis.durum;

    ust.appendChild(baslik);
    ust.appendChild(rozet);
    kart.appendChild(ust);

    const tarih = document.createElement("p");
    tarih.className = "kucuk-metin";
    tarih.textContent = new Date(siparis.olusturmaTarihi).toLocaleString("tr-TR");
    kart.appendChild(tarih);

    const liste = document.createElement("ul");
    for (const k of siparis.kalemler) {
      const li = document.createElement("li");
      li.textContent = `${k.ad} x ${k.adet} (${k.araToplam} TL)`;
      liste.appendChild(li);
    }
    kart.appendChild(liste);

    const toplam = document.createElement("p");
    toplam.className = "fiyat-metin";
    toplam.textContent = `Toplam: ${siparis.toplam} TL`;
    kart.appendChild(toplam);

    const islemler = document.createElement("div");
    islemler.className = "buton-yan";

    if (siparis.durum === "hazirlaniyor") {
      const hazirBtn = document.createElement("button");
      hazirBtn.type = "button";
      hazirBtn.className = "kucuk-btn";
      hazirBtn.textContent = "Hazır";
      hazirBtn.addEventListener("click", () => olaylar.durumGecir(siparis.id, "hazir"));
      islemler.appendChild(hazirBtn);

      const iptalBtn = document.createElement("button");
      iptalBtn.type = "button";
      iptalBtn.className = "kucuk-btn tehlike";
      iptalBtn.textContent = "İptal et";
      iptalBtn.addEventListener("click", () => olaylar.iptal(siparis.id));
      islemler.appendChild(iptalBtn);
    } else if (siparis.durum === "hazir") {
      const teslimBtn = document.createElement("button");
      teslimBtn.type = "button";
      teslimBtn.className = "kucuk-btn";
      teslimBtn.textContent = "Teslim edildi";
      teslimBtn.addEventListener("click", () => olaylar.durumGecir(siparis.id, "teslim-edildi"));
      islemler.appendChild(teslimBtn);
    }

    kart.appendChild(islemler);
    kapsayici.appendChild(kart);
  }
}
