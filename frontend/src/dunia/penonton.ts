// Penonton berbadan manusia yang berputar mengikuti pelari. Tiap bagian badan adalah satu
// bentuk yang disalin untuk 140 orang (instancing), jadi seluruh penonton hanya perlu
// sembilan perintah gambar.
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
  type Scene,
} from "three";
import { acakDari } from "../aturan/acak.ts";
import { hadap } from "./hadap.ts";
import { bahanBadan, beri, gabung, wajah } from "./tubuh.ts";
import { ulang } from "./ulang.ts";
import { TURUNAN, WARNA } from "./warna.ts";

const JUMLAH = 140;
const PUTARAN = 64;
const BAHU_X = 0.19;
const BAHU_Y = 1.0;
const LEHER = 1.05;
const JARI = 0.125;
const PUSAT = 0.13; // pusat kepala dari pangkal leher
const HITAM = "#14213F";

const BAJU = [WARNA.merah, WARNA.kapur, WARNA.tinta, WARNA.goni, WARNA.merah, WARNA.kapur, TURUNAN.goniGelap];
const CELANA = [WARNA.tinta, "#4A4F5C", TURUNAN.goniGelap, "#2F5E5A"];

/** Kaki bercelana dan bersepatu. Warna celananya dari warna tiap salinan. */
function kaki(): BufferGeometry {
  return gabung(
    [-1, 1].flatMap((s) => [
      beri(new CylinderGeometry(0.072, 0.052, 0.6, 7, 1, true), "#FFFFFF", { pos: [s * 0.075, 0.35, 0] }),
      beri(new BoxGeometry(0.1, 0.07, 0.19), "#6A6A6A", { pos: [s * 0.075, 0.035, -0.035] }),
    ]),
  );
}

function batang(): BufferGeometry {
  const garis = [[0.135, 0.6], [0.128, 0.72], [0.15, 0.84], [0.188, 0.95], [0.18, 1.01], [0.11, 1.045], [0.05, 1.06]].map(
    ([r, y]) => new Vector2(r, y),
  );
  return beri(new LatheGeometry(garis, 10), "#FFFFFF", { skala: [1, 1, 0.68] });
}

/** Lengan baju pendek; titik nolnya di bahu dan menjulur ke bawah. */
function lengan(): BufferGeometry {
  return gabung([
    beri(new SphereGeometry(0.062, 6, 4), "#FFFFFF"),
    beri(new CylinderGeometry(0.06, 0.05, 0.13, 6, 1, true), "#FFFFFF", { pos: [0, -0.065, 0] }),
  ]);
}

/** Sisa lengan sampai tangan, sedikit menekuk di siku. */
function tangan(): BufferGeometry {
  return gabung([
    beri(new CylinderGeometry(0.038, 0.035, 0.1, 6, 1, true), TURUNAN.kulit, { pos: [0, -0.16, 0] }),
    beri(new SphereGeometry(0.035, 5, 4), TURUNAN.kulit, { pos: [0, -0.21, 0] }),
    beri(new CylinderGeometry(0.034, 0.025, 0.17, 6, 1, true), TURUNAN.kulit, { pos: [0, -0.285, -0.028], putar: [0.34, 0, 0] }),
    // Telapak dengan ibu jari.
    beri(new SphereGeometry(0.038, 6, 4), TURUNAN.kulit, { pos: [0, -0.385, -0.062], skala: [0.7, 1.25, 1] }),
    beri(new SphereGeometry(0.015, 5, 4), TURUNAN.kulit, { pos: [0, -0.37, -0.1], skala: [1, 1.6, 1] }),
  ]);
}

