import confetti from "canvas-confetti";
import { KATEGORILER } from "./config.js";
import { urunleriGetir, siparisOlustur, tekSiparisGetir } from "./api.js";
import { dovizKurlariniGetir } from "./doviz.js";
import {
  durumGoster,
  urunListesiCiz,
  sepetCiz,
  siparisOnayiCiz,
  siparisTakipCiz,
  hataListesiCiz
} from "./ekran.js";

const SEPET_ANAHTAR = "odev2-sepet";
const SON_SIPARIS_ANAHTAR = "odev2-sonSiparis";

let tumUrunler = [];
let guncelKurlar = null;
let sepet = [];

const filtreDurumu = {
  kategori: "",
  ara: "",
  vejetaryen: false,
  stokta: false,
  sirala: ""
};

function sepetiYukle() {
  try {
    const kayit = localStorage.getItem(SEPET_ANAHTAR);
    const parsed = kayit ? JSON.parse(kayit) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sepetiKaydet() {
  localStorage.setItem(SEPET_ANAHTAR, JSON.stringify(sepet));
}

function sepetiGuncelleCiz() {
  const sepetListesi = document.getElementById("sepet-listesi");
  const toplamTutar = document.getElementById("sepet-toplam-tutar");

  sepetCiz(sepetListesi, toplamTutar, sepet, tumUrunler, {
    artir: (urunId) => {
      const kalem = sepet.find((k) => k.urunId === urunId);
      if (kalem && kalem.adet < 10) {
        kalem.adet += 1;
        sepetiKaydet();
        sepetiGuncelleCiz();
      }
    },
    azalt: (urunId) => {
      const kalem = sepet.find((k) => k.urunId === urunId);
      if (!kalem) return;
      if (kalem.adet > 1) {
        kalem.adet -= 1;
      } else {
        sepet = sepet.filter((k) => k.urunId !== urunId);
      }
      sepetiKaydet();
      sepetiGuncelleCiz();
    },
    cikar: (urunId) => {
      sepet = sepet.filter((k) => k.urunId !== urunId);
      sepetiKaydet();
      sepetiGuncelleCiz();
    }
  });
}

function sepeteEkle(urunId) {
  const mevcut = sepet.find((k) => k.urunId === urunId);
  if (mevcut) {
    if (mevcut.adet < 10) mevcut.adet += 1;
  } else {
    sepet.push({ urunId, adet: 1 });
  }
  sepetiKaydet();
  sepetiGuncelleCiz();
}

export async function filtreliMenuyuYukle() {
  const menuDurum = document.getElementById("menu-durum");
  const urunListesi = document.getElementById("urun-listesi");
  const istekYoluBilgi = document.getElementById("istek-yolu-bilgi");
  const araBtn = document.getElementById("ara-btn");

  const { yol, istek } = urunleriGetir(filtreDurumu);
  istekYoluBilgi.textContent = `İstek: ${yol}`;
  durumGoster(menuDurum, "yukleniyor", "Yükleniyor...");
  araBtn.disabled = true;

  try {
    const urunler = await istek;
    const filtreVarMi = Boolean(
      filtreDurumu.kategori ||
      filtreDurumu.ara ||
      filtreDurumu.vejetaryen ||
      filtreDurumu.stokta
    );
    if (!filtreVarMi) {
      tumUrunler = urunler;
      sepetiGuncelleCiz();
    }

    if (urunler.length === 0) {
      urunListesi.textContent = "";
      durumGoster(menuDurum, "bos", "Aradığınız özelliklerde ürün bulunamadı.");
    } else {
      durumGoster(menuDurum, null, "");
      urunListesiCiz(urunListesi, urunler, guncelKurlar, sepeteEkle);
    }
  } catch (hata) {
    urunListesi.textContent = "";
    durumGoster(menuDurum, "hata", hata.message);
  } finally {
    araBtn.disabled = false;
  }
}

function kategoriButonlariniHazirla() {
  const kapsayici = document.getElementById("kategori-butonlari");
  kapsayici.textContent = "";

  const secenekler = [{ deger: "", etiket: "Tümü" }, ...KATEGORILER];

  for (const sec of secenekler) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = sec.deger === "" ? "kucuk-btn secili" : "kucuk-btn";
    btn.textContent = sec.etiket;
    btn.dataset.kategori = sec.deger;

    btn.addEventListener("click", () => {
      filtreDurumu.kategori = sec.deger;
      kapsayici.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("secili", b.dataset.kategori === sec.deger);
      });
      filtreliMenuyuYukle();
    });

    kapsayici.appendChild(btn);
  }
}

