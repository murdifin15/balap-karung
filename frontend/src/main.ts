import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/big-shoulders-stencil/wght.css";
import "./layar/gaya.css";
import { Vector3 } from "three";
import { estafetBaru, letakSepedaRegu, OPER, PANJANG_KARUNG, peringkatEstafet, selesaiBagian, susunRegu, type Regu } from "./aturan/estafet.ts";
import { buatJam } from "./aturan/jam.ts";
import { ayunan, gigit, KERUPUK, kerupukBaru, saatLewat } from "./aturan/kerupuk.ts";
import { LAMA_JATUH_LAWAN, letakLawan } from "./aturan/lawan.ts";
import { susunHasil } from "./aturan/lomba.ts";
import { ketuk, letak, maju, pelariBaru, type Kejadian } from "./aturan/lompatan.ts";
import { buatPenjagaMutu } from "./aturan/mutu.ts";
import { majukan, pindah, SEPEDA, sepedaBaru, susunRintangan, type Rintangan } from "./aturan/sepeda.ts";
import { SETELAN_AWAL, type Setelan } from "./aturan/setelan.ts";
import { campur, poseFinis, poseKarung, poseKerupuk, poseSepeda, type Pose } from "./dunia/kamera.ts";
import { buatKapur } from "./dunia/kapur.ts";
import { buatKerupuk, buatSasaran } from "./dunia/kerupuk3d.ts";
import { buatLapangan } from "./dunia/lapangan.ts";
import { FINIS_SEPEDA, POS_KERUPUK, POSISI, START_SEPEDA } from "./dunia/lintasan.ts";
import { buatLintasan } from "./dunia/lintasan3d.ts";
import { buatOrang, type Orang } from "./dunia/orang.ts";
import { buatPanggung } from "./dunia/panggung.ts";
import { buatPelari } from "./dunia/pelari.ts";
import { REGU } from "./dunia/regu.ts";
import { buatRintangan } from "./dunia/rintangan.ts";
import { buatPesepeda } from "./dunia/sepeda3d.ts";
import { pasangSikap } from "./dunia/sikap.ts";
import { jalurX } from "./dunia/warna.ts";
import { buatPapan } from "./layar/papan.ts";
import { bulatkanWaktu, kirimSelesai, kirimSiap } from "./penghubung.ts";
import { buatSuara } from "./suara.ts";

const HITUNG_MUNDUR = 3;
/** Lama kamera berpindah saat oper; sedikit lebih singkat daripada jeda opernya. */
const LAMA_PINDAH = OPER * 0.9;

// Huruf harus siap sebelum dicap ke karung, spanduk, nomor dada, dan papan nama.
await Promise.all(
  ["900 40px 'Big Shoulders Stencil Variable'", "800 40px 'Big Shoulders Stencil Variable'", "700 40px 'Atkinson Hyperlegible Next Variable'"].map(
    (huruf) => document.fonts.load(huruf),
  ),
).catch(() => undefined);

const arena = document.querySelector<HTMLElement>("#arena")!;
const kanvas = document.querySelector<HTMLCanvasElement>("#dunia")!;
// Satuan ukuran papan: mengikuti sisi yang paling sempit dari rancangan 960 x 540.
new ResizeObserver(() => arena.style.setProperty("--u", `${Math.min(arena.clientWidth / 960, arena.clientHeight / 540)}px`)).observe(arena);

const parameter = new URLSearchParams(location.search);
// Gerak dikurangi bila perangkat memintanya, atau lewat alamat berakhiran ?diam.
const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)");
const gerakDikurangi = () => kurangiGerak.matches || parameter.has("diam");
const tandaiGerak = () => arena.classList.toggle("diam", gerakDikurangi());
kurangiGerak.addEventListener("change", tandaiGerak);
tandaiGerak();

// Lapangan dan ketiga anggota tiap regu.
const panggung = buatPanggung(kanvas);
const lapangan = buatLapangan(panggung.adegan);
buatLintasan(panggung.adegan);
const kapur = buatKapur(panggung.adegan);
const x = jalurX(REGU[0]!.jalur);
const tim = REGU.map((rupa) => {
  const lajur = jalurX(rupa.jalur);
  const pelari = buatPelari(rupa);
  const pesepeda = buatPesepeda(rupa);
  const pemakan = buatOrang(rupa, "depan", true);
  const kerupuk = buatKerupuk(panggung.adegan, lajur);
  panggung.adegan.add(pelari.benda, pesepeda.benda, pemakan.benda);
  return { x: lajur, pelari, pesepeda, pemakan, kerupuk, gigitan: 0, digigitPada: -Infinity };
});
const sasaran = buatSasaran(panggung.adegan, x);
const pasangRintangan = buatRintangan(panggung.adegan, x);