/** Lima macam kepala. Separuhnya bersorak dengan mulut terbuka. */
function kepala(macam: "pendek" | "panjang" | "peci" | "caping" | "kerudung"): BufferGeometry {
  const rambut = (warna: string, turun: number, besar = 1.12) =>
    beri(new SphereGeometry(JARI * besar, 10, 6, 0, Math.PI * 2, 0, Math.PI * turun), warna, {
      pos: [0, PUSAT, 0.004],
      putar: [0.5, 0, 0],
    });
  const bagian = [
    beri(new CylinderGeometry(0.043, 0.052, 0.1, 7, 1, true), TURUNAN.kulit, { pos: [0, 0.025, 0] }),
    beri(new SphereGeometry(JARI, 10, 8), TURUNAN.kulit, { pos: [0, PUSAT, 0], skala: [0.97, 1.08, 1] }),
    ...wajah(PUSAT, JARI, HITAM, macam === "pendek" || macam === "caping", 6),
    ...[-1, 1].map((s) =>
      beri(new SphereGeometry(0.03, 5, 4), TURUNAN.kulit, { pos: [s * 0.128, PUSAT - 0.01, -0.008], skala: [0.55, 1.05, 0.8] }),
    ),
  ];
  if (macam === "kerudung") {
    const r = JARI * 1.17;
    const pusat: [number, number, number] = [0, PUSAT, 0.004];
    bagian.push(
      // Ubun-ubun, lalu sisi dan belakang yang menyisakan bukaan untuk wajah, lalu juntaian di bahu.
      beri(new SphereGeometry(r, 12, 4, 0, Math.PI * 2, 0, Math.PI * 0.34), WARNA.merah, { pos: pusat }),
      beri(new SphereGeometry(r, 10, 6, Math.PI * 1.77, Math.PI * 1.46, Math.PI * 0.34, Math.PI * 0.52), WARNA.merah, { pos: pusat }),
      beri(new CylinderGeometry(0.1, 0.2, 0.12, 12, 1, true), WARNA.merah, { pos: [0, -0.04, 0.004] }),
    );
    return gabung(bagian);
  }
  bagian.push(rambut(HITAM, 0.52));
  if (macam === "panjang") bagian.push(beri(new SphereGeometry(0.1, 10, 8), HITAM, { pos: [0, 0.07, 0.075], skala: [1.15, 1.5, 0.6] }));
  if (macam === "peci") bagian.push(beri(new CylinderGeometry(0.098, 0.116, 0.085, 12), "#101010", { pos: [0, PUSAT + 0.12, 0.008] }));
  if (macam === "caping") bagian.push(beri(new ConeGeometry(0.25, 0.13, 14), WARNA.goni, { pos: [0, PUSAT + 0.15, 0] }));
  return gabung(bagian);
}

export interface Penonton {
  geser(acuan: number, fokus: number, waktu: number, meriah: boolean, diam: boolean): void;
  mutu(tingkat: number): void;
}

