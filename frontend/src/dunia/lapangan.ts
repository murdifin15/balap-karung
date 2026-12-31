// Lapangan kampung: jalur kapur, pagar bambu, umbul-umbul, untaian bendera, penonton,
// rumah, dan pohon. Benda yang berulang digambar sekaligus (InstancedMesh) supaya ringan.
import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  type Material,
  type Scene,
} from "three";
import { acakDari } from "../aturan/acak.ts";
import { bahanPbr, bambu, berulang, rumput, tanah, type Peta } from "./bahan.ts";
import { buatTanaman } from "./tanaman.ts";
import { ulang } from "./ulang.ts";
import { LEBAR_JALUR, TURUNAN, WARNA } from "./warna.ts";

export interface Lapangan {
  /** meriah: sesudah ada yang finis; diam: pengguna meminta gerak dikurangi. */
  geser(jarak: number, waktu: number, meriah: boolean, diam: boolean): void;
  mutu(tingkat: number): void;
}

const PANJANG = 140;
/** Tanah digeser per 4 meter: kelipatan ubin tanah (2 m), rumput (4 m), dan ruas bambu (0,5 m). */
const UBIN = 4;
const RUAS = 0.5;

function bidang(lebar: number, panjang: number, bahan: Material, y: number): Mesh {
  const m = new Mesh(new PlaneGeometry(lebar, panjang), bahan);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.receiveShadow = true;
  return m;
}

/** Bendera dari daftar titik (x, y) yang membentuk segitiga-segitiga. */
function kain(titik: number[]): BufferGeometry {
  const g = new BufferGeometry();
  const posisi: number[] = [];
  for (let i = 0; i < titik.length; i += 2) posisi.push(titik[i]!, titik[i + 1]!, 0);
  g.setAttribute("position", new Float32BufferAttribute(posisi, 3));
  g.computeVertexNormals();
  return g;
}