const setelan: Setelan = { ...SETELAN_AWAL };
const nyata = () => performance.now() / 1000;
const suara = buatSuara();
let jam = buatJam(); // waktu permainan, berhenti saat dijeda

let pelari = pelariBaru(PANJANG_KARUNG);
let sepeda = sepedaBaru();
let rintangan: Rintangan[] = [];
let kerupuk = kerupukBaru();
let estafet = estafetBaru();
let lawan: Regu[] = [];
let aba = Infinity; // jam permainan saat aba-aba "Mulai!"
let lanjutPada: number | null = null; // jam nyata saat jeda berakhir, selama hitung mundurnya
let hasilTampil = false;
let mendaratPada = -Infinity;
let jatuhPada = -Infinity;
let batalGedebuk = () => {};
let abaTerakhir = "";
let tersentak = -Infinity; // waktu lomba saat terakhir jatuh, untuk guncangan kamera
let meleset = -Infinity;
// Rekor disimpan Karyaria. Bila game dibuka sendiri, rekor tidak ditampilkan.
let tersambung = false;
let rekor: number | null = null;
let rekorBaru = false;

// Kamera.
let jarakKamera = 0;
let tengadah = 0;
let lebarPandang = 55;
let poseKini: Pose = poseKarung(x, 0, 0, 55);
let dariPose: Pose | null = null;
let pindahPada = -Infinity;

// Masukan: satu jari atau satu tombol yang ditahan berarti mengayuh.
let jari: number | null = null;
let acuanX = 0;
const tombolTahan = new Set<string>();
const TOMBOL_AKSI = ["Space", "Enter", "ArrowUp"];
const kayuh = () => jari !== null || tombolTahan.size > 0;

const papan = buatPapan(setelan, parameter.has("uji"), {
  mulai: mulaiLomba,
  jeda,
  lanjut,
  suara: (ya) => suara.nyala(ya),
  disentuh: () => suara.buka(),
});

/** Detik sejak aba-aba: negatif selama hitung mundur, -Infinity sebelum Mulai ditekan. */
const waktuLomba = (saat: number) => jam.main(saat) - aba;
const sedangBerlomba = () => aba !== Infinity && estafet.finis === null;
/** Bagian yang sedang menerima masukan; null saat menu, hitung mundur, oper, dan sesudah finis. */
const bagianJalan = (w: number) => (estafet.finis === null && w >= estafet.mulaiBagian ? estafet.ke : null);

function jeda(): void {
  if (!sedangBerlomba()) return;
  if (!jam.dijeda()) majuSepeda(nyata());
  jari = null;
  tombolTahan.clear();
  lanjutPada = null;
  jam.jeda(nyata());
  batalGedebuk();
  papan.jeda(true);
}

function lanjut(): void {
  if (!jam.dijeda() || lanjutPada !== null) return;
  // Hitung mundur dulu, supaya pemain sempat bersiap.
  lanjutPada = nyata() + HITUNG_MUNDUR;
  papan.jeda(false);
}

function selesaiJeda(): void {
  lanjutPada = null;
  jam.lanjut(nyata());
  const g = pelari.gerak;
  if (g.jenis === "lompat") batalGedebuk = suara.gedebuk(false, g.mulai + g.lama - jam.main(nyata()));
}

function mulaiLomba(): void {
  const benih = Number(parameter.get("benih")) || Math.floor(Math.random() * 1e9);
  lawan = susunRegu(benih);
  pelari = pelariBaru(PANJANG_KARUNG);
  sepeda = sepedaBaru();
  rintangan = susunRintangan(benih + 17);
  pasangRintangan(rintangan);
  kerupuk = kerupukBaru();
  estafet = estafetBaru();
  jam = buatJam();
  lanjutPada = null;
  batalGedebuk();
  aba = jam.main(nyata()) + HITUNG_MUNDUR;
  hasilTampil = false;
  mendaratPada = jatuhPada = tersentak = meleset = pindahPada = -Infinity;
  dariPose = null;
  jarakKamera = tengadah = 0;
  for (const t of tim) {
    t.gigitan = 0;
    t.digigitPada = -Infinity;
  }
  abaTerakhir = "";
  jari = null;
  tombolTahan.clear();
  papan.siapLomba();
}

