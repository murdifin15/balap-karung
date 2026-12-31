// Bila gambar terus tersendat, grafis dikurangi satu tingkat. Tidak pernah dinaikkan lagi,
// supaya tampilan tidak berubah-ubah di tengah lomba.
export const MUTU_PALING_HEMAT = 2;

/** Mengembalikan fungsi yang menerima gambar per detik (diukur tiap setengah detik). */
export function buatPenjagaMutu(ambang = 40, sabar = 4): (gambarPerDetik: number) => number {
  let tingkat = 0;
  let buruk = 0;
  return (gambarPerDetik) => {
    buruk = gambarPerDetik < ambang ? buruk + 1 : 0;
    if (buruk >= sabar && tingkat < MUTU_PALING_HEMAT) {
      tingkat++;
      buruk = 0;
    }
    return tingkat;
  };
}
