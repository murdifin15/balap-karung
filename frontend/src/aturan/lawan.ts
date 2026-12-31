// Tiga peserta komputer. Seluruh lompatannya direncanakan sebelum lomba mulai,
// jadi kecepatan mereka tidak pernah mengikuti pemain.
import { acakDari } from "./acak.ts";

export interface Gaya {
  nama: string;
  /** Jarak tiap lompatan menurut bagian lintasan yang sudah ditempuh (0 sampai 1). */
  jarak(bagian: number): number;
  lama(bagian: number): number;
  peluangJatuh: number;
}

export const GAYA: readonly Gaya[] = [
  // Stabil, jarang jatuh.
  { nama: "Ujang", jarak: () => 1.1, lama: () => 0.575, peluangJatuh: 0.004 },
  // Cepat, tetapi sesekali jatuh.
  { nama: "Sari", jarak: () => 1.3, lama: () => 0.555, peluangJatuh: 0.06 },
  // Lambat di awal, kencang di akhir.
  {
    nama: "Pak Karto",
    jarak: (b) => (b < 0.45 ? 0.9 : 0.9 + Math.min((b - 0.45) / 0.15, 1) * 0.7),
    lama: (b) => (b < 0.45 ? 0.6 : 0.53),
    peluangJatuh: 0.008,
  },
];

export interface Segmen {
  mulai: number; // detik sejak aba-aba
  lama: number;
  dari: number;
  jarak: number;
  jatuh: boolean;
}

export interface Rencana {
  segmen: Segmen[];
  finis: number; // detik sejak aba-aba
}

export const LAMA_JATUH_LAWAN = 1.2;

export function rencanakan(gaya: Gaya, benih: number, panjang: number): Rencana {
  const acak = acakDari(benih);
  const goyang = (besar: number) => (acak() * 2 - 1) * besar;
  const segmen: Segmen[] = [];
  let waktu = 0.25 + acak() * 0.25; // waktu bereaksi sesudah aba-aba
  let posisi = 0;
  let finis = 0;
  let baruBangun = true; // lompatan pertama, dan sesudah bangun, tidak bisa jatuh
  while (posisi < panjang) {
    if (!baruBangun && acak() < gaya.peluangJatuh) {
      segmen.push({ mulai: waktu, lama: LAMA_JATUH_LAWAN, dari: posisi, jarak: 0, jatuh: true });
      waktu += LAMA_JATUH_LAWAN;
      baruBangun = true;
      continue;
    }
    const bagian = posisi / panjang;
    const lama = gaya.lama(bagian) + goyang(0.012);
    const jarak = gaya.jarak(bagian) + goyang(0.06);
    segmen.push({ mulai: waktu, lama, dari: posisi, jarak, jatuh: false });
    if (posisi + jarak >= panjang) finis = waktu + (lama * (panjang - posisi)) / jarak;
    waktu += lama;
    posisi += jarak;
    baruBangun = false;
  }
  return { segmen, finis };
}

export interface LetakLawan {
  jarak: number;
  pecahan: number | null; // seberapa jauh lompatan yang sedang berjalan
  lama: number;
  umurJatuh: number | null;
}

export function letakLawan(r: Rencana, waktu: number): LetakLawan {
  let kini: Segmen | undefined;
  for (const s of r.segmen) {
    if (s.mulai > waktu) break;
    kini = s;
  }
  if (!kini) return { jarak: 0, pecahan: null, lama: 0, umurJatuh: null };
  const umur = waktu - kini.mulai;
  if (umur >= kini.lama) return { jarak: kini.dari + kini.jarak, pecahan: null, lama: kini.lama, umurJatuh: null };
  if (kini.jatuh) return { jarak: kini.dari, pecahan: null, lama: kini.lama, umurJatuh: umur };
  const pecahan = umur / kini.lama;
  return { jarak: kini.dari + kini.jarak * pecahan, pecahan, lama: kini.lama, umurJatuh: null };
}
