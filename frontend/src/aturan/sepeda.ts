// Balap sepeda: tahan untuk mengayuh, geser untuk menghindari lubang dan genangan.
// Dihitung dengan langkah waktu tetap, supaya hasilnya sama di HP lambat maupun cepat.
import { acakDari } from "./acak.ts";

export const SEPEDA = {
  panjang: 80, // meter
  kecepatan: 7, // meter per detik, paling cepat
  percepatan: 4,
  perlambatan: 3, // saat tidak mengayuh
  lamaJatuh: 1.2,
  lamaGenangan: 1,
  lamaPindah: 0.12, // detik untuk bergeser satu posisi
  langkah: 1 / 120,
} as const;

export type Posisi = -1 | 0 | 1;

export interface Rintangan {
  jarak: number;
  posisi: Posisi;
  jenis: "lubang" | "genangan";
}

/** Deret rintangan tiap 6 sampai 9 meter. Tiap deret menyisakan paling sedikit satu posisi. */
export function susunRintangan(benih: number): Rintangan[] {
  const acak = acakDari(benih);
  const hasil: Rintangan[] = [];
  for (let jarak = 14; jarak < SEPEDA.panjang - 4; jarak += 6 + acak() * 3) {
    const kosong = Math.floor(acak() * 3) - 1;
    const sisa = ([-1, 0, 1] as const).filter((p) => p !== kosong);
    // Satu atau dua rintangan; makin jauh makin sering dua.
    const dua = acak() < 0.25 + (jarak / SEPEDA.panjang) * 0.35;
    for (const posisi of dua ? sisa : [sisa[Math.floor(acak() * 2)]!]) {
      hasil.push({ jarak, posisi, jenis: acak() < 0.55 ? "lubang" : "genangan" });
    }
  }
  return hasil;
}

export interface Sepeda {
  waktu: number; // detik sejak bagian ini mulai
  jarak: number;
  kecepatan: number;
  x: number; // letak sebenarnya, -1 sampai 1
  tuju: Posisi;
  jatuhSampai: number;
  lambatSampai: number;
  kena: { jenis: Rintangan["jenis"]; waktu: number }[];
  finis: number | null;
}

export const sepedaBaru = (): Sepeda => ({
  waktu: 0,
  jarak: 0,
  kecepatan: 0,
  x: 0,
  tuju: 0,
  jatuhSampai: 0,
  lambatSampai: 0,
  kena: [],
  finis: null,
});

export function pindah(s: Sepeda, arah: -1 | 1): void {
  if (s.finis !== null || s.waktu < s.jatuhSampai) return;
  s.tuju = Math.max(-1, Math.min(1, s.tuju + arah)) as Posisi;
}

/** Memajukan simulasi sampai `sampai` detik. `kayuh`: apakah layar sedang ditahan. */
export function majukan(s: Sepeda, sampai: number, kayuh: boolean, rintangan: readonly Rintangan[]): void {
  const dt = SEPEDA.langkah;
  while (s.finis === null && s.waktu + dt <= sampai + 1e-9) {
    s.waktu += dt;
    if (s.waktu < s.jatuhSampai) continue;
    const geser = dt / SEPEDA.lamaPindah;
    s.x += Math.max(-geser, Math.min(geser, s.tuju - s.x));

    const batas = s.waktu < s.lambatSampai ? SEPEDA.kecepatan / 2 : SEPEDA.kecepatan;
    const baru = s.kecepatan + (kayuh ? SEPEDA.percepatan : -SEPEDA.perlambatan) * dt;
    s.kecepatan = Math.max(0, Math.min(batas, baru));
    const sebelum = s.jarak;
    s.jarak += s.kecepatan * dt;

    for (const r of rintangan) {
      if (r.jarak <= sebelum || r.jarak > s.jarak || Math.abs(s.x - r.posisi) >= 0.5) continue;
      s.kena.push({ jenis: r.jenis, waktu: s.waktu });
      if (r.jenis === "lubang") {
        s.kecepatan = 0;
        s.jatuhSampai = s.waktu + SEPEDA.lamaJatuh;
      } else {
        s.kecepatan /= 2;
        s.lambatSampai = s.waktu + SEPEDA.lamaGenangan;
      }
    }
    if (s.jarak >= SEPEDA.panjang) {
      s.finis = s.waktu - (s.jarak - SEPEDA.panjang) / Math.max(s.kecepatan, 0.01);
      s.jarak = SEPEDA.panjang;
    }
  }
}