/** Satu bagian selesai pada `saat` detik sejak aba-aba. */
function oper(saat: number): void {
  dariPose = poseKini;
  pindahPada = saat;
  selesaiBagian(estafet, saat);
  if (estafet.finis === null) {
    suara.ketok(660, 0.7);
    suara.ketok(880, 0.7, 0.12);
    return;
  }
  suara.sorak();
  papan.finis();
  const skor = bulatkanWaktu(estafet.finis);
  kirimSelesai(skor);
  rekorBaru = rekor === null || skor < rekor;
  if (rekorBaru) rekor = skor;
}

function tanggapi(kejadian: Kejadian[]): void {
  for (const k of kejadian) {
    if (k.jenis === "lompat") {
      // Bunyi mendarat dijadwalkan sejak lepas landas, supaya tidak terlambat terdengar.
      const g = pelari.gerak;
      if (g.jenis === "lompat") batalGedebuk = suara.gedebuk(false, g.mulai + g.lama - jam.main(nyata()));
    } else if (k.jenis === "finis") {
      oper(k.waktu - aba);
    } else if (k.jenis === "mendarat") {
      mendaratPada = k.waktu;
      kapur.debu(x, pelari.gerak.jenis === "lompat" ? pelari.gerak.dari : pelari.posisi, k.waktu, 1);
    } else if (k.jenis === "nilai" && estafet.ke === 0) {
      papan.kata(k.nilai);
      if (k.nilai === "pas") suara.ketok(820 + pelari.irama * 70);
      if (k.nilai === "kecepetan") {
        batalGedebuk();
        suara.gedebuk(true);
        jatuhPada = k.waktu;
        tersentak = k.waktu - aba;
        kapur.debu(x, pelari.posisi + 0.5, k.waktu + 0.2, 1.6);
      } else if (k.selisih !== null && k.nilai !== "telat") {
        papan.catatSelisih(k.selisih);
      }
    }
  }
}

/** Memajukan sepeda sampai jam nyata `saat`, lalu menanggapi apa yang ditabraknya. */
function majuSepeda(saat: number): void {
  const w = waktuLomba(saat);
  if (bagianJalan(w) !== 1) return;
  const kena = sepeda.kena.length;
  const kayuhan = Math.floor(sepeda.jarak / 1.3);
  majukan(sepeda, w - estafet.mulaiBagian, kayuh(), rintangan);
  if (kayuh() && Math.floor(sepeda.jarak / 1.3) !== kayuhan) suara.kayuh();
  for (const k of sepeda.kena.slice(kena)) {
    if (k.jenis === "lubang") {
      papan.kata("jatuh");
      suara.gedebuk(true);
      tersentak = estafet.mulaiBagian + k.waktu;
    } else {
      papan.kata("byur");
      suara.cipratan();
    }
  }
  if (sepeda.finis !== null) oper(estafet.mulaiBagian + sepeda.finis);
}

function gigitan(w: number): void {
  const nilai = gigit(kerupuk, w - estafet.mulaiBagian);
  if (!nilai) return;
  papan.kata(nilai);
  if (nilai === "meleset") {
    meleset = w;
    suara.ketok(240, 0.6);
    return;
  }
  suara.kriuk(nilai === "pas");
  if (kerupuk.finis !== null) oper(estafet.mulaiBagian + kerupuk.finis);
}

/** Satu sentuhan atau tekan tombol. Jamnya diambil saat jari menyentuh, bukan saat diolah. */
function tekan(cap: number): void {
  if (jam.dijeda()) return;
  suara.buka();
  const saat = cap / 1000 - papan.geser();
  const w = waktuLomba(saat);
  const bagian = bagianJalan(w);
  if (bagian === 0) tanggapi(ketuk(pelari, jam.main(saat), setelan));
  else if (bagian === 2) gigitan(w);
}

