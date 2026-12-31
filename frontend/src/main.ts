import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/big-shoulders-stencil/wght.css";
import "./layar/gaya.css";
import { buatJam } from "./aturan/jam.ts";
import { GAYA, LAMA_JATUH_LAWAN, letakLawan, rencanakan } from "./aturan/lawan.ts";
import { PANJANG, peringkat, susunHasil, type Peserta } from "./aturan/lomba.ts";
import { ketuk, letak, maju, pelariBaru, type Kejadian } from "./aturan/lompatan.ts";
import { buatPenjagaMutu } from "./aturan/mutu.ts";
import { SETELAN_AWAL, type Setelan } from "./aturan/setelan.ts";
import { buatFinis } from "./dunia/finis.ts";
import { buatKapur } from "./dunia/kapur.ts";
import { buatLapangan } from "./dunia/lapangan.ts";
import { buatPanggung } from "./dunia/panggung.ts";
import { buatPelari, type Rupa } from "./dunia/pelari.ts";
import { pasangSikap } from "./dunia/sikap.ts";
import { JALUR_PEMAIN, jalurX, WARNA } from "./dunia/warna.ts";
import { buatPapan } from "./layar/papan.ts";
import { bulatkanWaktu, kirimSelesai, kirimSiap } from "./penghubung.ts";
import { buatSuara } from "./suara.ts";

const HITUNG_MUNDUR = 3;

// Huruf harus siap sebelum dicap ke karung, spanduk, dan papan nama.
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
const panggung = buatPanggung(kanvas, gerakDikurangi);
const lapangan = buatLapangan(panggung.adegan);
const aturTali = buatFinis(panggung.adegan, PANJANG);
const kapur = buatKapur(panggung.adegan);

const x = jalurX(JALUR_PEMAIN);
const RUPA_PEMAIN: Rupa = { nama: "Kamu", nomor: 1, cap: ["BERAS", "PULEN"], baju: WARNA.kapur, ikat: [WARNA.merah, WARNA.kapur] };
// Urutannya mengikuti GAYA: Ujang, Sari, Pak Karto.
const RUPA_LAWAN: (Rupa & { jalur: number })[] = [
  { jalur: 1, nama: "Ujang", nomor: 2, cap: ["GULA", "PASIR"], baju: WARNA.tinta, ikat: [WARNA.goni, WARNA.goni] },
  { jalur: 3, nama: "Sari", nomor: 3, cap: ["TEPUNG", "TERIGU"], baju: WARNA.merah, ikat: [WARNA.kapur, WARNA.kapur] },
  { jalur: 4, nama: "Pak Karto", nomor: 4, cap: ["KOPI", "BUBUK"], baju: WARNA.rumput, ikat: [WARNA.tinta, WARNA.tinta], caping: true },
];
const pemain = buatPelari(RUPA_PEMAIN);
const lawan3D = RUPA_LAWAN.map((r) => ({ model: buatPelari(r), x: jalurX(r.jalur) }));
panggung.adegan.add(pemain.benda, ...lawan3D.map((l) => l.model.benda));

const setelan: Setelan = { ...SETELAN_AWAL };
const nyata = () => performance.now() / 1000;
const suara = buatSuara();
let jam = buatJam(); // waktu permainan, berhenti saat dijeda

let pelari = pelariBaru(PANJANG);
let lawan: Peserta[] = [];
let aba = Infinity; // jam permainan saat aba-aba "Mulai!"
let lanjutPada: number | null = null; // jam nyata saat jeda berakhir, selama hitung mundurnya
let hasilTampil = false;
let mendaratPada = -Infinity;
let jatuhPada = -Infinity;
let taliPutus: number | null = null;
let batalGedebuk = () => {};
let abaTerakhir = "";
// Rekor disimpan Karyaria. Bila game dibuka sendiri, rekor tidak ditampilkan.
let tersambung = false;
let rekor: number | null = null;
let rekorBaru = false;

const papan = buatPapan(setelan, parameter.has("uji"), {
  mulai: mulaiLomba,
  jeda,
  lanjut,
  suara: (ya) => suara.nyala(ya),
  disentuh: () => suara.buka(),
});

const sedangBerlomba = () => aba !== Infinity && pelari.finis === null;

function jeda(): void {
  if (!sedangBerlomba()) return;
  lanjutPada = null;
  jam.jeda(nyata());
  batalGedebuk();
  papan.jeda(true);
}

