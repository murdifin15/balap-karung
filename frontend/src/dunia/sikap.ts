// Menerjemahkan keadaan lompatan menjadi sikap badan model 3D.
import type { Pelari3D } from "./pelari.ts";

const TINGGI_LOMPAT = 0.38;

export interface Keadaan {
  pecahan: number | null; // lompatan yang sedang berjalan, 0 sampai 1
  jatuh: { umur: number; lama: number; dariPecahan: number } | null;
  sejakMendarat: number; // Infinity bila belum pernah
}

/** Memasang sikap badan, dan mengembalikan tinggi karung dari tanah. */
export function pasangSikap(model: Pelari3D, k: Keadaan, waktu: number): number {
  const lengkung = (p: number) => 4 * TINGGI_LOMPAT * p * (1 - p);
  let angkat = k.pecahan === null ? 0 : lengkung(k.pecahan);
  let rebah = 0;
  if (k.jatuh) {
    const { umur, lama, dariPecahan } = k.jatuh;
    const turun = Math.min(umur / 0.25, 1);
    angkat = lengkung(dariPecahan) * (1 - turun);
    rebah = turun * Math.min(Math.max((lama - umur) / 0.35, 0), 1);
  }
  // Karung gepeng sebentar sesudah menyentuh tanah.
  const gepeng = !k.jatuh && k.sejakMendarat < 0.14 ? Math.sin((k.sejakMendarat / 0.14) * Math.PI) : 0;
  // Jongkok: sekejap sesudah mendarat, dan saat baru menolak dari tanah.
  const hentak = (sejak: number) => (!k.jatuh && sejak > 0 && sejak < 0.24 ? Math.sin(Math.PI * (sejak / 0.24) ** 0.7) : 0);
  const tolak = !k.jatuh && k.pecahan !== null ? Math.max(1 - k.pecahan / 0.22, 0) : 0;
  const jongkok = Math.max(hentak(k.sejakMendarat), tolak);
  model.atur({ angkat, gepeng, jongkok, angguk: hentak(k.sejakMendarat - 0.06), rebah, waktu });
  return angkat;
}
