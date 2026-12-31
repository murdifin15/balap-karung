// Bagian-bagian badan manusia, dibuat lewat kode. Tiap bagian yang bergerak bersama digabung
// menjadi satu bentuk dengan warna di tiap titiknya, sehingga digambar dengan satu perintah.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  LatheGeometry,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const LENGAN_ATAS = 0.2;
export const LENGAN_BAWAH = 0.2;
/** Titik bahu, diukur dari pinggang. */
export const BAHU = { x: 0.19, y: 0.37 };
/** Tinggi pangkal leher dari pinggang. */
export const TINGGI_LEHER = 0.47;

export const bahanBadan = new MeshLambertMaterial({ vertexColors: true });

interface Letak {
  pos?: [number, number, number];
  putar?: [number, number, number];
  skala?: [number, number, number];
}

export function beri(bentuk: BufferGeometry, warna: string, { pos, putar, skala }: Letak = {}): BufferGeometry {
  bentuk.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...(pos ?? [0, 0, 0])),
      new Quaternion().setFromEuler(new Euler(...(putar ?? [0, 0, 0]))),
      new Vector3(...(skala ?? [1, 1, 1])),
    ),
  );
  const c = new Color(warna);
  const jumlah = bentuk.attributes.position!.count;
  const isi = new Float32Array(jumlah * 3);
  for (let i = 0; i < jumlah; i++) c.toArray(isi, i * 3);
  bentuk.setAttribute("color", new BufferAttribute(isi, 3));
  return bentuk;
}

export const gabung = (bagian: BufferGeometry[]) => mergeGeometries(bagian)!;

/** Batang tubuh dari pinggang ke bahu: pinggang ramping, dada dan bahu lebar, lalu kerah. */
export function batangTubuh(baju: string, kerah: string): BufferGeometry {
  const garis = [
    [0, -0.04], [0.14, -0.03], [0.135, 0.07], [0.15, 0.17], [0.182, 0.27], [0.198, 0.35],
    [0.175, 0.41], [0.11, 0.445], [0.058, 0.465], [0, 0.47],
  ].map(([r, y]) => new Vector2(r, y));
  return gabung([
    beri(new LatheGeometry(garis, 28), baju, { skala: [1, 1, 0.68] }),
    beri(new TorusGeometry(0.058, 0.014, 8, 20), kerah, { pos: [0, 0.462, 0], putar: [Math.PI / 2, 0, 0] }),
  ]);
}

/**
 * Mata, alis, hidung, dan mulut di sisi depan kepala (arah -z). Telinga dan tangan dibuat
 * terpisah. `tinggi` adalah pusat kepala; `jari` kepala; `halus` kerapatan bentuknya.
 */
export function wajah(tinggi: number, jari: number, warnaRambut: string, sorak: boolean, halus = 10): BufferGeometry[] {
  /** Letak di permukaan kepala, sedikit menonjol. */
  const muka = (x: number, y: number, tonjol = 0): [number, number, number] => [
    x,
    tinggi + y,
    -Math.sqrt(Math.max(jari * jari - x * x - y * y, 0)) - tonjol,
  ];
  const bola = (r: number) => new SphereGeometry(r, halus, Math.max(halus - 3, 3));
  const bagian = [beri(bola(0.019), "#8E5C39", { pos: muka(0, -0.026, 0.002), skala: [0.75, 1.15, 0.9] })];
  for (const s of [-1, 1]) {
    bagian.push(
      beri(bola(0.022), "#FBFBF6", { pos: muka(s * 0.043, 0.002, -0.003), skala: [1.1, 0.72, 0.45] }),
      beri(bola(0.01), "#1A1208", { pos: muka(s * 0.043, 0.002, 0.008), skala: [1, 1, 0.5] }),
      beri(new BoxGeometry(0.042, 0.009, 0.008), warnaRambut, { pos: muka(s * 0.043, 0.03, 0.005), putar: [0, -s * 0.35, -s * 0.08] }),
    );
  }
  if (sorak) {
    // Mulut terbuka dengan lidah, sedang bersorak.
    bagian.push(
      beri(bola(0.022), "#4A1512", { pos: muka(0, -0.064, -0.002), skala: [1.15, 0.9, 0.4] }),
      beri(bola(0.012), "#D9716A", { pos: muka(0, -0.072, 0.006), skala: [1.3, 0.7, 0.4] }),
    );
  } else {
    bagian.push(beri(new TorusGeometry(0.026, 0.0055, 5, halus, Math.PI), "#8A2F2A", { pos: muka(0, -0.05, 0.004), putar: [0, 0, Math.PI] }));
  }
  return bagian;
}

