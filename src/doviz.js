import { DOVIZ_API_ADRESI } from "./config.js";

export async function dovizKurlariniGetir() {
  const parametreler = new URLSearchParams({
    base: "TRY",
    symbols: "EUR,USD"
  });

  try {
    const cevap = await fetch(`${DOVIZ_API_ADRESI}?${parametreler.toString()}`);
    if (!cevap.ok) {
      return null;
    }
    const veri = await cevap.json();
    if (!veri || !veri.rates || typeof veri.rates.EUR !== "number" || typeof veri.rates.USD !== "number") {
      return null;
    }
    return {
      tarih: veri.date || "",
      eur: veri.rates.EUR,
      usd: veri.rates.USD
    };
  } catch {
    return null;
  }
}
