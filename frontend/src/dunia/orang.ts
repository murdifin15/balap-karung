// Manusia berkaki lengkap: pengayuh sepeda dan pemakan kerupuk. Tangan dan kakinya dua ruas;
// cukup disebut di mana tangan dan kakinya, siku dan lututnya dihitung sendiri.
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  SphereGeometry,
  Sprite,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
} from "three";
import { papanNama } from "./pelari.ts";
import type { RupaRegu } from "./regu.ts";
import { letakSiku } from "./sendi.ts";
import { BAHU, bahanBadan, batangTubuh, beri, gabung, kepala, kuncir, LENGAN_ATAS, LENGAN_BAWAH, lenganAtas, lenganBawah, TINGGI_LEHER } from "./tubuh.ts";
import { TURUNAN, WARNA } from "./warna.ts";

export const PAHA = 0.38;
export const BETIS = 0.38;
const SEPATU = "#2B2118";

export interface PoseOrang {
  pinggul: Vector3;
  /** Badan condong ke depan, radian. */
  condong: number;
  angguk: number;
  /** Kiri lalu kanan, diukur dari titik nol orang itu. */
  tangan: readonly [Vector3, Vector3];
  kaki: readonly [Vector3, Vector3];
  waktu: number;
}

export interface Orang {
  benda: Group;
  nama: Sprite;
  atur(pose: PoseOrang): void;
}

