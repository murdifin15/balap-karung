// Hasil akhir estafet, dan cara menulis waktu.
import { kemajuanRegu, type Estafet, type Regu } from "./estafet.ts";

export interface Baris {
  nama: string;
  pemain: boolean;
  waktu: number | null; // null: belum finis saat pemain finis
  kemajuan: number; // 0 sampai 3
}

/** Urutan juara pada saat regu pemain finis. */
export function susunHasil(estafet: Estafet, lawan: readonly Regu[]): Baris[] {
  const finis = estafet.finis ?? Infinity;
  const baris: Baris[] = lawan.map((r) => {
    const sampai = r.kerupuk.finis <= finis;
    return { nama: r.nama, pemain: false, waktu: sampai ? r.kerupuk.finis : null, kemajuan: sampai ? 3 : kemajuanRegu(r, finis) };
  });
  baris.push({ nama: "Kamu", pemain: true, waktu: estafet.finis, kemajuan: 3 });
  return baris.sort((a, b) =>
    a.waktu !== null && b.waktu !== null ? a.waktu - b.waktu : a.waktu !== null ? -1 : b.waktu !== null ? 1 : b.kemajuan - a.kemajuan,
  );
}

/** 2745 perseratus detik ditulis "27,45". */
export const tulisWaktu = (detik: number): string => detik.toFixed(2).replace(".", ",");