function lanjut(): void {
  if (!jam.dijeda() || lanjutPada !== null) return;
  // Hitung mundur dulu, supaya pemain sempat melihat kapan karungnya mendarat.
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
  lawan = GAYA.map((gaya, i) => ({ nama: gaya.nama, rencana: rencanakan(gaya, benih + i * 7919, PANJANG) }));
  pelari = pelariBaru(PANJANG);
  jam = buatJam();
  lanjutPada = null;
  batalGedebuk();
  aba = jam.main(nyata()) + HITUNG_MUNDUR;
  hasilTampil = false;
  mendaratPada = jatuhPada = -Infinity;
  taliPutus = null;
  abaTerakhir = "";
  panggung.lompatKe(0);
  papan.siapLomba();
}

function tanggapi(kejadian: Kejadian[]): void {
  for (const k of kejadian) {
    if (k.jenis === "lompat") {
      // Bunyi mendarat dijadwalkan sejak lepas landas, supaya tidak terlambat terdengar.
      const g = pelari.gerak;
      if (g.jenis === "lompat") batalGedebuk = suara.gedebuk(false, g.mulai + g.lama - jam.main(nyata()));
    } else if (k.jenis === "finis") {
      suara.sorak();
      papan.finis();
      const skor = bulatkanWaktu(k.waktu - aba);
      kirimSelesai(skor);
      rekorBaru = rekor === null || skor < rekor;
      if (rekorBaru) rekor = skor;
    } else if (k.jenis === "mendarat") {
      mendaratPada = k.waktu;
      kapur.debu(x, pelari.gerak.jenis === "lompat" ? pelari.gerak.dari : pelari.posisi, k.waktu, 1);
    } else if (k.jenis === "nilai") {
      papan.kata(k.nilai);
      if (k.nilai === "pas") suara.ketok(820 + pelari.irama * 70);
      if (k.nilai === "kecepetan") {
        batalGedebuk();
        suara.gedebuk(true);
        jatuhPada = k.waktu;
        kapur.debu(x, pelari.posisi + 0.5, k.waktu + 0.2, 1.6);
      } else if (k.selisih !== null && k.nilai !== "telat") {
        papan.catatSelisih(k.selisih);
      }
    }
  }
}

// Jam ketukan diambil saat jari menyentuh, bukan saat kejadiannya sempat diolah.
function ketukan(cap: number): void {
  if (jam.dijeda()) return;
  suara.buka();
  const waktu = jam.main(cap / 1000 - papan.geser());
  if (waktu < aba) return; // sebelum aba-aba: diabaikan, tanpa hukuman
  tanggapi(ketuk(pelari, waktu, setelan));
}

arena.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || (e.target as Element).closest("button, .panel")) return;
  e.preventDefault();
  ketukan(e.timeStamp);
});
// Lomba berhenti sendiri saat tab disembunyikan.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) jeda();
});
document.addEventListener("keydown", (e) => {
  if (e.code === "KeyP" || e.code === "Escape") {
    if (!e.repeat) (jam.dijeda() && lanjutPada === null ? lanjut : jeda)();
    return;
  }
  if (e.code !== "Space" && e.code !== "Enter") return;
  if (e.target instanceof Element && e.target.closest("button")) return; // biarkan tombolnya yang bekerja
  e.preventDefault();
  if (e.repeat) return;
  // Di dalam Karyaria, tombol Mulai belum tentu terfokus; Enter di menu harus tetap bisa memulai.
  if (aba === Infinity || papan.bisaMainLagi()) {
    suara.buka();
    mulaiLomba();
  } else ketukan(e.timeStamp);
});

const jagaMutu = buatPenjagaMutu();
let tingkatMutu = 0;
let sebelum = jam.main(nyata());
let hitungGambar = 0;
let hitungSejak = nyata();

