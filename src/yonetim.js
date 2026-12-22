import { KATEGORILER } from "./config.js";
import {
  istatistikGetir,
  urunleriGetir,
  urunEkle,
  urunGuncelle,
  urunSil,
  siparisleriGetir,
  siparisDurumGuncelle,
  siparisIptalEt
} from "./api.js";
import {
  durumGoster,
  istatistikCiz,
  yonetimUrunListesiCiz,
  yonetimSiparisListesiCiz,
  hataListesiCiz,
  bilgiMesajiCiz
} from "./ekran.js";

let duzenlenenId = null;
let aktifSiparisDurumu = "";

function kategoriSecenegiDoldur() {
  const secim = document.getElementById("urun-kategori");
  secim.textContent = "";
  for (const kat of KATEGORILER) {
    const opt = document.createElement("option");
    opt.value = kat.deger;
    opt.textContent = kat.etiket;
    secim.appendChild(opt);
  }
}

function formuSifirla() {
  duzenlenenId = null;
  document.getElementById("urun-form-baslik").textContent = "Yeni Ürün Ekle";
  document.getElementById("urun-kaydet-btn").textContent = "Ekle";
  document.getElementById("urun-vazgec-btn").classList.add("gizli");
  document.getElementById("urun-ad").value = "";
  document.getElementById("urun-kategori").value = KATEGORILER[0].deger;
  document.getElementById("urun-fiyat").value = "";
  document.getElementById("urun-aciklama").value = "";
  document.getElementById("urun-vejetaryen").checked = false;
  document.getElementById("urun-stokta").checked = true;
}

function formuDuzenlemeyeAl(urun) {
  duzenlenenId = urun.id;
  document.getElementById("urun-form-baslik").textContent = `Ürünü Düzenle (#${urun.id})`;
  document.getElementById("urun-kaydet-btn").textContent = "Güncelle";
  document.getElementById("urun-vazgec-btn").classList.remove("gizli");
  document.getElementById("urun-form-hatalar").textContent = "";

  document.getElementById("urun-ad").value = urun.ad;
  document.getElementById("urun-kategori").value = urun.kategori;
  document.getElementById("urun-fiyat").value = String(urun.fiyat);
  document.getElementById("urun-aciklama").value = urun.aciklama;
  document.getElementById("urun-vejetaryen").checked = urun.vejetaryen;
  document.getElementById("urun-stokta").checked = urun.stokta;
}

async function istatistikleriYukle() {
  const durum = document.getElementById("istatistik-durum");
  const kartlar = document.getElementById("istatistik-kartlari");
  durumGoster(durum, "yukleniyor", "Yükleniyor...");

  try {
    const veri = await istatistikGetir();
    durumGoster(durum, null, "");
    istatistikCiz(kartlar, veri);
  } catch (hata) {
    kartlar.textContent = "";
    durumGoster(durum, "hata", hata.message);
  }
}

async function yonetimUrunleriniYukle() {
  const durum = document.getElementById("yonetim-urun-durum");
  const liste = document.getElementById("yonetim-urun-listesi");
  durumGoster(durum, "yukleniyor", "Yükleniyor...");

  try {
    const { istek } = urunleriGetir();
    const urunler = await istek;
    if (urunler.length === 0) {
      liste.textContent = "";
      durumGoster(durum, "bos", "Henüz ürün bulunmuyor.");
    } else {
      durumGoster(durum, null, "");
      yonetimUrunListesiCiz(liste, urunler, {
        duzenle: (urun) => formuDuzenlemeyeAl(urun),
        sil: async (urun) => {
          const onay = confirm(`"${urun.ad}" ürününü silmek istediğinize emin misiniz?`);
          if (!onay) return;
          const mesajAlani = document.getElementById("urun-form-hatalar");
          try {
            await urunSil(urun.id);
            if (duzenlenenId === urun.id) formuSifirla();
            bilgiMesajiCiz(mesajAlani, "Ürün başarıyla silindi.");
            await Promise.all([yonetimUrunleriniYukle(), istatistikleriYukle()]);
          } catch (hata) {
            hataListesiCiz(mesajAlani, hata.message, hata.ayrintilar);
          }
        }
      });
    }
  } catch (hata) {
    liste.textContent = "";
    durumGoster(durum, "hata", hata.message);
  }
}

