// Bahan PBR: tiap permukaan punya peta warna, peta normal (tonjolan), dan peta kekasaran
// (seberapa mengilap). Semua gambarnya dibuat lewat kode saat game dibuka.
// Peta warnanya hampir putih, sehingga warna aslinya tetap dari palet StyleGuide.
import {
  CanvasTexture,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type Material,
  type MeshStandardMaterialParameters,
  type Object3D,
} from "three";
import { acakDari } from "../aturan/acak.ts";
import { derau, normalDari } from "./derau.ts";

export interface Peta {
  map: CanvasTexture;
  normalMap: CanvasTexture;
  roughnessMap: CanvasTexture;
}

/** Satu titik tekstur: warna (0..255 per saluran), tinggi, dan kekasaran (0..1). */
interface Titik {
  warna: [number, number, number];
  tinggi: number;
  kasar: number;
}

function tekstur(ukuran: number, data: Uint8ClampedArray<ArrayBuffer>): CanvasTexture {
  const k = document.createElement("canvas");
  k.width = k.height = ukuran;
  k.getContext("2d")!.putImageData(new ImageData(data, ukuran, ukuran), 0, 0);
  const t = new CanvasTexture(k);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4; // tanah dilihat sangat miring; tanpa ini cepat buram
  return t;
}

function peta(ukuran: number, kuat: number, titik: (x: number, y: number, i: number) => Titik): Peta {
  const warna = new Uint8ClampedArray(ukuran * ukuran * 4);
  const kasar = new Uint8ClampedArray(ukuran * ukuran * 4);
  const tinggi = new Float32Array(ukuran * ukuran);
  for (let y = 0; y < ukuran; y++) {
    for (let x = 0; x < ukuran; x++) {
      const i = y * ukuran + x;
      const t = titik(x, y, i);
      warna.set([...t.warna, 255], i * 4);
      const r = t.kasar * 255;
      kasar.set([r, r, r, 255], i * 4);
      tinggi[i] = t.tinggi;
    }
  }
  const map = tekstur(ukuran, warna);
  map.colorSpace = SRGBColorSpace;
  return { map, normalMap: tekstur(ukuran, normalDari(tinggi, ukuran, kuat)), roughnessMap: tekstur(ukuran, kasar) };
}

const sekali = <T>(buat: () => T) => {
  let simpan: T | undefined;
  return () => (simpan ??= buat());
};

/** Tanah lapangan: bercak lembap dan kering, butiran pasir, dan kerikil kecil yang tertanam. */
export const tanah = sekali(() => {
  const N = 256;
  const acak = acakDari(61);
  const bercak = derau(N, 5, acak);
  const gumpal = derau(N, 20, acak);
  const pasir = derau(N, 96, acak);
  const butir = new Float32Array(N * N);
  for (let n = 0; n < 420; n++) {
    const [cx, cy, r] = [Math.floor(acak() * N), Math.floor(acak() * N), 1.5 + acak() * 2.5];
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const d = Math.hypot(x, y) / r;
        if (d < 1) butir[((cy + y + N) % N) * N + ((cx + x + N) % N)] = Math.sqrt(1 - d * d);
      }
    }
  }
  return peta(N, 2.2, (_x, _y, i) => {
    const terang = 232 + (bercak[i]! - 0.5) * 70 + (gumpal[i]! - 0.5) * 34 + (pasir[i]! - 0.5) * 40 + butir[i]! * 26;
    return {
      warna: [terang + 4, terang, terang - 6],
      tinggi: gumpal[i]! * 1.2 + pasir[i]! * 0.7 + butir[i]! * 1.6,
      kasar: 0.96 - butir[i]! * 0.25,
    };
  });
});