export function buatLapangan(adegan: Scene): Lapangan {
  const acak = acakDari(1708);
  const bantu = new Object3D();
  const warnaBantu = new Color();

  const banyak = (bentuk: BufferGeometry, bahan: Material, jumlah: number, warna?: (i: number) => string) => {
    const m = new InstancedMesh(bentuk, bahan, jumlah);
    m.frustumCulled = false; // letaknya ikut bergeser, jadi batas pandang awal tidak berlaku
    if (warna) for (let i = 0; i < jumlah; i++) m.setColorAt(i, warnaBantu.set(warna(i)));
    adegan.add(m);
    return m;
  };
  const taruh = (m: InstancedMesh, i: number, x: number, y: number, z: number, putarY = 0, skala = 1, miring = 0) => {
    bantu.position.set(x, y, z);
    bantu.rotation.set(0, putarY, miring);
    bantu.scale.setScalar(skala);
    bantu.updateMatrix();
    m.setMatrixAt(i, bantu.matrix);
  };
  const polos = (warna: string) => new MeshLambertMaterial({ color: warna });
  const duaSisi = () => new MeshLambertMaterial({ side: DoubleSide });
  const lantai = (asal: Peta, lebar: number, ubin: number, warna: string) =>
    bahanPbr({ color: warna, ...berulang(asal, lebar / ubin, PANJANG / ubin) });
  const bambuSepanjang = (panjang: number, warna: string = WARNA.goni) =>
    bahanPbr({ color: warna, ...berulang(bambu(), 1, panjang / RUAS) });
  const kapur = polos(WARNA.kapur);

  // Tanah, jalur, garis kapur, dan palang pagar ikut bergeser bersama pelari.
  const alas = new Group();
  alas.add(
    bidang(90, PANJANG, lantai(rumput(), 90, 4, WARNA.rumput), 0),
    bidang(LEBAR_JALUR * 4, PANJANG, lantai(tanah(), LEBAR_JALUR * 4, 2, TURUNAN.tanah), 0.002),
  );
  for (let i = 0; i <= 4; i++) {
    const garis = bidang(0.06, PANJANG, kapur, 0.004);
    garis.position.x = (i - 2) * LEBAR_JALUR;
    alas.add(garis);
  }
  const TEPI = LEBAR_JALUR * 2 + 0.55;
  for (const sisi of [-1, 1]) {
    const palang = new Mesh(new CylinderGeometry(0.03, 0.03, PANJANG, 8, 1, true), bambuSepanjang(PANJANG));
    palang.rotation.x = Math.PI / 2;
    palang.position.set(sisi * TEPI, 0.52, 0);
    alas.add(palang);
  }
  adegan.add(alas);

  // Garis kapur melintang tiap 5 meter.
  const lintang = Array.from({ length: 12 }, () => bidang(LEBAR_JALUR * 4, 0.08, kapur, 0.005));
  adegan.add(...lintang);

  const tonggak = banyak(new CylinderGeometry(0.04, 0.05, 0.62, 8), bambuSepanjang(0.62, TURUNAN.goniGelap), 60);

  // Umbul-umbul: tiang bambu tinggi dengan kain panjang yang meruncing ke bawah.
  const JUMLAH_UMBUL = 24;
  const tiang = banyak(new CylinderGeometry(0.035, 0.055, 3.4, 8), bambuSepanjang(3.4), JUMLAH_UMBUL);
  const umbul = banyak(
    kain([0, 0, 0.62, -0.12, 0.5, -0.8, 0, 0, 0.5, -0.8, 0, -0.8, 0, -0.8, 0.5, -0.8, 0.28, -1.6, 0, -0.8, 0.28, -1.6, 0, -1.6, 0, -1.6, 0.28, -1.6, 0.04, -2.2]),
    duaSisi(),
    JUMLAH_UMBUL,
    (i) => [WARNA.merah, WARNA.kapur, WARNA.merah, WARNA.goni][Math.floor(i / 2) % 4]!,
  );

  // Untaian bendera segitiga melintang di atas lintasan tiap 12 meter.
  const UNTAIAN = 6;
  const PER_UNTAI = 15;
  const bendera = banyak(kain([-0.13, 0, 0.13, 0, 0, -0.3]), duaSisi(), UNTAIAN * PER_UNTAI, (i) =>
    i % 2 ? WARNA.kapur : WARNA.merah,
  );
  const tali = banyak(new BoxGeometry(0.46, 0.018, 0.018), polos(WARNA.tinta), UNTAIAN * PER_UNTAI);
  const tiangUntai = banyak(new CylinderGeometry(0.05, 0.07, 3.9, 8), bambuSepanjang(3.9), UNTAIAN * 2);

  // Penonton di kedua sisi.
  const BAJU = [WARNA.merah, WARNA.kapur, WARNA.tinta, WARNA.goni, WARNA.merah, WARNA.kapur, TURUNAN.goniGelap];
  const penonton = Array.from({ length: 140 }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (TEPI + 0.45 + acak() * 1.5),
    dasar: acak() * 64,
    tinggi: 0.82 + acak() * 0.3,
    fase: acak() * 7,
    baju: BAJU[Math.floor(acak() * BAJU.length)]!,
  }));
  const badan = banyak(new CapsuleGeometry(0.17, 0.5, 3, 8), polos("#ffffff"), penonton.length, (i) => penonton[i]!.baju);
  const kepala = banyak(new SphereGeometry(0.14, 10, 8), polos(TURUNAN.kulit), penonton.length);
  const rambut = banyak(new SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), polos("#14213F"), penonton.length);
  const lengan = banyak(new CapsuleGeometry(0.045, 0.34, 2, 6), polos(TURUNAN.kulit), penonton.length * 2);

  // Rumah kampung dan pohon di kejauhan.
  const rumah = Array.from({ length: 12 }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (8.5 + acak() * 4),
    dasar: i * 5.5 + acak() * 3,
    atap: acak() < 0.6 ? WARNA.merah : TURUNAN.goniGelap,
    putar: (acak() - 0.5) * 0.5,
  }));
  const dinding = banyak(new BoxGeometry(2.6, 1.7, 2.4), polos(WARNA.kapur), rumah.length);
  const atap = banyak(new ConeGeometry(2.25, 1.15, 4), polos("#ffffff"), rumah.length, (i) => rumah[i]!.atap);
  const pintu = banyak(new BoxGeometry(2.66, 1.0, 0.55), polos(WARNA.tinta), rumah.length);
  const pohon = Array.from({ length: 30 }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (6.2 + acak() * 9),
    dasar: acak() * 66,
    skala: 0.7 + acak() * 0.7,
  }));
  const batang = banyak(new CylinderGeometry(0.13, 0.19, 1.6, 6), polos(TURUNAN.goniGelap), pohon.length);
  const tajuk = banyak(new SphereGeometry(1, 10, 8), polos("#ffffff"), pohon.length, (i) =>
    i % 3 ? TURUNAN.rumputGelap : "#316D2C",
  );

  const tanaman = buatTanaman(adegan);
  let tingkat = 0;

  const geser = (jarak: number, waktu: number, meriah: boolean, diam: boolean) => {
    // Alasnya melompat per ubin, sehingga teksturnya diam di tanah dan terlihat terlewati.
    alas.position.z = -Math.floor(jarak / UBIN) * UBIN;
    tanaman.geser(jarak);
    lintang.forEach((m, i) => (m.position.z = ulang(i * 5, 60, jarak)));
    for (let i = 0; i < tonggak.count; i++) taruh(tonggak, i, (i % 2 ? 1 : -1) * TEPI, 0.31, ulang(Math.floor(i / 2) * 2, 60, jarak));

    const kibar = diam ? 0 : meriah ? 0.55 : 0.16;
    for (let i = 0; i < JUMLAH_UMBUL; i++) {
      const sisi = i % 2 ? 1 : -1;
      const x = sisi * (TEPI + 0.75);
      const z = ulang(Math.floor(i / 2) * 5.5 + 1, 66, jarak);
      taruh(tiang, i, x, 1.7, z);
      const goyang = Math.sin(waktu * (meriah ? 9 : 3.2) + i) * kibar;
      // Kainnya menjulur ke sisi luar lintasan.
      taruh(umbul, i, x, 3.38, z, (sisi > 0 ? 0 : Math.PI) + goyang);
    }

    for (let u = 0; u < UNTAIAN; u++) {
      const z = ulang(u * 12 + 8, 72, jarak);
      for (const [j, sisi] of [-1, 1].entries()) taruh(tiangUntai, u * 2 + j, sisi * (TEPI + 0.95), 1.95, z);
      for (let i = 0; i < PER_UNTAI; i++) {
        const b = (i + 0.5) / PER_UNTAI; // 0 di tiang kiri, 1 di tiang kanan
        const x = (b * 2 - 1) * (TEPI + 0.95);
        const y = 3.9 - Math.sin(b * Math.PI) * 0.42;
        const lereng = Math.atan((-Math.cos(b * Math.PI) * Math.PI * 0.42) / ((TEPI + 0.95) * 2));
        const n = u * PER_UNTAI + i;
        taruh(tali, n, x, y, z, 0, 1, lereng);
        taruh(bendera, n, x, y - 0.01, z, diam ? 0 : Math.sin(waktu * 3 + n) * kibar, 1, lereng);
      }
    }

    penonton.forEach((p, i) => {
      // Saat grafis dihemat, separuh penonton tidak digambar.
      const skala = tingkat >= 2 && i % 4 >= 2 ? 0 : p.tinggi;
      const z = ulang(p.dasar, 64, jarak);
      const lonjak = diam ? 0 : Math.abs(Math.sin(waktu * (meriah ? 9 : 5) + p.fase)) * (meriah ? 0.16 : 0.05);
      taruh(badan, i, p.x, 0.42 * p.tinggi + lonjak, z, 0, skala);
      taruh(kepala, i, p.x, 1.0 * p.tinggi + lonjak, z, 0, skala);
      taruh(rambut, i, p.x, 1.02 * p.tinggi + lonjak, z, 0, skala);
      // Sebagian mengangkat tangan; semuanya saat ada yang finis.
      const angkat = meriah || i % 3 === 0;
      for (const [j, sisi] of [-1, 1].entries()) {
        const sudut = angkat ? -sisi * (0.45 + (diam ? 0 : Math.sin(waktu * 8 + p.fase) * 0.25)) : sisi * 0.25;
        taruh(lengan, i * 2 + j, p.x + sisi * 0.23 * p.tinggi, (angkat ? 0.9 : 0.55) * p.tinggi + lonjak, z, 0, skala, sudut);
      }
    });

    rumah.forEach((r, i) => {
      const z = ulang(r.dasar, 66, jarak);
      taruh(dinding, i, r.x, 0.85, z, r.putar);
      taruh(atap, i, r.x, 2.27, z, r.putar + Math.PI / 4);
      taruh(pintu, i, r.x, 0.5, z, r.putar);
    });
    pohon.forEach((p, i) => {
      const z = ulang(p.dasar, 66, jarak);
      taruh(batang, i, p.x, 0.8 * p.skala, z, 0, p.skala);
      taruh(tajuk, i, p.x, 2.1 * p.skala, z, 0, p.skala);
    });

    for (const m of [tonggak, tiang, umbul, bendera, tali, tiangUntai, badan, kepala, rambut, lengan, dinding, atap, pintu, batang, tajuk]) {
      m.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    geser,
    mutu(n) {
      tingkat = n;
      tanaman.mutu(n);
    },
  };
}