/** Rambut dengan permukaan tidak rata, menutup ubun-ubun sampai tengkuk. */
function rambut(warna: string): BufferGeometry {
  // Terbuka di depan supaya wajah terlihat, dan turun sampai tengkuk di belakang.
  const g = new SphereGeometry(0.147, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const helai = 1 + 0.025 * Math.sin(x * 190 + z * 70) * Math.sin(y * 160 + z * 120);
    p.setXYZ(i, x * helai, y * helai, z * helai);
  }
  g.computeVertexNormals();
  return beri(g, warna, { pos: [0, 0.135, 0.004], putar: [0.5, 0, 0], skala: [0.99, 1.06, 1.03] });
}

export interface RupaKepala {
  kulit: string;
  rambut: string;
  ikat: [string, string];
  caping?: string;
  /** Mulut terbuka. */
  mulut?: boolean;
}

/** Leher, kepala, telinga, rambut, dan ikat kepala. Titik nolnya di pangkal leher. */
export function kepala(r: RupaKepala): BufferGeometry {
  const cincin = (warna: string, y: number) =>
    beri(new CylinderGeometry(0.155, 0.155, 0.03, 28, 1, true), warna, { pos: [0, y, 0.002], putar: [0.12, 0, 0], skala: [0.99, 1, 1.03] });
  const bagian = [
    beri(new CylinderGeometry(0.048, 0.058, 0.1, 14), r.kulit, { pos: [0, 0.03, 0] }),
    beri(new SphereGeometry(0.132, 24, 18), r.kulit, { pos: [0, 0.14, 0], skala: [0.97, 1.08, 1] }),
    rambut(r.rambut),
    cincin(r.ikat[0], 0.204),
    cincin(r.ikat[1], 0.176),
    ...wajah(0.14, 0.131, r.rambut, r.mulut === true),
  ];
  for (const s of [-1, 1]) {
    bagian.push(
      beri(new SphereGeometry(0.032, 12, 10), r.kulit, { pos: [s * 0.139, 0.12, -0.012], skala: [0.6, 1.05, 0.8] }),
    );
  }
  if (r.caping) bagian.push(beri(new ConeGeometry(0.29, 0.15, 28), r.caping, { pos: [0, 0.31, 0] }));
  return gabung(bagian);
}

/** Lengan atas: bahu bulat, lengan baju pendek, lalu kulit. Menjulur ke bawah dari bahu. */
export function lenganAtas(baju: string, kulit: string): BufferGeometry {
  return gabung([
    beri(new SphereGeometry(0.066, 16, 12), baju),
    beri(new CylinderGeometry(0.063, 0.053, 0.11, 14, 1, true), baju, { pos: [0, -0.055, 0] }),
    beri(new CapsuleGeometry(0.042, 0.11, 4, 12), kulit, { pos: [0, -0.14, 0] }),
  ]);
}

/** Lengan bawah dan tangan yang menggenggam. `sisi` -1 kiri, 1 kanan. */
export function lenganBawah(kulit: string, sisi: number): BufferGeometry {
  const bagian = [
    beri(new SphereGeometry(0.042, 12, 10), kulit),
    beri(new CylinderGeometry(0.041, 0.028, 0.18, 14), kulit, { pos: [0, -0.09, 0] }),
    beri(new SphereGeometry(0.038, 12, 10), kulit, { pos: [0, -0.2, 0], skala: [0.75, 1.15, 1] }),
    beri(new CapsuleGeometry(0.014, 0.04, 3, 8), kulit, { pos: [-sisi * 0.012, -0.19, -0.04], putar: [0.9, 0, 0] }),
  ];
  // Empat jari melipat ke arah dalam karung.
  for (let j = 0; j < 4; j++) {
    bagian.push(
      beri(new CapsuleGeometry(0.0105, 0.035, 3, 8), kulit, {
        pos: [-sisi * 0.018, -0.235, -0.028 + j * 0.019],
        putar: [0, 0, -sisi * 1.0],
      }),
    );
  }
  return gabung(bagian);
}

/** Kuncir yang berayun di belakang kepala. */
export function kuncir(warna: string, ikat: string): BufferGeometry {
  return gabung([
    beri(new TorusGeometry(0.028, 0.012, 8, 14), ikat, { putar: [1.0, 0, 0] }),
    beri(new SphereGeometry(0.052, 14, 12), warna, { pos: [0, -0.07, 0.025], skala: [0.9, 1.7, 0.8] }),
    beri(new ConeGeometry(0.035, 0.09, 12), warna, { pos: [0, -0.18, 0.035], putar: [Math.PI - 0.1, 0, 0] }),
  ]);
}
