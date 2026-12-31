// Empat regu. Tiap regu tiga orang berbaju sewarna dan bernomor sama.
import type { Rupa } from "./pelari.ts";
import { WARNA } from "./warna.ts";

export interface RupaRegu extends Rupa {
  jalur: number;
  celana: string;
}

// Indeks 0 regu pemain; sisanya mengikuti urutan GAYA: Ujang, Sari, Pak Karto.
export const REGU: readonly RupaRegu[] = [
  { jalur: 2, nama: "Kamu", nomor: 1, cap: ["BERAS", "PULEN"], baju: WARNA.kapur, ikat: [WARNA.merah, WARNA.kapur], celana: WARNA.tinta },
  { jalur: 1, nama: "Ujang", nomor: 2, cap: ["GULA", "PASIR"], baju: WARNA.tinta, ikat: [WARNA.goni, WARNA.goni], celana: "#3B3F4A" },
  { jalur: 3, nama: "Sari", nomor: 3, cap: ["TEPUNG", "TERIGU"], baju: WARNA.merah, ikat: [WARNA.kapur, WARNA.kapur], celana: WARNA.tinta, kuncir: true },
  { jalur: 4, nama: "Pak Karto", nomor: 4, cap: ["KOPI", "BUBUK"], baju: WARNA.rumput, ikat: [WARNA.tinta, WARNA.tinta], celana: "#5A4630", caping: true, rambut: "#B9B7B0" },
];
