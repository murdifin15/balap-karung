// Pelari bentuk sederhana yang dibuat lewat kode, dilihat dari belakang.
import {
  CanvasTexture,
  CapsuleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  ConeGeometry,
  Vector2,
  Vector3,
} from "three";
import { anyaman, bahanPbr, berulang } from "./bahan.ts";
import { TURUNAN, WARNA } from "./warna.ts";

export interface Pelari3D {
  benda: Group;
  /** angkat: tinggi lompatan; gepeng: 0 sampai 1 saat menyentuh tanah; rebah: 0 sampai 1 saat jatuh. */
  atur(angkat: number, gepeng: number, rebah: number, waktu: number): void;
  /** Papan nama disembunyikan saat pelari sangat dekat kamera, supaya tidak jadi raksasa. */
  tampilNama(ya: boolean): void;
}

function teksturGoni(nomor: number, cap: string[]): CanvasTexture {
  const k = document.createElement("canvas");
  k.width = 512;
  k.height = 256;
  const c = k.getContext("2d")!;
  c.fillStyle = WARNA.goni;
  c.fillRect(0, 0, k.width, k.height);
  // Anyaman goni.
  c.strokeStyle = TURUNAN.goniGelap;
  c.globalAlpha = 0.3;
  for (let y = 0; y < k.height; y += 6) c.strokeRect(-2, y, k.width + 4, 0.5);
  for (let x = 0; x < k.width; x += 6) c.strokeRect(x, -2, 0.5, k.height + 4);
  c.globalAlpha = 1;
  // Cetakan stensil di tengah gambar, yaitu di sisi belakang karung.
  c.fillStyle = WARNA.tinta;
  c.textAlign = "center";
  c.textBaseline = "middle";
  // Tinggi gambar mengikuti titik-titik bentuk karung, jadi seperempat terbawah
  // tersembunyi di lengkungan alas. Cetakan ditaruh di atas itu.
  c.font = "900 92px 'Big Shoulders Stencil Variable', sans-serif";
  c.fillText(String(nomor), 256, 60);
  c.font = "800 40px 'Big Shoulders Stencil Variable', sans-serif";
  cap.forEach((kata, i) => c.fillText(kata, 256, 120 + i * 38));
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Kapsul yang membentang dari titik a ke titik b, untuk lengan. */
function ruas(a: Vector3, b: Vector3, tebal: number, bahan: MeshLambertMaterial): Mesh {
  const arah = b.clone().sub(a);
  const m = new Mesh(new CapsuleGeometry(tebal, arah.length(), 4, 8), bahan);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), arah.normalize());
  return m;
}

export interface Rupa {
  nama: string;
  nomor: number;
  cap: string[];
  baju: string;
  ikat: [string, string];
  caping?: boolean;
}

