// Garis start, tempat oper, garis finis sepeda, dan gawang kerupuk berspanduk FINIS.
import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NearestFilter,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  type Scene,
} from "three";
import { bahanPbr, bambu, berulang } from "./bahan.ts";
import { KERUPUK_Z, TINGGI_GAWANG } from "./kerupuk3d.ts";
import { FINIS_SEPEDA, GARIS_KARUNG, START_SEPEDA } from "./lintasan.ts";
import { LEBAR_JALUR, WARNA } from "./warna.ts";

const LEBAR = LEBAR_JALUR * 4;

function gambar(lebar: number, tinggi: number, isi: (c: CanvasRenderingContext2D) => void): CanvasTexture {
  const k = document.createElement("canvas");
  k.width = lebar;
  k.height = tinggi;
  isi(k.getContext("2d")!);
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function buatLintasan(adegan: Scene): void {
  const kapur = new MeshLambertMaterial({ color: WARNA.kapur });
  const rebah = (m: Mesh, jarak: number, y = 0.008) => {
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, y, -jarak);
    m.receiveShadow = true;
    adegan.add(m);
  };
  const garis = (jarak: number) => rebah(new Mesh(new PlaneGeometry(LEBAR, 0.16), kapur), jarak);
  garis(0);
  garis(GARIS_KARUNG);
  garis(START_SEPEDA);

  const kotak = gambar(2, 2, (c) => {
    c.fillStyle = WARNA.kapur;
    c.fillRect(0, 0, 2, 2);
    c.fillStyle = WARNA.tinta;
    c.fillRect(0, 0, 1, 1);
    c.fillRect(1, 1, 1, 1);
  });
  kotak.wrapS = kotak.wrapT = RepeatWrapping;
  kotak.magFilter = NearestFilter;
  kotak.repeat.set(15, 1);
  rebah(new Mesh(new PlaneGeometry(LEBAR, 0.4), new MeshLambertMaterial({ map: kotak })), FINIS_SEPEDA);

  // Bendera kecil di tepi tiap tempat oper.
  const tiangKecil = new CylinderGeometry(0.03, 0.035, 1.2, 8);
  const segitiga = new ConeGeometry(0.16, 0.34, 3);
  const goni = new MeshLambertMaterial({ color: WARNA.goni });
  const merah = new MeshLambertMaterial({ color: WARNA.merah });
  for (const jarak of [GARIS_KARUNG, START_SEPEDA]) {
    for (const sisi of [-1, 1]) {
      const tiang = new Mesh(tiangKecil, goni);
      tiang.position.set(sisi * (LEBAR / 2 + 0.15), 0.6, -jarak);
      const bendera = new Mesh(segitiga, merah);
      bendera.position.set(sisi * (LEBAR / 2 + 0.15) - sisi * 0.16, 1.08, -jarak);
      bendera.rotation.z = sisi * (Math.PI / 2);
      bendera.scale.z = 0.12;
      adegan.add(tiang, bendera);
    }
  }

  // Gawang bambu: dua tiang dan satu palang tempat kerupuk digantung.
  const bahanBambu = bahanPbr({ color: WARNA.goni, ...berulang(bambu(), 1, 7) });
  for (const sisi of [-1, 1]) {
    const tiang = new Mesh(new CylinderGeometry(0.08, 0.1, 3.7, 10), bahanBambu);
    tiang.position.set(sisi * (LEBAR / 2 + 0.2), 1.85, KERUPUK_Z);
    tiang.castShadow = true;
    adegan.add(tiang);
  }
  const palang = new Mesh(new CylinderGeometry(0.04, 0.04, LEBAR + 0.5, 10), bahanBambu);
  palang.rotation.z = Math.PI / 2;
  palang.position.set(0, TINGGI_GAWANG, KERUPUK_Z);
  adegan.add(palang);

  const spanduk = gambar(1024, 160, (c) => {
    c.fillStyle = WARNA.merah;
    c.fillRect(0, 0, 1024, 160);
    c.fillStyle = WARNA.kapur;
    c.font = "900 120px 'Big Shoulders Stencil Variable', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("FINIS", 512, 86);
  });
  // Dua lembar saling membelakangi, supaya tulisannya tidak terbalik dari sisi mana pun.
  const bahanSpanduk = new MeshBasicMaterial({ map: spanduk });
  for (const balik of [0, Math.PI]) {
    const kain = new Mesh(new PlaneGeometry(LEBAR + 0.4, 0.72), bahanSpanduk);
    kain.position.set(0, TINGGI_GAWANG + 0.55, KERUPUK_Z + (balik ? -0.01 : 0.01));
    kain.rotation.y = balik;
    adegan.add(kain);
  }
  const ikat = new BoxGeometry(0.02, 0.22, 0.02);
  const tinta = new MeshBasicMaterial({ color: WARNA.tinta });
  for (const x of [-LEBAR / 2, -LEBAR / 6, LEBAR / 6, LEBAR / 2]) {
    const tali = new Mesh(ikat, tinta);
    tali.position.set(x, TINGGI_GAWANG + 0.11, KERUPUK_Z);
    adegan.add(tali);
  }
}
