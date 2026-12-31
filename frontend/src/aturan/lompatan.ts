// Aturan lompatan. Tidak mengenal gambar ataupun Three.js, supaya bisa diuji sendiri.
// Semua dihitung dari jam (detik), bukan dari jumlah gambar, jadi HP lambat dan
// laptop cepat menilai ketukan dengan cara yang sama.
import type { Setelan } from "./setelan.ts";

export type Nilai = "pas" | "lumayan" | "kecepetan" | "telat";
export type JenisLompatan = "pendek" | "biasa" | "jauh";

export type Gerak =
  | { jenis: "diam" }
  | {
      jenis: "lompat";
      mulai: number;
      lama: number;
      dari: number;
      jarak: number;
      antre: JenisLompatan | null; // sudah diketuk, lompat lagi begitu mendarat
    }
  | { jenis: "darat"; sejak: number; telat: boolean; iramaSimpan: number }
  | { jenis: "jatuh"; sejak: number; pecahan: number };

export interface Pelari {
  gerak: Gerak;
  posisi: number; // meter dari garis start, saat terakhir menyentuh tanah
  irama: number;
  ketukanTerakhir: number;
  garis: number; // jarak garis finis
  finis: number | null; // jam saat garis itu terlewati
}

export type Kejadian =
  | { jenis: "lompat"; waktu: number }
  | { jenis: "mendarat"; waktu: number }
  | { jenis: "nilai"; nilai: Nilai; waktu: number; selisih: number | null }
  | { jenis: "bangun"; waktu: number }
  | { jenis: "finis"; waktu: number };

const HALUS = 1e-9; // supaya "paling jauh 0,08" ikut menghitung tepat 0,08

export function pelariBaru(garis = Infinity): Pelari {
  return { gerak: { jenis: "diam" }, posisi: 0, irama: 0, ketukanTerakhir: -Infinity, garis, finis: null };
}

export function nilaiSelisih(selisih: number, s: Setelan): "pas" | "lumayan" | null {
  const jauh = Math.abs(selisih);
  if (jauh <= s.pas + HALUS) return "pas";
  if (jauh <= s.lumayan + HALUS) return "lumayan";
  return null;
}

function lompat(p: Pelari, waktu: number, jenis: JenisLompatan, s: Setelan, kejadian: Kejadian[]): void {
  const jarak =
    jenis === "pendek"
      ? s.jarakPendek
      : jenis === "biasa"
        ? s.jarakBiasa
        : s.jarakPas + s.tambahPerIrama * (p.irama - 1);
  p.gerak = {
    jenis: "lompat",
    mulai: waktu,
    lama: s.lamaLompat - s.percepatanPerIrama * p.irama,
    dari: p.posisi,
    jarak,
    antre: null,
  };
  kejadian.push({ jenis: "lompat", waktu });
}

/** Menjalankan semua yang terjadi dengan sendirinya sampai `waktu`. */
export function maju(p: Pelari, waktu: number, s: Setelan): Kejadian[] {
  const kejadian: Kejadian[] = [];
  for (;;) {
    const g = p.gerak;
    // Jam finis dihitung dari lompatannya sendiri, jadi tidak bergantung pada kapan gambar dibuat.
    if (g.jenis === "lompat" && p.finis === null && g.dari + g.jarak >= p.garis - HALUS) {
      const lewat = g.mulai + (g.lama * (p.garis - g.dari)) / g.jarak;
      if (waktu >= lewat) {
        p.finis = lewat;
        g.antre = null;
        kejadian.push({ jenis: "finis", waktu: lewat });
      }
    }
    if (g.jenis === "lompat" && waktu >= g.mulai + g.lama) {
      const mendarat = g.mulai + g.lama;
      p.posisi = g.dari + g.jarak;
      kejadian.push({ jenis: "mendarat", waktu: mendarat });
      if (g.antre) lompat(p, mendarat, g.antre, s, kejadian);
      else p.gerak = { jenis: "darat", sejak: mendarat, telat: false, iramaSimpan: p.irama };
      continue;
    }
    if (g.jenis === "darat" && p.finis === null && !g.telat && waktu > g.sejak + s.lumayan + HALUS) {
      g.telat = true;
      p.irama = 0;
      kejadian.push({ jenis: "nilai", nilai: "telat", waktu: g.sejak + s.lumayan, selisih: null });
    }
    if (g.jenis === "jatuh" && waktu >= g.sejak + s.lamaJatuh) {
      p.gerak = { jenis: "diam" };
      kejadian.push({ jenis: "bangun", waktu: g.sejak + s.lamaJatuh });
    }
    return kejadian;
  }
}

