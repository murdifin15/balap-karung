// Pelari bentuk sederhana yang dibuat lewat kode, dilihat dari belakang.
import {
  CanvasTexture,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from "three";
import { anyaman, bahanPbr, berulang } from "./bahan.ts";
import { letakSiku } from "./sendi.ts";
import { BAHU, bahanBadan, batangTubuh, kepala, kuncir, LENGAN_ATAS, LENGAN_BAWAH, lenganAtas, lenganBawah, TINGGI_LEHER } from "./tubuh.ts";
import { TURUNAN, WARNA } from "./warna.ts";

/** Sikap badan pada satu saat; semuanya 0 sampai 1 kecuali tinggi lompatan dan waktu. */
export interface Sikap {
  angkat: number; // tinggi lompatan, meter
  gepeng: number; // karung menyentuh tanah
  jongkok: number; // lutut menekuk: saat mendarat dan saat menolak
  angguk: number; // kepala menyusul badan sesaat kemudian
  rebah: number; // jatuh
  waktu: number;
}

export interface Pelari3D {
  benda: Group;
  atur(sikap: Sikap): void;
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

export interface Rupa {
  nama: string;
  nomor: number;
  cap: string[];
  baju: string;
  ikat: [string, string];
  caping?: boolean;
  /** Warna rambut; hitam bila tidak disebut. */
  rambut?: string;
  kuncir?: boolean;
}

/** Papan nama kecil di atas kepala, supaya peserta tidak hanya dibedakan lewat warna. */
export function papanNama(nama: string, pemain: boolean): Sprite {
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

const PINGGANG = 0.62;
const TINGGI_KARUNG = 0.72;

export function buatPelari(rupa: Rupa): Pelari3D {
  const badan = new Group();

  // Bibir karungnya digulung; gambarnya tetap dihitung sampai titik ke-8, yaitu bibir bawah.
  const bentuk = [
    [0, 0.0], [0.17, 0.0], [0.25, 0.05], [0.285, 0.18], [0.27, 0.34], [0.245, 0.5], [0.255, 0.64], [0.29, TINGGI_KARUNG],
    [0.308, 0.735], [0.296, 0.755], [0.272, 0.742],
  ].map(([r, y]) => new Vector2(r, y));
  // Mulai dari sisi depan, supaya tengah gambar jatuh di sisi belakang karung.
  const kain = new LatheGeometry(bentuk, 48, Math.PI);
  const titik = kain.attributes.position!;
  const uv = kain.attributes.uv!;
  for (let i = 0; i < titik.count; i++) {
    const baris = i % bentuk.length;
    uv.setY(i, Math.min(baris, 7) / 7);
    // Lipatan kain, makin dalam mendekati bibir yang digenggam.
    const sudut = Math.atan2(titik.getX(i), titik.getZ(i));
    const lipat = 1 + Math.sin(sudut * 9 + titik.getY(i) * 14) * 0.035 * Math.min(baris / 7, 1) ** 2;
    titik.setX(i, titik.getX(i) * lipat);
    titik.setZ(i, titik.getZ(i) * lipat);
  }
  kain.computeVertexNormals();
  // Cetakan stensil tetap satu per karung; tonjolan anyamannya diulang mengelilinginya.
  const tenun = berulang(anyaman(), 10, 5);
  const karung = new Mesh(
    kain,
    // Tonjolannya lemah saja, supaya nomor dan cap stensil tetap terbaca.
    bahanPbr({ map: teksturGoni(rupa.nomor, rupa.cap), normalMap: tenun.normalMap, normalScale: new Vector2(0.3, 0.3), roughness: 0.95, side: DoubleSide }),
  );

  const warnaRambut = rupa.rambut ?? "#14213F";
  const pinggang = new Group();
  const batang = new Mesh(batangTubuh(rupa.baju, rupa.ikat[0]), bahanBadan);
  const leher = new Group();
  leher.position.y = TINGGI_LEHER;
  leher.add(
    new Mesh(kepala({ kulit: TURUNAN.kulit, rambut: warnaRambut, ikat: rupa.ikat, caping: rupa.caping ? WARNA.goni : undefined }), bahanBadan),
  );
  pinggang.add(batang, leher);

  // Ujung ikat kepala yang berkibar, dan kuncir.
  const ujung = rupa.ikat.map((warna, i) => {
    const pangkal = new Group();
    const pita = new Mesh(new PlaneGeometry(0.038, 0.2), new MeshLambertMaterial({ color: warna, side: DoubleSide }));
    pita.position.y = -0.1;
    pangkal.add(pita);
    pangkal.position.set(i ? 0.03 : -0.03, 0.17, 0.15);
    pangkal.rotation.z = i ? 0.35 : -0.35;
    leher.add(pangkal);
    return pangkal;
  });
  const ekor = rupa.kuncir ? new Mesh(kuncir(warnaRambut, rupa.ikat[0]), bahanBadan) : null;
  if (ekor) {
    ekor.position.set(0, 0.13, 0.15);
    leher.add(ekor);
  }

  const lengan = [-1, 1].map((sisi) => {
    const atas = new Mesh(lenganAtas(rupa.baju, TURUNAN.kulit), bahanBadan);
    const bawah = new Mesh(lenganBawah(TURUNAN.kulit, sisi), bahanBadan);
    badan.add(atas, bawah);
    return { sisi, atas, bawah };
  });

  badan.add(karung, pinggang);
  badan.traverse((o) => {
    if (o instanceof Mesh) o.castShadow = true;
  });

  const benda = new Group(); // titik putarnya di kaki karung
  const nama = papanNama(rupa.nama, rupa.nomor === 1);
  benda.add(badan, nama);

  const BAWAH = new Vector3(0, -1, 0);
  const bahu = new Vector3();
  const tangan = new Vector3();
  const arah = new Vector3();

  return {
    benda,
    tampilNama: (ya) => (nama.visible = ya),
    atur({ angkat, gepeng, jongkok, angguk, rebah, waktu }) {
      const diUdara = Math.min(angkat / 0.38, 1);
      const napas = Math.sin(waktu * 2.6 + rupa.nomor);
      badan.position.y = angkat + rebah * 0.2;
      badan.rotation.x = -rebah * 1.4; // terjerembap ke depan
      nama.position.y = 1.72 + angkat - rebah * 0.9;

      // Karung melar ditarik ke atas saat melayang, dan gepeng saat menyentuh tanah.
      const tinggi = 1 - gepeng * 0.14 + diUdara * 0.05;
      karung.scale.set(1 + gepeng * 0.12, tinggi, 1 + gepeng * 0.12);

      // Lutut menekuk terlihat dari pinggang yang turun dan badan yang condong ke depan.
      pinggang.position.set(0, PINGGANG - jongkok * 0.1 + diUdara * 0.02, -jongkok * 0.03);
      pinggang.rotation.x = -0.1 - jongkok * 0.34 + diUdara * 0.14;
      batang.scale.set(1 + napas * 0.012, 1, 1 + napas * 0.02);
      // Kepala tetap memandang ke depan, lalu mengangguk menyusul badan.
      leher.rotation.x = -pinggang.rotation.x * 0.7 - angguk * 0.22 - rebah * 0.3;
      leher.rotation.y = Math.sin(waktu * 0.7 + rupa.nomor * 2) * 0.16 * (1 - diUdara);

      pinggang.updateMatrix();
      for (const { sisi, atas, bawah } of lengan) {
        bahu.set(sisi * BAHU.x, BAHU.y, 0).applyMatrix4(pinggang.matrix);
        // Tangan menggenggam bibir karung; saat jatuh dilepas dan menjulur ke depan.
        tangan.set(sisi * 0.3, TINGGI_KARUNG * tinggi + 0.025, -0.03);
        tangan.lerp(arah.set(sisi * 0.2, 0.86, -0.44), rebah);
        const siku = letakSiku(bahu, tangan, LENGAN_ATAS, LENGAN_BAWAH, arah.set(sisi, -0.1, 0.55));
        atas.position.copy(bahu);
        atas.quaternion.setFromUnitVectors(BAWAH, arah.copy(siku).sub(bahu).normalize());
        bawah.position.copy(siku);
        bawah.quaternion.setFromUnitVectors(BAWAH, arah.copy(tangan).sub(siku).normalize());
      }

      for (const [i, pangkal] of ujung.entries()) {
        pangkal.rotation.x = -0.25 - angkat * 1.8 + Math.sin(waktu * 9 + i * 2) * 0.12;
      }
      if (ekor) ekor.rotation.x = -0.2 - angkat * 1.4 + angguk * 0.5 + Math.sin(waktu * 6) * 0.06;
    },
  };
}