export function buatPenonton(adegan: Scene, tepi: number, pelariX: number): Penonton {
  const acak = acakDari(2026);
  const MACAM = ["pendek", "panjang", "peci", "caping", "kerudung"] as const;
  const orang = Array.from({ length: JUMLAH }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (tepi + 0.45 + acak() * 1.5),
    dasar: acak() * PUTARAN,
    tinggi: 0.74 + acak() * 0.26, // campuran anak-anak dan orang dewasa
    fase: acak() * 7,
    baju: BAJU[Math.floor(acak() * BAJU.length)]!,
    celana: CELANA[Math.floor(acak() * CELANA.length)]!,
    macam: Math.floor(acak() * MACAM.length),
    ulah: Math.floor(acak() * 3), // 0 mengangkat tangan, 1 bertepuk tangan, 2 menonton santai
  }));

  const warnaBantu = new Color();
  const salin = (bentuk: BufferGeometry, jumlah: number, warna?: (i: number) => string) => {
    const m = new InstancedMesh(bentuk, bahanBadan, jumlah);
    m.frustumCulled = false; // letaknya ikut bergeser, jadi batas pandang awal tidak berlaku
    if (warna) for (let i = 0; i < jumlah; i++) m.setColorAt(i, warnaBantu.set(warna(i)));
    adegan.add(m);
    return m;
  };
  const badan = salin(batang(), JUMLAH, (i) => orang[i]!.baju);
  const celana = salin(kaki(), JUMLAH, (i) => orang[i]!.celana);
  const bahu = salin(lengan(), JUMLAH * 2, (i) => orang[Math.floor(i / 2)]!.baju);
  const jemari = salin(tangan(), JUMLAH * 2);
  const anggota = MACAM.map((_, k) => orang.flatMap((o, i) => (o.macam === k ? [i] : [])));
  const muka = MACAM.map((nama, k) => salin(kepala(nama), anggota[k]!.length));

  const induk = new Matrix4();
  const lokal = new Matrix4();
  const hasil = new Matrix4();
  const letak = new Vector3();
  const skala = new Vector3();
  const putar = new Quaternion();
  const sudut = new Euler();
  const SATU = new Vector3(1, 1, 1);
  const TEGAK = new Vector3(0, 1, 0);
  const induknya = orang.map(() => new Matrix4());

  /** Menaruh satu bagian di titik (x, y, 0) milik orang itu, dengan putaran sendiri. */
  const taruh = (m: InstancedMesh, n: number, x: number, y: number, rx = 0, rz = 0) => {
    lokal.compose(letak.set(x, y, 0), putar.setFromEuler(sudut.set(rx, 0, rz)), SATU);
    m.setMatrixAt(n, hasil.multiplyMatrices(induk, lokal));
  };

  return {
    geser(acuan, fokus, waktu, meriah, diam) {
      orang.forEach((o, i) => {
        const z = ulang(o.dasar, PUTARAN, acuan);
        const lonjak = diam ? 0 : Math.abs(Math.sin(waktu * (meriah ? 9 : 5) + o.fase)) * (meriah ? 0.14 : 0.03);
        // Seluruh badan berputar mengikuti pelari.
        induk.compose(
          letak.set(o.x, lonjak, z),
          putar.setFromAxisAngle(TEGAK, hadap(o.x, z, pelariX, -fokus)),
          skala.setScalar(o.tinggi),
        );
        induknya[i]!.copy(induk);
        badan.setMatrixAt(i, induk);
        celana.setMatrixAt(i, induk);

        const ulah = meriah ? 0 : o.ulah;
        const gerak = diam ? 0 : Math.sin(waktu * (meriah ? 11 : 8) + o.fase);
        for (const [j, sisi] of [-1, 1].entries()) {
          // Sudut ke depan (x) dan ke samping (z) pada bahu.
          let [rx, rz] = [0.08, sisi * 0.12];
          if (ulah === 0) [rx, rz] = [0.25, sisi * (2.55 + gerak * 0.3)];
          else if (ulah === 1) [rx, rz] = [1.15, -sisi * (0.3 + Math.abs(gerak) * 0.28)];
          taruh(bahu, i * 2 + j, sisi * BAHU_X, BAHU_Y, rx, rz);
          taruh(jemari, i * 2 + j, sisi * BAHU_X, BAHU_Y, rx, rz);
        }
      });
      muka.forEach((m, k) => {
        anggota[k]!.forEach((i, n) => {
          induk.copy(induknya[i]!);
          // Kepala bergoyang sedikit, tidak kaku seperti patung.
          taruh(m, n, 0, LEHER, 0, diam ? 0 : Math.sin(waktu * 2 + orang[i]!.fase) * 0.06);
        });
      });
      for (const m of [badan, celana, bahu, jemari, ...muka]) m.instanceMatrix.needsUpdate = true;
    },
    mutu(tingkat) {
      // Saat grafis dihemat, separuh penonton tidak digambar.
      const bagi = tingkat >= 2 ? 2 : 1;
      badan.count = celana.count = JUMLAH / bagi;
      bahu.count = jemari.count = (JUMLAH * 2) / bagi;
      muka.forEach((m, k) => (m.count = Math.ceil(anggota[k]!.filter((i) => i < JUMLAH / bagi).length)));
    },
  };
}