function jatuh(p: Pelari, waktu: number, pecahan: number, selisih: number, kejadian: Kejadian[]): void {
  p.irama = 0;
  p.gerak = { jenis: "jatuh", sejak: waktu, pecahan };
  kejadian.push({ jenis: "nilai", nilai: "kecepetan", waktu, selisih });
}

function naikkanIrama(p: Pelari, nilai: "pas" | "lumayan", s: Setelan): JenisLompatan {
  if (nilai === "lumayan") return "biasa";
  p.irama = Math.min(p.irama + 1, s.iramaPenuh);
  return "jauh";
}

/** Satu ketukan pemain pada jam `waktu`. */
export function ketuk(p: Pelari, waktu: number, s: Setelan): Kejadian[] {
  const kejadian = maju(p, waktu, s);
  const g = p.gerak;
  if (p.finis !== null || g.jenis === "jatuh") return kejadian;
  if (waktu - p.ketukanTerakhir < s.jedaKetukan) return kejadian;

  if (g.jenis === "diam") {
    p.ketukanTerakhir = waktu;
    lompat(p, waktu, "biasa", s, kejadian);
    return kejadian;
  }

  if (g.jenis === "lompat") {
    // Sudah ada ketukan untuk pendaratan ini, atau ketukan ini milik lompatan sebelumnya.
    if (g.antre || waktu < g.mulai) return kejadian;
    p.ketukanTerakhir = waktu;
    const selisih = waktu - (g.mulai + g.lama);
    const nilai = nilaiSelisih(selisih, s);
    if (nilai) {
      g.antre = naikkanIrama(p, nilai, s);
      kejadian.push({ jenis: "nilai", nilai, waktu, selisih });
    } else {
      const pecahan = (waktu - g.mulai) / g.lama;
      p.posisi = g.dari + g.jarak * pecahan;
      jatuh(p, waktu, pecahan, selisih, kejadian);
    }
    return kejadian;
  }

  // Sedang di tanah.
  p.ketukanTerakhir = waktu;
  const selisih = waktu - g.sejak;
  const nilai = nilaiSelisih(selisih, s);
  if (nilai) {
    // Gambar bisa sudah berjalan lebih dulu daripada ketukan yang baru sampai.
    // Yang menentukan jam ketukannya, jadi irama yang sempat hangus dikembalikan.
    if (g.telat) p.irama = g.iramaSimpan;
    const jenis = naikkanIrama(p, nilai, s);
    kejadian.push({ jenis: "nilai", nilai, waktu, selisih });
    lompat(p, Math.max(waktu, g.sejak), jenis, s, kejadian);
  } else if (selisih < 0) {
    jatuh(p, waktu, 1, selisih, kejadian);
  } else {
    if (!g.telat) kejadian.push({ jenis: "nilai", nilai: "telat", waktu, selisih });
    p.irama = 0;
    lompat(p, waktu, "pendek", s, kejadian);
  }
  return kejadian;
}

/** Letak pelari pada jam `waktu`: jarak tempuh, dan seberapa jauh lompatannya (0 sampai 1). */
export function letak(p: Pelari, waktu: number): { jarak: number; pecahan: number | null } {
  const g = p.gerak;
  if (g.jenis !== "lompat") return { jarak: p.posisi, pecahan: null };
  const pecahan = Math.min(Math.max((waktu - g.mulai) / g.lama, 0), 1);
  return { jarak: g.dari + g.jarak * pecahan, pecahan };
}
