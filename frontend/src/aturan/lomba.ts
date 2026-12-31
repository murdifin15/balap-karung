// Panjang lintasan, peringkat, dan hasil akhir.
import { letakLawan, type Rencana } from "./lawan.ts";

export const PANJANG = 45;

export interface Peserta {
  nama: string;
  rencana: Rencana;
}

export interface Baris {
  nama: string;
  pemain: boolean;
  waktu: number | null; // null: belum finis saat pemain finis
  jarak: number;
}

/** Peringkat pemain pada `waktu` detik sejak aba-aba. */
export function peringkat(jarakPemain: number, waktu: number, lawan: readonly Peserta[]): number {
  return 1 + lawan.filter((l) => l.rencana.finis <= waktu || letakLawan(l.rencana, waktu).jarak > jarakPemain).length;
}

/** Urutan juara pada saat pemain menyentuh garis finis. */
export function susunHasil(waktuPemain: number, lawan: readonly Peserta[]): Baris[] {
  const baris: Baris[] = lawan.map((l) => {
    const sampai = l.rencana.finis <= waktuPemain;
    return {
      nama: l.nama,
      pemain: false,
      waktu: sampai ? l.rencana.finis : null,
      jarak: sampai ? PANJANG : letakLawan(l.rencana, waktuPemain).jarak,
    };
  });
  baris.push({ nama: "Kamu", pemain: true, waktu: waktuPemain, jarak: PANJANG });
  return baris.sort((a, b) =>
    a.waktu !== null && b.waktu !== null ? a.waktu - b.waktu : a.waktu !== null ? -1 : b.waktu !== null ? 1 : b.jarak - a.jarak,
  );
}

/** 2745 perseratus detik ditulis "27,45". */
export const tulisWaktu = (detik: number): string => detik.toFixed(2).replace(".", ",");