function geser(arah: -1 | 1, cap: number): void {
  if (jam.dijeda()) return;
  majuSepeda(cap / 1000);
  if (bagianJalan(waktuLomba(cap / 1000)) === 1) pindah(sepeda, arah);
}

arena.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || (e.target as Element).closest("button, .panel")) return;
  e.preventDefault();
  if (jari !== null) return tekan(e.timeStamp); // jari kedua tetap bisa mengetuk
  // Sepeda dimajukan dulu dengan keadaan lama, baru kayuhan dinyalakan.
  if (!jam.dijeda()) majuSepeda(e.timeStamp / 1000);
  jari = e.pointerId;
  acuanX = e.clientX;
  tekan(e.timeStamp);
});
addEventListener("pointermove", (e) => {
  if (e.pointerId !== jari || Math.abs(e.clientX - acuanX) < 36) return;
  geser(e.clientX > acuanX ? 1 : -1, e.timeStamp);
  acuanX = e.clientX;
});
for (const jenis of ["pointerup", "pointercancel"] as const) {
  addEventListener(jenis, (e) => {
    if (e.pointerId !== jari) return;
    if (!jam.dijeda()) majuSepeda(e.timeStamp / 1000);
    jari = null;
  });
}
// Menahan jari lama di HP tidak boleh memunculkan menu dan memutus kayuhan.
arena.addEventListener("contextmenu", (e) => e.preventDefault());
// Lomba berhenti sendiri saat tab disembunyikan.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) jeda();
});
// Tombol yang dilepas di luar jendela tidak sempat memberi tahu.
addEventListener("blur", () => {
  tombolTahan.clear();
  jari = null;
});
document.addEventListener("keydown", (e) => {
  if (e.code === "KeyP" || e.code === "Escape") {
    if (!e.repeat) (jam.dijeda() && lanjutPada === null ? lanjut : jeda)();
    return;
  }
  if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
    e.preventDefault();
    if (!e.repeat) geser(e.code === "ArrowLeft" ? -1 : 1, e.timeStamp);
    return;
  }
  if (!TOMBOL_AKSI.includes(e.code)) return;
  if (e.target instanceof Element && e.target.closest("button")) return; // biarkan tombolnya yang bekerja
  e.preventDefault();
  if (e.repeat) return;
  // Di dalam Karyaria, tombol Mulai belum tentu terfokus; Enter di menu harus tetap bisa memulai.
  if (aba === Infinity || papan.bisaMainLagi()) {
    if (e.code === "ArrowUp") return;
    suara.buka();
    mulaiLomba();
    return;
  }
  if (!jam.dijeda()) majuSepeda(e.timeStamp / 1000);
  tombolTahan.add(e.code);
  tekan(e.timeStamp);
});
document.addEventListener("keyup", (e) => {
  if (!tombolTahan.has(e.code)) return;
  if (!jam.dijeda()) majuSepeda(e.timeStamp / 1000);
  tombolTahan.delete(e.code);
});

const jagaMutu = buatPenjagaMutu();
let tingkatMutu = 0;
let sebelum = jam.main(nyata());
let hitungGambar = 0;
let hitungSejak = nyata();

/** Sikap anggota ketiga: menunggu, menggigit (`lahap` 0..1), atau bersorak sesudah habis. */
function sikapPemakan(orang: Orang, lajur: number, lahap: number, bersorak: boolean, t: number, nomor: number): void {
  const z = -POS_KERUPUK;
  const lonjak = bersorak && !gerakDikurangi() ? Math.abs(Math.sin(t * 7 + nomor)) * 0.07 : 0;
  orang.benda.position.set(lajur, lonjak, z);
  const tangan = bersorak
    ? ([new Vector3(-0.36, 1.66, 0), new Vector3(0.36, 1.66, 0)] as const)
    : // Tangan di belakang punggung, seperti aturan lombanya.
      ([new Vector3(-0.05, 0.86, 0.2), new Vector3(0.05, 0.86, 0.2)] as const);
  orang.atur({
    pinggul: new Vector3(0, 0.84, 0),
    condong: lahap * 0.1,
    angguk: lahap,
    tangan,
    kaki: [new Vector3(-0.1, 0.06, 0), new Vector3(0.1, 0.06, 0)],
    waktu: t,
  });
}