/** Rumput lapangan: ribuan helai pendek yang rebah ke segala arah. */
export const rumput = sekali(() => {
  const N = 256;
  const acak = acakDari(88);
  const bercak = derau(N, 6, acak);
  const helai = new Float32Array(N * N);
  for (let n = 0; n < 2200; n++) {
    let [x, y] = [acak() * N, acak() * N];
    const arah = acak() * Math.PI * 2;
    const [dx, dy, panjang, kuat] = [Math.cos(arah), Math.sin(arah), 4 + acak() * 6, 0.35 + acak() * 0.65];
    for (let s = 0; s < panjang; s++) {
      const i = ((Math.floor(y) + N) % N) * N + ((Math.floor(x) + N) % N);
      helai[i] = Math.max(helai[i]!, kuat * (1 - s / panjang / 2));
      helai[(i + 1) % (N * N)] = Math.max(helai[(i + 1) % (N * N)]!, kuat * 0.7);
      x += dx;
      y += dy;
    }
  }
  return peta(N, 2.4, (_x, _y, i) => {
    const terang = 214 + (bercak[i]! - 0.5) * 60 + helai[i]! * 60;
    // Bercak yang agak menguning, seperti rumput lapangan yang sering diinjak.
    const kuning = Math.max(0, bercak[i]! - 0.55) * 80;
    return { warna: [terang + kuning, terang + 6, terang - 10], tinggi: helai[i]! * 1.5, kasar: 0.92 };
  });
});

/** Anyaman goni: benang mendatar dan tegak yang bergantian di atas. */
export const anyaman = sekali(() => {
  const N = 256;
  const BENANG = 32; // titik per benang
  const serat = derau(N, 64, acakDari(45));
  return peta(N, 2.6, (x, y, i) => {
    const datar = (Math.floor(x / BENANG) + Math.floor(y / BENANG)) % 2 === 0;
    const gembung = Math.sin((Math.PI * ((datar ? y : x) % BENANG)) / BENANG);
    const terang = 200 + gembung * 55 + (serat[i]! - 0.5) * 40;
    return { warna: [terang, terang, terang], tinggi: gembung * 3 + serat[i]!, kasar: 0.95 };
  });
});

/** Satu ruas bambu: serat memanjang yang agak mengilap, dan satu buku di dekat bawah. */
export const bambu = sekali(() => {
  const N = 256;
  const acak = acakDari(17);
  const serat = derau(N, 48, acak);
  const bercak = derau(N, 6, acak);
  return peta(N, 1.4, (x, y, i) => {
    const garis = serat[x]!; // satu baris saja, jadi seratnya lurus dari atas ke bawah
    const jarak = Math.abs(y - N * 0.86);
    const buku = Math.max(0, 1 - jarak / 9);
    const celah = Math.max(0, 1 - Math.abs(jarak - 3) / 2);
    const terang = 228 + (garis - 0.5) * 50 + (bercak[i]! - 0.5) * 30 + buku * 22 - celah * 120;
    return { warna: [terang, terang, terang - 8], tinggi: garis * 0.6 + buku * 4 - celah * 3, kasar: 0.42 + buku * 0.4 + bercak[i]! * 0.14 };
  });
});

/** Salinan peta dengan jumlah ulangan sendiri. Gambarnya tetap satu di kartu grafis. */
export function berulang(asal: Peta, mendatar: number, tegak: number): Peta {
  const salin = (t: CanvasTexture) => {
    const s = t.clone();
    s.repeat.set(mendatar, tegak);
    return s;
  };
  return { map: salin(asal.map), normalMap: salin(asal.normalMap), roughnessMap: salin(asal.roughnessMap) };
}

/** Bahan PBR beserta pasangan sederhananya, untuk dipakai saat grafis dihemat. */
export function bahanPbr(opsi: MeshStandardMaterialParameters): MeshStandardMaterial {
  const penuh = new MeshStandardMaterial({ metalness: 0, roughness: 1, ...opsi });
  const hemat = new MeshLambertMaterial({ color: penuh.color, map: penuh.map, side: penuh.side });
  penuh.userData.pasangan = hemat;
  hemat.userData.pasangan = penuh;
  return penuh;
}

export function hematkanBahan(adegan: Object3D, hemat: boolean): void {
  adegan.traverse((benda) => {
    if (!(benda instanceof Mesh)) return;
    const bahan = benda.material as Material;
    const pasangan = bahan.userData.pasangan as Material | undefined;
    if (pasangan && (bahan instanceof MeshLambertMaterial) !== hemat) benda.material = pasangan;
  });
}