/** Papan nama kecil di atas kepala, supaya peserta tidak hanya dibedakan lewat warna. */
function papanNama(nama: string, pemain: boolean): Sprite {
  const k = document.createElement("canvas");
  k.width = 256;
  k.height = 72;
  const c = k.getContext("2d")!;
  c.fillStyle = pemain ? WARNA.tinta : WARNA.kapur;
  c.strokeStyle = pemain ? WARNA.kapur : WARNA.tinta;
  c.lineWidth = 6;
  c.font = "700 38px 'Atkinson Hyperlegible Next Variable', sans-serif";
  const lebar = Math.min(c.measureText(nama).width + 36, 250);
  c.fillRect((256 - lebar) / 2, 6, lebar, 60);
  c.strokeRect((256 - lebar) / 2, 6, lebar, 60);
  c.fillStyle = pemain ? WARNA.kapur : WARNA.tinta;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(nama, 128, 38);
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  const s = new Sprite(new SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(0.78, 0.22, 1);
  return s;
}

export function buatPelari(rupa: Rupa): Pelari3D {
  const kulit = new MeshLambertMaterial({ color: TURUNAN.kulit });
  const baju = new MeshLambertMaterial({ color: rupa.baju });
  const merah = new MeshLambertMaterial({ color: rupa.ikat[0] });
  const putih = new MeshLambertMaterial({ color: rupa.ikat[1] });
  const rambut = new MeshLambertMaterial({ color: "#14213F" });

  const badan = new Group();

  const bentuk = [
    [0, 0.0], [0.17, 0.0], [0.25, 0.05], [0.285, 0.18], [0.27, 0.34], [0.245, 0.5], [0.255, 0.64], [0.29, 0.72],
  ].map(([r, y]) => new Vector2(r, y));
  // Cetakan stensil tetap satu per karung; tonjolan anyamannya diulang mengelilinginya.
  const tenun = berulang(anyaman(), 10, 5);
  // Mulai dari sisi depan, supaya tengah gambar jatuh di sisi belakang karung.
  const karung = new Mesh(
    new LatheGeometry(bentuk, 40, Math.PI),
    // Tonjolannya lemah saja, supaya nomor dan cap stensil tetap terbaca.
    bahanPbr({ map: teksturGoni(rupa.nomor, rupa.cap), normalMap: tenun.normalMap, normalScale: new Vector2(0.3, 0.3), roughness: 0.95, side: DoubleSide }),
  );

  const torso = new Mesh(new CapsuleGeometry(0.17, 0.26, 6, 16), baju);
  torso.position.y = 0.84;
  const leher = new Mesh(new CylinderGeometry(0.06, 0.07, 0.1, 10), kulit);
  leher.position.y = 1.12;
  const kepala = new Mesh(new SphereGeometry(0.155, 20, 16), kulit);
  kepala.position.y = 1.27;
  const ubun = new Mesh(new SphereGeometry(0.165, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), rambut);
  ubun.position.y = 1.275;
  ubun.rotation.x = 0.35;

  // Ikat kepala merah putih, dengan ujung berkibar di belakang.
  const ikatMerah = new Mesh(new CylinderGeometry(0.17, 0.17, 0.035, 24, 1, true), merah);
  ikatMerah.position.y = 1.325;
  const ikatPutih = new Mesh(new CylinderGeometry(0.17, 0.17, 0.035, 24, 1, true), putih);
  ikatPutih.position.y = 1.29;
  const ujung = [merah, putih].map((bahan, i) => {
    const pangkal = new Group();
    const pita = new Mesh(new PlaneGeometry(0.05, 0.24), bahan.clone());
    (pita.material as MeshLambertMaterial).side = DoubleSide;
    pita.position.y = -0.12;
    pangkal.add(pita);
    pangkal.position.set(i ? 0.035 : -0.035, 1.3, 0.17);
    pangkal.rotation.z = i ? 0.35 : -0.35;
    badan.add(pangkal);
    return pangkal;
  });

  for (const s of [-1, 1]) {
    const bahu = new Vector3(s * 0.19, 1.02, 0);
    const siku = new Vector3(s * 0.34, 0.83, 0.02);
    const tangan = new Vector3(s * 0.27, 0.72, -0.04);
    const telapak = new Mesh(new SphereGeometry(0.055, 10, 8), kulit);
    telapak.position.copy(tangan);
    badan.add(ruas(bahu, siku, 0.055, baju), ruas(siku, tangan, 0.045, kulit), telapak);
  }

  badan.add(karung, torso, leher, kepala, ubun, ikatMerah, ikatPutih);
  if (rupa.caping) {
    const caping = new Mesh(new ConeGeometry(0.3, 0.16, 24), new MeshLambertMaterial({ color: WARNA.goni }));
    caping.position.y = 1.45;
    badan.add(caping);
  }
  badan.traverse((o) => {
    if (o instanceof Mesh) o.castShadow = true;
  });

  const benda = new Group(); // titik putarnya di kaki karung
  const nama = papanNama(rupa.nama, rupa.nomor === 1);
  benda.add(badan, nama);

  return {
    benda,
    tampilNama: (ya) => (nama.visible = ya),
    atur(angkat, gepeng, rebah, waktu) {
      badan.position.y = angkat + rebah * 0.2;
      nama.position.y = 1.72 + angkat - rebah * 0.9;
      badan.scale.set(1 + gepeng * 0.12, 1 - gepeng * 0.14, 1 + gepeng * 0.12);
      badan.rotation.x = -rebah * 1.4; // terjerembap ke depan
      for (const [i, pangkal] of ujung.entries()) {
        pangkal.rotation.x = -0.25 - angkat * 1.8 + Math.sin(waktu * 9 + i * 2) * 0.12;
      }
    },
  };
}