function bingkai(): void {
  const kini = nyata();
  if (lanjutPada !== null && kini >= lanjutPada) selesaiJeda();
  const t = jam.main(kini);
  const selang = Math.min(Math.max(t - sebelum, 0), 0.1);
  sebelum = t;
  tanggapi(maju(pelari, t, setelan));
  if (!jam.dijeda()) majuSepeda(kini);
  const w = t - aba;
  const diam = gerakDikurangi();
  const ke = estafet.ke;
  const finis = estafet.finis;

  // Pelari karung.
  const g = pelari.gerak;
  const { jarak, pecahan } = letak(pelari, t);
  const angkat = pasangSikap(
    tim[0]!.pelari,
    {
      pecahan,
      jatuh: g.jenis === "jatuh" ? { umur: t - g.sejak, lama: setelan.lamaJatuh, dariPecahan: g.pecahan } : null,
      sejakMendarat: t - jatuhPada > setelan.lamaJatuh ? t - mendaratPada : Infinity,
    },
    t,
  );
  tim[0]!.pelari.benda.position.set(x, 0, -jarak);
  tim[0]!.pelari.tampilNama(ke === 0);

  // Pelari karung lawan.
  tim.slice(1).forEach(({ pelari: model, x: lajur }, i) => {
    const r = lawan[i];
    const l = r ? letakLawan(r.karung, w) : { jarak: 0, pecahan: null, lama: 0, umurJatuh: null };
    const pertama = r?.karung.segmen[0];
    const sejakMendarat =
      l.umurJatuh === null && l.pecahan !== null && pertama && w > pertama.mulai + pertama.lama ? l.pecahan * l.lama : Infinity;
    pasangSikap(
      model,
      { pecahan: l.pecahan, jatuh: l.umurJatuh !== null ? { umur: l.umurJatuh, lama: LAMA_JATUH_LAWAN, dariPecahan: 0 } : null, sejakMendarat },
      t + i,
    );
    model.benda.position.set(lajur, 0, -l.jarak);
    model.tampilNama(ke === 0 && l.jarak > jarak - 0.8);
  });

  // Pesepeda.
  const jarakSepeda = START_SEPEDA + sepeda.jarak;
  const jatuhSepeda = sepeda.waktu < sepeda.jatuhSampai;
  const sisi = sepeda.x * POSISI;
  tim.forEach((anggota, i) => {
    let d = START_SEPEDA;
    let laju = 0;
    let miring = 0;
    let geserX = 0;
    let finisSaat: number | null = null;
    if (i === 0) {
      d = jarakSepeda;
      laju = sepeda.kecepatan;
      geserX = sisi;
      miring = jatuhSepeda ? 1.25 : (sepeda.x - sepeda.tuju) * 0.22;
      if (sepeda.finis !== null) finisSaat = estafet.waktu[0]! + OPER + sepeda.finis;
    } else {
      const r = lawan[i - 1];
      if (r) {
        const l = letakSepedaRegu(r, w);
        d = START_SEPEDA + l.jarak;
        laju = l.laju;
        miring = l.umurJatuh !== null ? 1.25 : 0;
        if (w >= r.sepeda.finis) finisSaat = r.sepeda.finis;
      }
    }
    // Sesudah finis, sepeda meluncur sedikit lalu menepi, supaya pemakannya tidak terhalang.
    if (finisSaat !== null) {
      const tepi = Math.min(Math.max((w - finisSaat) / 0.8, 0), 1);
      d = FINIS_SEPEDA + tepi * 0.2;
      geserX += (0.75 - geserX) * tepi;
      laju = tepi < 1 ? 2 : 0;
    }
    anggota.pesepeda.benda.position.set(anggota.x + geserX, 0, -d);
    anggota.pesepeda.atur({ jarak: d - START_SEPEDA, laju, miring, waktu: t + i });
    anggota.pesepeda.tampilNama(ke === 1 ? d > jarakSepeda - 0.5 && i > 0 : ke === 0);
  });

  // Pemakan dan kerupuk.
  const wKerupuk = ke === 2 ? Math.max(w - estafet.mulaiBagian, 0) : 0;
  tim.forEach((anggota, i) => {
    let bagian = 0;
    let waktuAyun = w + i * 0.37;
    let tersenggol = 0;
    let selesai = false;
    if (i === 0) {
      bagian = kerupuk.bagian;
      waktuAyun = wKerupuk;
      selesai = finis !== null;
      if (ke === 2 && w < meleset + KERUPUK.kunci) tersenggol = Math.sin(w * 30) * 0.05 * (meleset + KERUPUK.kunci - w);
    } else {
      const r = lawan[i - 1];
      if (r) {
        const p = (w - r.kerupuk.mulai) / (r.kerupuk.finis - r.kerupuk.mulai);
        bagian = Math.floor(Math.min(Math.max(p, 0), 1) * KERUPUK.bagian);
        selesai = p >= 1;
      }
    }
    if (bagian > anggota.gigitan) anggota.digigitPada = t;
    anggota.gigitan = bagian;
    const lahap = Math.max(1 - (t - anggota.digigitPada) / 0.25, 0);
    anggota.kerupuk.atur(ayunan(Math.max(waktuAyun, 0)), bagian, tersenggol);
    sikapPemakan(anggota.pemakan, anggota.x, lahap, selesai, t, i);
    // Saat kamera dekat, papan nama lawan hanya terpotong di tepi layar.
    anggota.pemakan.nama.visible = finis !== null ? i > 0 : ke < 2;
  });

  // Lingkaran kapur dan debu di bagian karung.
  const sejakMendarat = t - mendaratPada;
  if (ke !== 0) kapur.lingkaran(x, 0, null);
  else if (g.jenis === "lompat") kapur.lingkaran(x, g.dari + g.jarak, 1 - pecahan!);
  else kapur.lingkaran(x, pelari.posisi, sejakMendarat < 0.1 && g.jenis === "darat" ? 0 : null);
  kapur.gerakDebu(t);

  // Kamera.
  jarakKamera += (jarak - jarakKamera) * (1 - Math.exp(-selang * 14));
  tengadah += ((finis !== null ? 1 : 0) - tengadah) * (1 - Math.exp(-selang * 4));
  const fov = diam ? 55 : ke === 0 ? 55 + pelari.irama * 2.6 : 55 + (sepeda.kecepatan / SEPEDA.kecepatan) * 9;
  lebarPandang += (fov - lebarPandang) * (1 - Math.exp(-selang * 5));
  let fokus = jarakKamera;
  let tujuan: Pose;
  if (finis !== null) {
    fokus = POS_KERUPUK;
    tujuan = poseFinis(x);
  } else if (ke === 2) {
    fokus = POS_KERUPUK;
    tujuan = poseKerupuk(x);
  } else if (ke === 1) {
    fokus = jarakSepeda;
    tujuan = poseSepeda(x, sisi, jarakSepeda, lebarPandang);
  } else tujuan = poseKarung(x, jarakKamera, diam ? 0 : angkat * 0.25, lebarPandang);
  // Berpindah halus saat oper; langsung berganti bila gerak dikurangi.
  const p = (w - pindahPada) / LAMA_PINDAH;
  poseKini = dariPose && !diam && p < 1 ? campur(dariPose, tujuan, p) : tujuan;
  const guncang = w - tersentak;
  if (!diam && guncang >= 0 && guncang < 0.35) {
    const s = Math.sin(guncang * 60) * (0.35 - guncang) * 0.25;
    poseKini = { ...poseKini, posisi: poseKini.posisi.clone().add(new Vector3(s, s * 0.6, 0)) };
  }
  panggung.pandang(poseKini, x, fokus);

  // Lingkaran kapur di mulut: menutup tepat saat kerupuk lewat.
  let sisa: number | null = null;
  if (ke === 2 && finis === null && (diam || p >= 1)) {
    let n = 1;
    while (saatLewat(n) < wKerupuk) n++;
    sisa = w < estafet.mulaiBagian ? 1 : (saatLewat(n) - wKerupuk) / KERUPUK.selang;
  }
  sasaran.atur(sisa, panggung.kamera);

  const adaFinis = finis !== null || lawan.some((r) => r.kerupuk.finis <= w);
  // Dekat gawang, benda berulang tidak lagi ikut maju, supaya pandangan ke belakang tidak kosong.
  lapangan.geser(Math.min(fokus, POS_KERUPUK - 26), fokus, t, adaFinis, diam);
  panggung.gambar();
  papan.angin(!diam && !jam.dijeda() && ke === 0 && pecahan !== null ? Math.max(pelari.irama - 1, 0) / 3 : 0);

  // Papan.
  papan.waktu(finis ?? Math.max(w, 0));
  const kemajuan =
    finis !== null ? 3 : ke === 0 ? Math.min(jarak / PANJANG_KARUNG, 1) : ke === 1 ? 1 + sepeda.jarak / SEPEDA.panjang : 2 + kerupuk.bagian / KERUPUK.bagian;
  if (!hasilTampil) papan.urutan(lawan.length ? peringkatEstafet(kemajuan, finis ?? w, lawan) : 1);
  papan.kemajuan([
    kemajuan,
    ...[0, 1, 2].map((i) => {
      const r = lawan[i];
      if (!r) return 0;
      if (w >= r.kerupuk.finis) return 3;
      if (w >= r.kerupuk.mulai) return 2 + (w - r.kerupuk.mulai) / (r.kerupuk.finis - r.kerupuk.mulai);
      if (w >= r.sepeda.mulai) return 1 + letakSepedaRegu(r, w).jarak / SEPEDA.panjang;
      return Math.min(letakLawan(r.karung, w).jarak / PANJANG_KARUNG, 1);
    }),
  ]);
  papan.bagian(ke);
  papan.irama(pelari.irama);
  papan.jarak(sepeda.jarak);
  papan.gigitan(kerupuk.bagian);
  const teksAba = jam.dijeda()
    ? lanjutPada === null
      ? ""
      : String(Math.ceil(lanjutPada - kini))
    : w < -HITUNG_MUNDUR || w > 0.7
      ? ""
      : w < 0
        ? String(Math.ceil(-w))
        : "Mulai!";
  papan.aba(teksAba);
  if (teksAba !== abaTerakhir) {
    abaTerakhir = teksAba;
    if (teksAba === "Mulai!") {
      suara.ketok(780, 0.8);
      suara.ketok(1040, 0.8, 0.09);
    } else if (teksAba) suara.ketok(520, 0.6);
  }
  // Spanduk nama bagian selama hitung mundur dan oper; sesudahnya petunjuk kecil sebentar.
  const menunggu = aba !== Infinity && finis === null && w < estafet.mulaiBagian;
  papan.oper(menunggu ? ke : null);
  if (ke === 1 && !menunggu && w - estafet.mulaiBagian < 0.05 && sepeda.jarak === 0) suara.bel();
  const sejakMulai = w - estafet.mulaiBagian;
  const petunjuk =
    finis === null && sejakMulai >= 0 && (ke === 0 ? sejakMulai > 0.7 && g.jenis === "diam" && pelari.posisi === 0 : sejakMulai < 3);
  papan.petunjuk(petunjuk ? ke : null);
  if (finis !== null && !hasilTampil && w - finis > 1.8) {
    hasilTampil = true;
    papan.hasil(susunHasil(estafet, lawan), estafet.waktu, tersambung && rekor !== null ? { waktu: rekor, baru: rekorBaru } : null);
  }

  hitungGambar++;
  if (kini - hitungSejak >= 0.5) {
    const perDetik = hitungGambar / (kini - hitungSejak);
    papan.kelancaran(perDetik);
    // Di bawah 5 berarti halaman tidak sedang dilihat, bukan HP yang lambat.
    if (sedangBerlomba() && !jam.dijeda() && perDetik > 5) {
      const baru = jagaMutu(perDetik);
      if (baru !== tingkatMutu) {
        tingkatMutu = baru;
        panggung.mutu(baru);
        lapangan.mutu(baru);
      }
    }
    hitungGambar = 0;
    hitungSejak = kini;
  }
  requestAnimationFrame(bingkai);
}
requestAnimationFrame(bingkai);
kirimSiap(({ skorTerbaik }) => {
  tersambung = true;
  rekor = skorTerbaik;
});

// Untuk mencoba dari konsol saat pengembangan.
if (import.meta.env.DEV) {
  Object.assign(window, {
    balap: {
      panggung,
      estafet: () => estafet,
      pelari: () => pelari,
      sepeda: () => sepeda,
      rintangan: () => rintangan,
      kerupuk: () => kerupuk,
      waktu: () => waktuLomba(nyata()),
      aba: () => aba,
      tim: () => tim,
      mutu: () => tingkatMutu,
      setelan,
    },
  });
}
