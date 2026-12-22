import "./style.css";
import { musteriSekmesiniBaslat, filtreliMenuyuYukle } from "./musteri.js";
import { yonetimSekmesiniBaslat, yonetimVerileriniYenile } from "./yonetim.js";

const SEKME_ANAHTAR = "odev2-sekme";
const KIMLIK_SATIRI = "BPR103 Ödev 2 | Serhat Mazak | 260053019";

console.log(KIMLIK_SATIRI);

function sekmeSec(sekmeAdi) {
  const musteriBolum = document.getElementById("sekme-musteri");
  const yonetimBolum = document.getElementById("sekme-yonetim");
  const musteriBtn = document.getElementById("sekme-musteri-btn");
  const yonetimBtn = document.getElementById("sekme-yonetim-btn");

  const yonetimMi = sekmeAdi === "yonetim";
  musteriBolum.classList.toggle("gizli", yonetimMi);
  yonetimBolum.classList.toggle("gizli", !yonetimMi);
  musteriBtn.classList.toggle("secili", !yonetimMi);
  yonetimBtn.classList.toggle("secili", yonetimMi);

  localStorage.setItem(SEKME_ANAHTAR, yonetimMi ? "yonetim" : "musteri");

  if (yonetimMi) {
    yonetimVerileriniYenile();
  } else {
    filtreliMenuyuYukle();
  }
}

document.getElementById("sekme-musteri-btn").addEventListener("click", () => sekmeSec("musteri"));
document.getElementById("sekme-yonetim-btn").addEventListener("click", () => sekmeSec("yonetim"));

yonetimSekmesiniBaslat();
musteriSekmesiniBaslat();

const kayitliSekme = localStorage.getItem(SEKME_ANAHTAR);
if (kayitliSekme === "yonetim") {
  sekmeSec("yonetim");
}