function nomorDada(nomor: number): CanvasTexture {
  const k = document.createElement("canvas");
  k.width = k.height = 128;
  const c = k.getContext("2d")!;
  c.fillStyle = WARNA.kapur;
  c.fillRect(0, 0, 128, 128);
  c.strokeStyle = WARNA.tinta;
  c.lineWidth = 10;
  c.strokeRect(5, 5, 118, 118);
  c.fillStyle = WARNA.tinta;
  c.font = "900 104px 'Big Shoulders Stencil Variable', sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(String(nomor), 64, 70);
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const paha = (celana: string): BufferGeometry =>
  gabung([
    beri(new SphereGeometry(0.075, 12, 10), celana),
    beri(new CylinderGeometry(0.074, 0.056, PAHA, 12, 1, true), celana, { pos: [0, -PAHA / 2, 0] }),
    beri(new SphereGeometry(0.056, 12, 10), celana, { pos: [0, -PAHA, 0] }),
  ]);
const betis = (celana: string): BufferGeometry =>
  gabung([
    beri(new CylinderGeometry(0.055, 0.046, 0.22, 12, 1, true), celana, { pos: [0, -0.11, 0] }),
    beri(new CylinderGeometry(0.038, 0.03, BETIS - 0.2, 10, 1, true), TURUNAN.kulit, { pos: [0, -(0.2 + BETIS) / 2, 0] }),
  ]);
const sepatu = (): BufferGeometry =>
  gabung([
    beri(new BoxGeometry(0.1, 0.06, 0.19), SEPATU, { pos: [0, -0.02, -0.04] }),
    beri(new SphereGeometry(0.052, 10, 8), SEPATU, { pos: [0, -0.015, -0.11], skala: [0.95, 0.65, 1] }),
  ]);

/** `nomorDi`: sisi baju yang menghadap kamera. `mulutBuka` untuk pemakan kerupuk. */
export function buatOrang(rupa: RupaRegu, nomorDi: "depan" | "belakang", mulutBuka = false): Orang {
  const rambut = rupa.rambut ?? "#14213F";
  const benda = new Group();
  const pinggang = new Group();
  const batang = new Mesh(
    gabung([
      batangTubuh(rupa.baju, rupa.ikat[0]),
      beri(new SphereGeometry(0.15, 18, 12), rupa.celana, { pos: [0, -0.025, 0], skala: [1.02, 0.6, 0.72] }),
    ]),
    bahanBadan,
  );
  const nomor = new Mesh(new PlaneGeometry(0.17, 0.17), new MeshLambertMaterial({ map: nomorDada(rupa.nomor) }));
  nomor.position.set(0, 0.25, nomorDi === "depan" ? -0.14 : 0.14);
  if (nomorDi === "depan") nomor.rotation.y = Math.PI;
  const leher = new Group();
  leher.position.y = TINGGI_LEHER;
  const bagianKepala = [
    kepala({ kulit: TURUNAN.kulit, rambut, ikat: rupa.ikat, caping: rupa.caping ? WARNA.goni : undefined, mulut: mulutBuka }),
  ];
  if (rupa.kuncir) bagianKepala.push(kuncir(rambut, rupa.ikat[0]).translate(0, 0.13, 0.15));
  leher.add(new Mesh(gabung(bagianKepala), bahanBadan));
  pinggang.add(batang, nomor, leher);

  const lengan = [-1, 1].map((sisi) => {
    const atas = new Mesh(lenganAtas(rupa.baju, TURUNAN.kulit), bahanBadan);
    const bawah = new Mesh(lenganBawah(TURUNAN.kulit, sisi), bahanBadan);
    benda.add(atas, bawah);
    return { sisi, atas, bawah };
  });
  const tungkai = [-1, 1].map((sisi) => {
    const atas = new Mesh(paha(rupa.celana), bahanBadan);
    const bawah = new Mesh(betis(rupa.celana), bahanBadan);
    const alas = new Mesh(sepatu(), bahanBadan);
    benda.add(atas, bawah, alas);
    return { sisi, atas, bawah, alas };
  });
  benda.add(pinggang);
  benda.traverse((o) => {
    if (o instanceof Mesh) o.castShadow = true;
  });
  const nama = papanNama(rupa.nama, rupa.nomor === 1);
  benda.add(nama);

  const BAWAH = new Vector3(0, -1, 0);
  const pangkal = new Vector3();
  const arah = new Vector3();
  const ujung = new Vector3();
  /** Dua ruas dari `pangkal` menuju `tujuan`; mengembalikan titik ujung yang tercapai. */
  const ruas = (atas: Mesh, bawah: Mesh, tujuan: Vector3, a: number, b: number, tonjol: Vector3): Vector3 => {
    const sendi = letakSiku(pangkal, tujuan, a, b, tonjol);
    atas.position.copy(pangkal);
    atas.quaternion.setFromUnitVectors(BAWAH, arah.copy(sendi).sub(pangkal).normalize());
    bawah.position.copy(sendi);
    bawah.quaternion.setFromUnitVectors(BAWAH, arah.copy(tujuan).sub(sendi).normalize());
    return ujung.copy(sendi).addScaledVector(arah, b);
  };

  return {
    benda,
    nama,
    atur({ pinggul, condong, angguk, tangan, kaki, waktu }) {
      pinggang.position.copy(pinggul);
      pinggang.rotation.x = -condong;
      // Kepala tetap memandang ke depan, lalu mengangguk.
      leher.rotation.x = condong * 0.7 - angguk * 0.22;
      leher.rotation.y = Math.sin(waktu * 0.7 + rupa.nomor * 2) * 0.1 * (1 - angguk);
      batang.scale.z = 1 + Math.sin(waktu * 2.6 + rupa.nomor) * 0.015;
      nama.position.set(pinggul.x, pinggul.y + 1.02, pinggul.z);
      pinggang.updateMatrix();
      lengan.forEach(({ sisi, atas, bawah }, i) => {
        pangkal.set(sisi * BAHU.x, BAHU.y, 0).applyMatrix4(pinggang.matrix);
        ruas(atas, bawah, tangan[i]!, LENGAN_ATAS, LENGAN_BAWAH, new Vector3(sisi, -0.2, 0.5));
      });
      tungkai.forEach(({ sisi, atas, bawah, alas }, i) => {
        pangkal.set(sisi * 0.078, -0.04, 0).applyMatrix4(pinggang.matrix);
        // Lutut menonjol ke depan.
        alas.position.copy(ruas(atas, bawah, kaki[i]!, PAHA, BETIS, new Vector3(sisi * 0.1, 0.2, -1)));
      });
    },
  };
}
