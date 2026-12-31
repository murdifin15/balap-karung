// Kerupuk yang tergantung di tali, dan lingkaran kapur di depan mulut pemain.
import {
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  RingGeometry,
  SphereGeometry,
  type BufferGeometry,
  type Camera,
  type Scene,
} from "three";
import { KERUPUK } from "../aturan/kerupuk.ts";
import { POS_KERUPUK } from "./lintasan.ts";
import { beri, gabung } from "./tubuh.ts";
import { WARNA } from "./warna.ts";

export const MULUT_Y = 1.39;
/** Kerupuk tergantung sedikit di depan wajah. */
export const KERUPUK_Z = -(POS_KERUPUK + 0.2);
export const TINGGI_GAWANG = 2.6;

const JARI = 0.105;

/** Sepuluh juring, diurutkan dari yang pertama habis: dari bawah, bergantian kiri dan kanan. */
function juring(): BufferGeometry[] {
  const lebar = (Math.PI * 2) / KERUPUK.bagian;
  return Array.from({ length: KERUPUK.bagian }, (_, i) => {
    const ke = i % 2 ? (i + 1) / 2 : -i / 2;
    const awal = ke * lebar - lebar / 2;
    // Sesudah diputar, sudut nol ada di bawah.
    const bagian = [beri(new CylinderGeometry(JARI, JARI, 0.028, 4, 1, false, awal, lebar), "#F6E7BC", { putar: [Math.PI / 2, 0, 0] })];
    const tempat = (r: number, s: number, besar: number, warna: string) =>
      beri(new SphereGeometry(besar, 7, 5), warna, { pos: [Math.sin(s) * r, -Math.cos(s) * r, 0], skala: [1, 1, 0.8] });
    bagian.push(
      tempat(JARI * 0.96, awal + lebar * 0.28, 0.022, "#F1DCA4"),
      tempat(JARI * 0.96, awal + lebar * 0.76, 0.022, "#F9EDCB"),
      tempat(JARI * 0.55, awal + lebar * 0.5, 0.017, "#E9CF8E"),
    );
    return gabung(bagian);
  });
}

export interface Kerupuk3D {
  /** ayun: -1..1; bagian: yang sudah dimakan; goyang: tersenggol, meter. */
  atur(ayun: number, bagian: number, goyang: number): void;
}

export function buatKerupuk(adegan: Scene, x: number): Kerupuk3D {
  const gantung = new Group(); // titik putarnya di palang gawang
  gantung.position.set(x, TINGGI_GAWANG, KERUPUK_Z);
  const panjang = TINGGI_GAWANG - MULUT_Y;
  const tali = new Mesh(new CylinderGeometry(0.004, 0.004, panjang - 0.12, 5), new MeshBasicMaterial({ color: WARNA.tinta }));
  tali.position.y = -(panjang - 0.12) / 2;

  const bagianKue = juring();
  const perJuring = bagianKue[0]!.index!.count;
  const bentuk = gabung(bagianKue);
  const kue = new Mesh(bentuk, new MeshLambertMaterial({ vertexColors: true, emissive: "#4A4028", side: DoubleSide }));
  kue.position.y = -panjang;
  kue.scale.setScalar(1.3);
  kue.castShadow = true;
  gantung.add(tali, kue);
  adegan.add(gantung);

  return {
    atur(ayun, bagian, goyang) {
      gantung.rotation.z = Math.asin((ayun * 0.42 + goyang) / panjang);
      kue.rotation.z = -gantung.rotation.z * 0.5;
      bentuk.setDrawRange(bagian * perJuring, (KERUPUK.bagian - bagian) * perJuring);
    },
  };
}

export interface Sasaran {
  /** sisa: 1 jauh, 0 tepat saat kerupuk di mulut; null menyembunyikan. */
  atur(sisa: number | null, kamera: Camera): void;
}

export function buatSasaran(adegan: Scene, x: number): Sasaran {
  const cincin = (dalam: number, luar: number, warna: string) => {
    const m = new Mesh(new RingGeometry(dalam, luar, 48), new MeshBasicMaterial({ color: warna, depthTest: false, transparent: true }));
    m.position.set(x, MULUT_Y, KERUPUK_Z);
    m.renderOrder = 2;
    adegan.add(m);
    return m;
  };
  const tetap = cincin(0.152, 0.168, WARNA.kapur);
  const tepi = cincin(0.168, 0.182, WARNA.tinta);
  const kecil = cincin(0.158, 0.17, WARNA.kapur);
  return {
    atur(sisa, kamera) {
      for (const m of [tetap, tepi, kecil]) {
        m.visible = sisa !== null;
        m.lookAt(kamera.position);
      }
      if (sisa !== null) kecil.scale.setScalar(1 + sisa * 1.5);
    },
  };
}
