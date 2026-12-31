// Sepeda ontel tua beserta pengayuhnya.
import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { buatOrang } from "./orang.ts";
import type { RupaRegu } from "./regu.ts";
import { bahanBadan, beri, gabung } from "./tubuh.ts";
import { WARNA } from "./warna.ts";

const RODA = 0.32;
const BELAKANG = 0.44; // as roda belakang
const DEPAN = -0.48;
const ENGKOL = { y: 0.34, z: 0.02, jari: 0.14 };
const HITAM = "#1A1A1E";
const PERAK = "#A9AFBA";

type Titik = [number, number, number];

/** Pipa lurus dari `a` ke `b`. */
function pipa(a: Titik, b: Titik, jari: number, warna: string): BufferGeometry {
  const dari = new Vector3(...a);
  const ke = new Vector3(...b);
  const arah = ke.clone().sub(dari);
  const g = beri(new CylinderGeometry(jari, jari, arah.length(), 8), warna);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), arah.normalize()));
  const tengah = dari.add(ke).multiplyScalar(0.5);
  return g.translate(tengah.x, tengah.y, tengah.z);
}

function rangka(): BufferGeometry {
  const sadel: Titik = [0, 0.8, 0.16];
  const setang: Titik = [0, 0.9, -0.3];
  const bawahSetang: Titik = [0, 0.68, -0.34];
  const bb: Titik = [0, ENGKOL.y, ENGKOL.z];
  const asB: Titik = [0, RODA, BELAKANG];
  const asD: Titik = [0, RODA, DEPAN];
  const bagian = [
    pipa(bb, sadel, 0.026, WARNA.merah),
    pipa([0, 0.74, 0.13], setang, 0.024, WARNA.tinta),
    pipa(bb, bawahSetang, 0.026, WARNA.merah),
    pipa(bb, asB, 0.018, WARNA.tinta),
    pipa([0, 0.74, 0.14], asB, 0.018, WARNA.tinta),
    pipa(bawahSetang, setang, 0.028, WARNA.merah),
    pipa(bawahSetang, asD, 0.022, WARNA.tinta),
    pipa(setang, [0, 1.06, -0.33], 0.018, PERAK),
    pipa([-0.2, 1.06, -0.34], [0.2, 1.06, -0.34], 0.016, PERAK),
    // Sadel, boncengan, dan lampu depan.
    beri(new BoxGeometry(0.13, 0.05, 0.25), "#3A2A1A", { pos: [0, 0.84, 0.17] }),
    beri(new BoxGeometry(0.2, 0.025, 0.34), WARNA.tinta, { pos: [0, 0.7, 0.52] }),
    pipa([0.08, 0.7, 0.62], [0.05, RODA, BELAKANG], 0.01, WARNA.tinta),
    pipa([-0.08, 0.7, 0.62], [-0.05, RODA, BELAKANG], 0.01, WARNA.tinta),
    beri(new SphereGeometry(0.05, 10, 8), "#F4E6A8", { pos: [0, 0.82, -0.4] }),
    // Bel di setang kiri.
    beri(new SphereGeometry(0.028, 10, 8), "#E8EAF0", { pos: [-0.13, 1.095, -0.34], skala: [1, 0.7, 1] }),
  ];
  for (const s of [-1, 1]) bagian.push(pipa([s * 0.19, 1.06, -0.34], [s * 0.27, 1.05, -0.31], 0.022, HITAM));
  // Spatbor melengkung di atas kedua roda.
  for (const z of [BELAKANG, DEPAN]) {
    bagian.push(
      beri(new TorusGeometry(RODA + 0.05, 0.02, 6, 18, Math.PI * 0.75), WARNA.merah, {
        pos: [0, RODA, z],
        putar: [0, Math.PI / 2, Math.PI * 0.12],
        skala: [1, 1, 2.2],
      }),
    );
  }
  return gabung(bagian);
}