async function siparisleriYukle() {
  const durum = document.getElementById("yonetim-siparis-durum");
  const liste = document.getElementById("yonetim-siparis-listesi");
  const yenileBtn = document.getElementById("siparis-yenile-btn");

  durumGoster(durum, "yukleniyor", "Yükleniyor...");
  yenileBtn.disabled = true;

  try {
    const siparisler = await siparisleriGetir(aktifSiparisDurumu);
    if (siparisler.length === 0) {
      liste.textContent = "";
      durumGoster(durum, "bos", "Henüz sipariş yok.");
    } else {
      durumGoster(durum, null, "");
      yonetimSiparisListesiCiz(liste, siparisler, {
        durumGecir: async (id, yeniDurum) => {
          try {
            await siparisDurumGuncelle(id, yeniDurum);
            await siparisleriYukle();
          } catch (hata) {
            durumGoster(durum, "hata", hata.message);
          }
        },
        iptal: async (id) => {
          const onay = confirm(`#${id} numaralı siparişi iptal etmek istediğinize emin misiniz?`);
          if (!onay) return;
          try {
            await siparisIptalEt(id);
            await siparisleriYukle();
          } catch (hata) {
            durumGoster(durum, "hata", hata.message);
          }
        }
      });
    }
  } catch (hata) {
    liste.textContent = "";
    durumGoster(durum, "hata", hata.message);
  } finally {
    yenileBtn.disabled = false;
  }
}

export async function yonetimVerileriniYenile() {
  await Promise.all([
    istatistikleriYukle(),
    yonetimUrunleriniYukle(),
    siparisleriYukle()
  ]);
}

export function yonetimSekmesiniBaslat() {
  kategoriSecenegiDoldur();

  document.getElementById("urun-vazgec-btn").addEventListener("click", () => {
    formuSifirla();
    document.getElementById("urun-form-hatalar").textContent = "";
  });

  document.getElementById("urun-formu").addEventListener("submit", async (e) => {
    e.preventDefault();
    const mesajAlani = document.getElementById("urun-form-hatalar");
    const kaydetBtn = document.getElementById("urun-kaydet-btn");

    const veri = {
      ad: document.getElementById("urun-ad").value,
      kategori: document.getElementById("urun-kategori").value,
      fiyat: Number(document.getElementById("urun-fiyat").value),
      aciklama: document.getElementById("urun-aciklama").value,
      vejetaryen: document.getElementById("urun-vejetaryen").checked,
      stokta: document.getElementById("urun-stokta").checked
    };

    kaydetBtn.disabled = true;
    try {
      if (duzenlenenId !== null) {
        await urunGuncelle(duzenlenenId, veri);
        bilgiMesajiCiz(mesajAlani, "Ürün başarıyla güncellendi.");
      } else {
        await urunEkle(veri);
        bilgiMesajiCiz(mesajAlani, "Yeni ürün başarıyla eklendi.");
      }
      formuSifirla();
      await Promise.all([yonetimUrunleriniYukle(), istatistikleriYukle()]);
    } catch (hata) {
      hataListesiCiz(mesajAlani, hata.message, hata.ayrintilar);
    } finally {
      kaydetBtn.disabled = false;
    }
  });

  document.querySelectorAll(".siparis-filtre-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      aktifSiparisDurumu = btn.dataset.durum;
      document.querySelectorAll(".siparis-filtre-btn").forEach((b) => {
        b.classList.toggle("secili", b.dataset.durum === aktifSiparisDurumu);
      });
      siparisleriYukle();
    });
  });

  document.getElementById("siparis-yenile-btn").addEventListener("click", () => {
    siparisleriYukle();
  });
}
