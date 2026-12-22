import { API_ADRESI } from "./config.js";

export async function istekGonder(yol, secenekler = {}) {
  const ayarlar = {
    method: secenekler.method || "GET",
    headers: {}
  };

  if (secenekler.govde !== undefined) {
    ayarlar.headers["Content-Type"] = "application/json";
    ayarlar.body = JSON.stringify(secenekler.govde);
  }

  let cevap;
  try {
    cevap = await fetch(`${API_ADRESI}${yol}`, ayarlar);
  } catch (agHatasi) {
    const hata = new Error("Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.");
    throw hata;
  }

  if (cevap.status === 204) {
    return null;
  }

  let veri = null;
  try {
    veri = await cevap.json();
  } catch {
    veri = null;
  }

  if (!cevap.ok) {
    const mesaj = (veri && veri.hata) ? veri.hata : `Sunucu hatası (${cevap.status})`;
    const hata = new Error(mesaj);
    hata.durumKodu = cevap.status;
    hata.ayrintilar = (veri && Array.isArray(veri.ayrintilar)) ? veri.ayrintilar : [];
    throw hata;
  }

  return veri;
}

export function urunleriGetir(filtreler = {}) {
  const parametreler = new URLSearchParams();
  if (filtreler.kategori) parametreler.append("kategori", filtreler.kategori);
  if (filtreler.ara) parametreler.append("ara", filtreler.ara);
  if (filtreler.vejetaryen) parametreler.append("vejetaryen", "true");
  if (filtreler.stokta) parametreler.append("stokta", "true");
  if (filtreler.sirala) parametreler.append("sirala", filtreler.sirala);

  const sorgu = parametreler.toString();
  const yol = sorgu ? `/api/urunler?${sorgu}` : "/api/urunler";
  return { yol, istek: istekGonder(yol) };
}

export function istatistikGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function urunEkle(veri) {
  return istekGonder("/api/urunler", { method: "POST", govde: veri });
}

export function urunGuncelle(id, veri) {
  return istekGonder(`/api/urunler/${id}`, { method: "PUT", govde: veri });
}

export function urunSil(id) {
  return istekGonder(`/api/urunler/${id}`, { method: "DELETE" });
}

export function siparisleriGetir(durum = "") {
  const parametreler = new URLSearchParams();
  if (durum) parametreler.append("durum", durum);
  const sorgu = parametreler.toString();
  const yol = sorgu ? `/api/siparisler?${sorgu}` : "/api/siparisler";
  return istekGonder(yol);
}

export function tekSiparisGetir(id) {
  return istekGonder(`/api/siparisler/${id}`);
}

export function siparisOlustur(veri) {
  return istekGonder("/api/siparisler", { method: "POST", govde: veri });
}

export function siparisDurumGuncelle(id, durum) {
  return istekGonder(`/api/siparisler/${id}`, { method: "PUT", govde: { durum } });
}

export function siparisIptalEt(id) {
  return istekGonder(`/api/siparisler/${id}`, { method: "DELETE" });
}
