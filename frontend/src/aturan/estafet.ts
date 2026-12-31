// Urutan estafet dan tiga regu lawan. Seluruh waktu lawan ditentukan sebelum lomba mulai,
// jadi kecepatan mereka tidak pernah mengikuti pemain.
import { acakDari } from "./acak.ts";
import { GAYA, letakLawan, rencanakan, type Rencana } from "./lawan.ts";
import { SEPEDA } from "./sepeda.ts";

export const BAGIAN = ["karung", "sepeda", "kerupuk"] as const;
export type Bagian = (typeof BAGIAN)[number];
export const PANJANG_KARUNG = 25;
export const OPER = 1.5; // detik, sama untuk semua regu

export interface Estafet {
  ke: number; // bagian yang sedang berjalan, 0 sampai 2
  mulaiBagian: number; // detik sejak aba-aba
  waktu: number[]; // lama tiap bagian yang sudah selesai
  finis: number | null;
}

export const estafetBaru = (): Estafet => ({ ke: 0, mulaiBagian: 0, waktu: [], finis: null });

export function selesaiBagian(e: Estafet, saat: number): void {
  if (e.finis !== null) return;
  e.waktu.push(saat - e.mulaiBagian);
  if (e.ke === BAGIAN.length - 1) e.finis = saat;
  else {
    e.ke++;
    e.mulaiBagian = saat + OPER;
  }
}

/** Kecepatan rata-rata sepeda, peluang tiap jatuh, dan lama makan kerupuk. */
const WATAK = [
  { kecepatan: 5.4, peluangJatuh: 0.08, kerupuk: 7, goyang: 0.5 }, // Ujang: stabil
  { kecepatan: 6.2, peluangJatuh: 0.35, kerupuk: 7.2, goyang: 1 }, // Sari: jago sepeda, sesekali jatuh
  { kecepatan: 5, peluangJatuh: 0.1, kerupuk: 4.6, goyang: 0.4 }, // Pak Karto: cepat makan
] as const;

export interface Regu {
  nama: string;
  karung: Rencana;
  sepeda: { mulai: number; finis: number; kecepatan: number; jatuh: number[] }; // jatuh: letak dalam meter
  kerupuk: { mulai: number; finis: number };
}

export function susunRegu(benih: number): Regu[] {
  return GAYA.map((gaya, i) => {
    const watak = WATAK[i]!;
    const acak = acakDari(benih + i * 7919);
    const goyang = (besar: number) => (acak() * 2 - 1) * besar;
    const karung = rencanakan(gaya, benih + i * 104729, PANJANG_KARUNG);
    const kecepatan = watak.kecepatan + goyang(0.25);
    const jatuh = [25, 55].filter(() => acak() < watak.peluangJatuh).map((j) => j + goyang(8));
    const mulaiSepeda = karung.finis + OPER;
    const finisSepeda = mulaiSepeda + SEPEDA.panjang / kecepatan + 0.5 + jatuh.length * RUGI_JATUH;
    const mulaiKerupuk = finisSepeda + OPER;
    return {
      nama: gaya.nama,
      karung,
      sepeda: { mulai: mulaiSepeda, finis: finisSepeda, kecepatan, jatuh },
      kerupuk: { mulai: mulaiKerupuk, finis: mulaiKerupuk + watak.kerupuk + goyang(watak.goyang) },
    };
  });
}

/** Lama sepeda lawan berhenti tiap jatuh: terguling, lalu mulai pelan. */
const RUGI_JATUH = SEPEDA.lamaJatuh + 0.6;

/**
 * Letak sepeda lawan pada `waktu`: ia menambah laju selama satu detik pertama, lalu tetap,
 * dan berhenti di tiap titik jatuhnya. `umurJatuh` null bila sedang tidak terguling.
 */
export function letakSepedaRegu(r: Regu, waktu: number): { jarak: number; laju: number; umurJatuh: number | null } {
  const { mulai, kecepatan: v, jatuh } = r.sepeda;
  // Lama menempuh j meter tanpa jatuh: s = v t² / 2 pada detik pertama, lalu v (t - 0,5).
  const lama = (j: number) => (j < v / 2 ? Math.sqrt((2 * j) / v) : j / v + 0.5);
  let t = Math.max(waktu - mulai, 0);
  for (const titik of jatuh) {
    const sampai = lama(titik);
    if (t <= sampai) break;
    if (t < sampai + RUGI_JATUH) {
      const umur = t - sampai;
      return { jarak: titik, laju: 0, umurJatuh: umur < SEPEDA.lamaJatuh ? umur : null };
    }
    t -= RUGI_JATUH;
  }
  const jarak = t < 1 ? (v * t * t) / 2 : v * (t - 0.5);
  if (jarak >= SEPEDA.panjang) return { jarak: SEPEDA.panjang, laju: 0, umurJatuh: null };
  return { jarak, laju: v * Math.min(t, 1), umurJatuh: null };
}

/** Kemajuan sebuah regu: 0 sampai 3, satu angka penuh untuk tiap bagian. */
export function kemajuanRegu(r: Regu, waktu: number): number {
  if (waktu < r.sepeda.mulai) return Math.min(letakLawan(r.karung, waktu).jarak / PANJANG_KARUNG, 1);
  if (waktu < r.kerupuk.mulai) return 1 + letakSepedaRegu(r, waktu).jarak / SEPEDA.panjang;
  return 2 + Math.min((waktu - r.kerupuk.mulai) / (r.kerupuk.finis - r.kerupuk.mulai), 1);
}

export function peringkatEstafet(kemajuanPemain: number, waktu: number, lawan: readonly Regu[]): number {
  return 1 + lawan.filter((r) => r.kerupuk.finis <= waktu || kemajuanRegu(r, waktu) > kemajuanPemain).length;
}
