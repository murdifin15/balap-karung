// Penanda waktu ketuk: lingkaran kapur di titik pendaratan, dan debu saat mendarat.
import { Group, Mesh, MeshBasicMaterial, RingGeometry, SphereGeometry, type Scene } from "three";
import { TURUNAN, WARNA } from "./warna.ts";

const SASARAN = 0.56; // jari-jari lingkaran tetap, lebih lebar daripada karung
const AWAL = 1.55; // jari-jari lingkaran yang mengecil, saat baru lepas landas

function cincin(dalam: number, luar: number, warna: string): Mesh<RingGeometry, MeshBasicMaterial> {
  const m = new Mesh(
    new RingGeometry(dalam, luar, 64),
    new MeshBasicMaterial({ color: warna, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.visible = false;
  return m;
}

export interface Kapur {
  /** jarak: titik pendaratan; sisa: 1 saat lepas landas, 0 saat mendarat. null menyembunyikan. */
  lingkaran(x: number, jarak: number, sisa: number | null): void;
  debu(x: number, jarak: number, waktu: number, besar: number): void;
  gerakDebu(waktu: number): void;
}

export function buatKapur(adegan: Scene): Kapur {
  const tetap = cincin(SASARAN - 0.05, SASARAN + 0.01, WARNA.kapur);
  const tepi = cincin(SASARAN + 0.01, SASARAN + 0.05, WARNA.tinta); // supaya kontras di tanah terang
  const kecil = cincin(0.92, 1, WARNA.kapur);
  tetap.position.y = 0.02;
  tepi.position.y = 0.019;
  kecil.position.y = 0.022;
  adegan.add(tetap, tepi, kecil);

  const butir = new SphereGeometry(0.07, 8, 6);
  const bahanDebu = new MeshBasicMaterial({ color: TURUNAN.tanah, transparent: true, depthWrite: false });
  const awan = new Group();
  for (let i = 0; i < 12; i++) awan.add(new Mesh(butir, bahanDebu));
  awan.visible = false;
  adegan.add(awan);
  let mulaiDebu = -Infinity;
  let besarDebu = 1;

  return {
    lingkaran(x, jarak, sisa) {
      for (const m of [tetap, tepi, kecil]) {
        m.visible = sisa !== null;
        m.position.x = x;
        m.position.z = -jarak;
      }
      if (sisa === null) return;
      const r = SASARAN + sisa * (AWAL - SASARAN);
      kecil.scale.set(r, r, 1);
    },
    debu(x, jarak, waktu, besar) {
      awan.position.set(x, 0, -jarak);
      mulaiDebu = waktu;
      besarDebu = besar;
    },
    gerakDebu(waktu) {
      const umur = (waktu - mulaiDebu) / 0.35;
      awan.visible = umur >= 0 && umur < 1;
      if (!awan.visible) return;
      bahanDebu.opacity = 0.8 * (1 - umur);
      awan.children.forEach((b, i) => {
        const sudut = (i / awan.children.length) * Math.PI * 2;
        const r = (0.3 + umur * 0.45) * besarDebu;
        b.position.set(Math.cos(sudut) * r, 0.05 + umur * 0.2 * (1 + (i % 3)) * 0.5, Math.sin(sudut) * r);
        b.scale.setScalar((0.6 + umur) * besarDebu);
      });
    },
  };
}
