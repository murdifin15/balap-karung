// Enam warna StyleGuide, dan turunannya untuk kulit, kayu, dan tanah.
export const WARNA = {
  langit: "#9ED4EE",
  rumput: "#4C9A45",
  goni: "#CFA96B",
  merah: "#D92D2A",
  kapur: "#FBFBF6",
  tinta: "#1C3566",
} as const;

export const TURUNAN = {
  tanah: "#B8905A",
  kulit: "#B57F52",
  goniGelap: "#8F7044",
  rumputGelap: "#3F8239",
} as const;

export const LEBAR_JALUR = 1.5; // cukup untuk tiga posisi sepeda
export const jalurX = (nomor: number): number => (nomor - 2.5) * LEBAR_JALUR; // jalur 1 sampai 4
export const JALUR_PEMAIN = 2;
