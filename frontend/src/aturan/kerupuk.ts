// Makan kerupuk: kerupuk berayun dan lewat di depan mulut; ketuk tepat saat ia lewat.
export const KERUPUK = {
  bagian: 10, // banyaknya bagian sampai habis
  selang: 0.8, // detik antara dua kali lewat
  selangCepat: 0.7,
  lewatPelan: 4, // sesudah sekian kali lewat, ayunannya jadi cepat
  pas: 0.08,
  lumayan: 0.18,
  kunci: 0.6, // tidak bisa menggigit sesudah meleset
} as const;

export type Nilai = "pas" | "lumayan" | "meleset";

export interface Kerupuk {
  bagian: number;
  digigit: number; // urutan lewat terakhir yang sudah digigit
  kunciSampai: number;
  finis: number | null;
}

export const kerupukBaru = (): Kerupuk => ({ bagian: 0, digigit: 0, kunciSampai: 0, finis: null });

/** Jadwalnya tetap, sehingga tidak tergantung cara pemain mengetuk. Lewat ke-0 hanya awal ayunan. */
export const saatLewat = (urutan: number): number =>
  urutan <= KERUPUK.lewatPelan
    ? urutan * KERUPUK.selang
    : KERUPUK.lewatPelan * KERUPUK.selang + (urutan - KERUPUK.lewatPelan) * KERUPUK.selangCepat;

/** Urutan lewat terakhir pada `waktu`. */
function terakhir(waktu: number): number {
  const pelan = KERUPUK.lewatPelan * KERUPUK.selang;
  return waktu < pelan
    ? Math.floor(waktu / KERUPUK.selang)
    : KERUPUK.lewatPelan + Math.floor((waktu - pelan) / KERUPUK.selangCepat);
}

/** Letak kerupuk: -1 (ujung kiri) sampai 1 (ujung kanan); 0 tepat di mulut. */
export function ayunan(waktu: number): number {
  const n = terakhir(waktu);
  const pecahan = (waktu - saatLewat(n)) / (saatLewat(n + 1) - saatLewat(n));
  return Math.sin(Math.PI * pecahan) * (n % 2 ? -1 : 1);
}

/** Satu ketukan. `null` berarti diabaikan. */
export function gigit(k: Kerupuk, waktu: number): Nilai | null {
  if (k.finis !== null || waktu < k.kunciSampai) return null;
  const n = terakhir(waktu);
  const urutan = waktu - saatLewat(n) < saatLewat(n + 1) - waktu ? n : n + 1;
  // Lewat yang sama tidak bisa digigit dua kali. Urutan 0 hanyalah awal ayunan.
  if (urutan <= k.digigit) return null;
  const jauh = Math.abs(waktu - saatLewat(urutan));
  if (jauh > KERUPUK.lumayan) {
    k.kunciSampai = waktu + KERUPUK.kunci;
    return "meleset";
  }
  k.digigit = urutan;
  const nilai = jauh <= KERUPUK.pas ? "pas" : "lumayan";
  k.bagian = Math.min(KERUPUK.bagian, k.bagian + (nilai === "pas" ? 2 : 1));
  if (k.bagian === KERUPUK.bagian) k.finis = waktu;
  return nilai;
}