export async function musteriSekmesiniBaslat() {
  sepet = sepetiYukle();
  kategoriButonlariniHazirla();

  const sonSiparis = localStorage.getItem(SON_SIPARIS_ANAHTAR);
  if (sonSiparis) {
    document.getElementById("takip-no-girdisi").value = sonSiparis;
  }

  const menuDurum = document.getElementById("menu-durum");
  const urunListesi = document.getElementById("urun-listesi");
  const dovizBilgi = document.getElementById("doviz-bilgi");
  const istekYoluBilgi = document.getElementById("istek-yolu-bilgi");

  istekYoluBilgi.textContent = "İstek: /api/urunler";
  durumGoster(menuDurum, "yukleniyor", "Yükleniyor...");

  const { istek: urunIstegi } = urunleriGetir();
  const [urunSonucu, kurSonucu] = await Promise.all([
    urunIstegi.catch((err) => err),
    dovizKurlariniGetir()
  ]);

  guncelKurlar = kurSonucu;
  if (guncelKurlar) {
    dovizBilgi.textContent = `Döviz kurları tarihi: ${guncelKurlar.tarih} (Frankfurter)`;
  } else {
    dovizBilgi.textContent = "Döviz kurları şu an alınamıyor.";
  }

  if (urunSonucu instanceof Error) {
    durumGoster(menuDurum, "hata", urunSonucu.message);
  } else {
    tumUrunler = urunSonucu;
    if (tumUrunler.length === 0) {
      durumGoster(menuDurum, "bos", "Menüde henüz ürün bulunmuyor.");
    } else {
      durumGoster(menuDurum, null, "");
      urunListesiCiz(urunListesi, tumUrunler, guncelKurlar, sepeteEkle);
    }
  }

  sepetiGuncelleCiz();

  // Arama formu
  document.getElementById("arama-formu").addEventListener("submit", (e) => {
    e.preventDefault();
    filtreDurumu.ara = document.getElementById("arama-girdisi").value.trim();
    filtreliMenuyuYukle();
  });

  // Vejetaryen ve stokta onay kutulari
  document.getElementById("filtre-vejetaryen").addEventListener("change", (e) => {
    filtreDurumu.vejetaryen = e.target.checked;
    filtreliMenuyuYukle();
  });

  document.getElementById("filtre-stokta").addEventListener("change", (e) => {
    filtreDurumu.stokta = e.target.checked;
    filtreliMenuyuYukle();
  });

  // Siralama butonlari
  const artanBtn = document.getElementById("sirala-artan-btn");
  const azalanBtn = document.getElementById("sirala-azalan-btn");

  artanBtn.addEventListener("click", () => {
    filtreDurumu.sirala = filtreDurumu.sirala === "fiyat-artan" ? "" : "fiyat-artan";
    artanBtn.classList.toggle("secili", filtreDurumu.sirala === "fiyat-artan");
    azalanBtn.classList.remove("secili");
    filtreliMenuyuYukle();
  });

  azalanBtn.addEventListener("click", () => {
    filtreDurumu.sirala = filtreDurumu.sirala === "fiyat-azalan" ? "" : "fiyat-azalan";
    azalanBtn.classList.toggle("secili", filtreDurumu.sirala === "fiyat-azalan");
    artanBtn.classList.remove("secili");
    filtreliMenuyuYukle();
  });

  document.getElementById("filtre-sifirla-btn").addEventListener("click", () => {
    filtreDurumu.kategori = "";
    filtreDurumu.ara = "";
    filtreDurumu.vejetaryen = false;
    filtreDurumu.stokta = false;
    filtreDurumu.sirala = "";

    document.getElementById("arama-girdisi").value = "";
    document.getElementById("filtre-vejetaryen").checked = false;
    document.getElementById("filtre-stokta").checked = false;
    artanBtn.classList.remove("secili");
    azalanBtn.classList.remove("secili");
    document.querySelectorAll("#kategori-butonlari button").forEach((b) => {
      b.classList.toggle("secili", b.dataset.kategori === "");
    });
    filtreliMenuyuYukle();
  });

  // Siparis gonderme
  document.getElementById("siparis-formu").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sonucAlani = document.getElementById("siparis-sonuc");
    const gonderBtn = document.getElementById("siparis-gonder-btn");
    const masaNo = Number(document.getElementById("masa-no-girdisi").value);

    const kalemler = sepet.map((k) => ({
      urunId: Number(k.urunId),
      adet: Number(k.adet)
    }));

    gonderBtn.disabled = true;
    sonucAlani.textContent = "Sipariş gönderiliyor...";

    try {
      const olusan = await siparisOlustur({ masaNo, kalemler });
      sepet = [];
      sepetiKaydet();
      sepetiGuncelleCiz();
      localStorage.setItem(SON_SIPARIS_ANAHTAR, String(olusan.id));
      document.getElementById("takip-no-girdisi").value = String(olusan.id);
      siparisOnayiCiz(sonucAlani, olusan);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    } catch (hata) {
      hataListesiCiz(sonucAlani, hata.message, hata.ayrintilar);
    } finally {
      gonderBtn.disabled = false;
    }
  });

  // Siparis takibi
  document.getElementById("takip-formu").addEventListener("submit", async (e) => {
    e.preventDefault();
    const takipDurum = document.getElementById("takip-durum");
    const takipSonuc = document.getElementById("takip-sonuc");
    const sorgulaBtn = document.getElementById("takip-sorgula-btn");
    const id = Number(document.getElementById("takip-no-girdisi").value);

    sorgulaBtn.disabled = true;
    takipSonuc.textContent = "";
    durumGoster(takipDurum, "yukleniyor", "Yükleniyor...");

    try {
      const siparis = await tekSiparisGetir(id);
      durumGoster(takipDurum, null, "");
      siparisTakipCiz(takipSonuc, siparis);
    } catch (hata) {
      durumGoster(takipDurum, "hata", hata.message);
    } finally {
      sorgulaBtn.disabled = false;
    }
  });
}