function roda(): BufferGeometry {
  const bagian = [
    beri(new TorusGeometry(RODA - 0.028, 0.03, 8, 30), HITAM),
    beri(new TorusGeometry(RODA - 0.065, 0.011, 6, 30), PERAK),
    beri(new CylinderGeometry(0.035, 0.035, 0.07, 10), PERAK, { putar: [Math.PI / 2, 0, 0] }),
  ];
  for (let i = 0; i < 6; i++) {
    bagian.push(beri(new BoxGeometry((RODA - 0.07) * 2, 0.008, 0.008), PERAK, { putar: [0, 0, (i / 6) * Math.PI] }));
  }
  return gabung(bagian).rotateY(Math.PI / 2);
}

function engkol(): BufferGeometry {
  const { jari } = ENGKOL;
  return gabung([
    beri(new TorusGeometry(0.08, 0.012, 6, 20), PERAK, { pos: [0.04, 0, 0], putar: [0, Math.PI / 2, 0] }),
    pipa([0.06, 0, 0], [0.06, 0, jari], 0.012, PERAK),
    pipa([-0.06, 0, 0], [-0.06, 0, -jari], 0.012, PERAK),
    beri(new BoxGeometry(0.09, 0.022, 0.06), HITAM, { pos: [0.11, 0, jari] }),
    beri(new BoxGeometry(0.09, 0.022, 0.06), HITAM, { pos: [-0.11, 0, -jari] }),
  ]);
}

export interface KeadaanSepeda {
  jarak: number; // meter yang sudah ditempuh, untuk putaran roda dan pedal
  laju: number; // meter per detik
  miring: number; // radian; dipakai saat jatuh dan saat pindah posisi
  waktu: number;
}

export interface Pesepeda {
  benda: Group;
  atur(k: KeadaanSepeda): void;
  tampilNama(ya: boolean): void;
}

export function buatPesepeda(rupa: RupaRegu): Pesepeda {
  const benda = new Group();
  const badanRangka = new Mesh(rangka(), bahanBadan);
  const bentukRoda = roda();
  const duaRoda = [BELAKANG, DEPAN].map((z) => {
    const m = new Mesh(bentukRoda, bahanBadan);
    m.position.set(0, RODA, z);
    return m;
  });
  const pedal = new Mesh(engkol(), bahanBadan);
  pedal.position.set(0, ENGKOL.y, ENGKOL.z);
  benda.add(badanRangka, ...duaRoda, pedal);
  benda.traverse((o) => {
    if (o instanceof Mesh) o.castShadow = true;
  });
  const orang = buatOrang(rupa, "belakang");
  benda.add(orang.benda);

  const pinggul = new Vector3();
  const tangan = [new Vector3(-0.23, 1.06, -0.33), new Vector3(0.23, 1.06, -0.33)] as const;
  const kaki = [new Vector3(), new Vector3()] as const;

  return {
    benda,
    tampilNama: (ya) => (orang.nama.visible = ya),
    atur({ jarak, laju, miring, waktu }) {
      benda.rotation.z = miring;
      for (const r of duaRoda) r.rotation.x = -jarak / RODA;
      const fase = jarak * 2.4;
      pedal.rotation.x = -fase;
      kaki.forEach((k, i) => {
        const sisi = i ? 1 : -1;
        // Kaki kanan mengikuti pedal kanan; yang kiri berlawanan.
        const f = fase + (i ? 0 : Math.PI);
        k.set(sisi * 0.11, ENGKOL.y + Math.sin(f) * ENGKOL.jari + 0.075, ENGKOL.z + Math.cos(f) * ENGKOL.jari + 0.02);
      });
      // Saat berhenti, kaki kiri turun menapak.
      if (laju < 0.3 && Math.abs(miring) < 0.1) kaki[0].set(-0.26, 0.1, 0.12);
      pinggul.set(Math.sin(fase) * 0.012 * Math.min(laju / 4, 1), 0.93, 0.17);
      orang.atur({ pinggul, condong: 0.52, angguk: 0, tangan, kaki, waktu });
    },
  };
}
