// Hitungan untuk tekstur buatan kode: derau yang menyambung mulus saat diulang,
// dan peta normal (arah tonjolan) dari peta tinggi. Tanpa Three.js, supaya bisa dites.

/** Angka acak halus 0..1 berukuran ukuran x ukuran; `sel` banyaknya gumpalan tiap sisi. */
export function derau(ukuran: number, sel: number, acak: () => number): Float32Array {
  const titik = Float32Array.from({ length: sel * sel }, acak);
  const halus = (t: number) => t * t * (3 - 2 * t);
  const hasil = new Float32Array(ukuran * ukuran);
  for (let y = 0; y < ukuran; y++) {
    const gy = (y / ukuran) * sel;
    const y0 = Math.floor(gy);
    const ty = halus(gy - y0);
    for (let x = 0; x < ukuran; x++) {
      const gx = (x / ukuran) * sel;
      const x0 = Math.floor(gx);
      const tx = halus(gx - x0);
      // Titik terakhir menyambung ke titik pertama, sehingga tepinya tidak terlihat.
      const ambil = (i: number, j: number) => titik[(j % sel) * sel + (i % sel)]!;
      const atas = ambil(x0, y0) + (ambil(x0 + 1, y0) - ambil(x0, y0)) * tx;
      const bawah = ambil(x0, y0 + 1) + (ambil(x0 + 1, y0 + 1) - ambil(x0, y0 + 1)) * tx;
      hasil[y * ukuran + x] = atas + (bawah - atas) * ty;
    }
  }
  return hasil;
}

/** Peta normal RGBA dari peta tinggi. Sumbu hijau mengarah ke atas gambar. */
export function normalDari(tinggi: Float32Array, ukuran: number, kuat: number): Uint8ClampedArray<ArrayBuffer> {
  const hasil = new Uint8ClampedArray(ukuran * ukuran * 4);
  const ambil = (x: number, y: number) => tinggi[((y + ukuran) % ukuran) * ukuran + ((x + ukuran) % ukuran)]!;
  for (let y = 0; y < ukuran; y++) {
    for (let x = 0; x < ukuran; x++) {
      const nx = -(ambil(x + 1, y) - ambil(x - 1, y)) * kuat;
      const ny = (ambil(x, y + 1) - ambil(x, y - 1)) * kuat;
      const panjang = Math.hypot(nx, ny, 1);
      hasil.set([(nx / panjang + 1) * 127.5, (ny / panjang + 1) * 127.5, (1 / panjang + 1) * 127.5, 255], (y * ukuran + x) * 4);
    }
  }
  return hasil;
}