function bingkai(): void {
  const kini = nyata();
  if (lanjutPada !== null && kini >= lanjutPada) selesaiJeda();
  const t = jam.main(kini);
  const selang = Math.min(Math.max(t - sebelum, 0), 0.1);
  sebelum = t;
  const waktuLomba = t - aba; // negatif selama hitung mundur; -Infinity sebelum Mulai ditekan
  tanggapi(maju(pelari, t, setelan));

  // Pemain.
  const g = pelari.gerak;
  const { jarak, pecahan } = letak(pelari, t);
  const angkat = pasangSikap(
    pemain,
    {
      pecahan,
      jatuh: g.jenis === "jatuh" ? { umur: t - g.sejak, lama: setelan.lamaJatuh, dariPecahan: g.pecahan } : null,
      sejakMendarat: t - jatuhPada > setelan.lamaJatuh ? t - mendaratPada : Infinity,
    },
    t,
  );
  pemain.benda.position.set(x, 0, -jarak);

  // Lawan.
  const letakSemua = lawan.map((l) => letakLawan(l.rencana, waktuLomba));
  lawan3D.forEach(({ model, x: xLawan }, i) => {
    const l = letakSemua[i];
    const segmen = lawan[i]?.rencana.segmen;
    let sejakMendarat = Infinity;
    if (l && segmen && l.umurJatuh === null) {
      if (l.pecahan !== null && segmen[0] && waktuLomba > segmen[0].mulai + segmen[0].lama) sejakMendarat = l.pecahan * l.lama;
    }
    pasangSikap(
      model,
      {
        pecahan: l?.pecahan ?? null,
        jatuh: l?.umurJatuh != null ? { umur: l.umurJatuh, lama: LAMA_JATUH_LAWAN, dariPecahan: 0 } : null,
        sejakMendarat,
      },
      t + i,
    );
    model.benda.position.set(xLawan, 0, -(l?.jarak ?? 0));
    model.tampilNama((l?.jarak ?? 0) > jarak - 0.8);
  });

  // Lingkaran kapur dan debu.
  const sejakMendarat = t - mendaratPada;
  if (g.jenis === "lompat" && pelari.finis === null) kapur.lingkaran(x, g.dari + g.jarak, 1 - pecahan!);
  else kapur.lingkaran(x, pelari.posisi, sejakMendarat < 0.1 && g.jenis === "darat" && pelari.finis === null ? 0 : null);
  kapur.gerakDebu(t);

  // Tali putus oleh siapa pun yang sampai lebih dulu.
  if (taliPutus === null && (pelari.finis !== null || lawan.some((l) => l.rencana.finis <= waktuLomba))) taliPutus = t;
  const diam = gerakDikurangi();
  lapangan.geser(jarak, t, taliPutus !== null, diam);
  aturTali(taliPutus === null ? null : t - taliPutus, diam);
  // Kamera berhenti sebelum spanduk, sehingga pemain terlihat melewati garis.
  const usai = pelari.finis !== null;
  panggung.ikuti(Math.min(jarak, PANJANG - 2.5), angkat, selang, usai ? 0 : pelari.irama, t - jatuhPada, usai);
  panggung.gambar();
  papan.angin(!diam && !jam.dijeda() && pecahan !== null && pelari.finis === null ? Math.max(pelari.irama - 1, 0) / 3 : 0);

  // Papan.
  const waktuPemain = pelari.finis === null ? null : pelari.finis - aba;
  papan.waktu(waktuPemain ?? Math.max(waktuLomba, 0));
  if (!hasilTampil) {
    papan.urutan(lawan.length ? peringkat(jarak, waktuPemain ?? waktuLomba, lawan) : 1);
  }
  papan.kemajuan([jarak, ...[0, 1, 2].map((i) => letakSemua[i]?.jarak ?? 0)]);
  papan.irama(pelari.irama);
  const teksAba = jam.dijeda()
    ? lanjutPada === null
      ? ""
      : String(Math.ceil(lanjutPada - kini))
    : waktuLomba < -HITUNG_MUNDUR || waktuLomba > 0.7
      ? ""
      : waktuLomba < 0
        ? String(Math.ceil(-waktuLomba))
        : "Mulai!";
  papan.aba(teksAba);
  if (teksAba !== abaTerakhir) {
    abaTerakhir = teksAba;
    if (teksAba === "Mulai!") {
      suara.ketok(780, 0.8);
      suara.ketok(1040, 0.8, 0.09);
    } else if (teksAba) suara.ketok(520, 0.6);
  }
  papan.petunjuk(waktuLomba > 0.7 && g.jenis === "diam" && pelari.posisi === 0);
  if (waktuPemain !== null && !hasilTampil && t - pelari.finis! > 0.8) {
    hasilTampil = true;
    papan.hasil(susunHasil(bulatkanWaktu(waktuPemain), lawan), tersambung && rekor !== null ? { waktu: rekor, baru: rekorBaru } : null);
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
  Object.assign(window, { balap: { panggung, pelari: () => pelari, aba: () => aba, waktu: () => jam.main(nyata()), mutu: () => tingkatMutu, setelan } });
}
