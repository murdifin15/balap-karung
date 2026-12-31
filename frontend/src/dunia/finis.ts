// Garis start, garis finis, spanduk, dan tali finis.
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  RepeatWrapping,
  NearestFilter,
  type Scene,
  SRGBColorSpace,
} from "three";
import { bahanPbr, bambu, berulang } from "./bahan.ts";
import { LEBAR_JALUR, WARNA } from "./warna.ts";

function gambar(lebar: number, tinggi: number, isi: (c: CanvasRenderingContext2D) => void): CanvasTexture {
  const k = document.createElement("canvas");
  k.width = lebar;
  k.height = tinggi;
  isi(k.getContext("2d")!);
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Mengembalikan fungsi yang menerima detik sejak tali finis putus (null: masih utuh). */
export function buatFinis(adegan: Scene, panjang: number): (sejakPutus: number | null, diam: boolean) => void {
  const lebar = LEBAR_JALUR * 4;
  const rebah = (m: Mesh, z: number) => {
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.008, z);
    m.receiveShadow = true;
    adegan.add(m);
  };

  rebah(new Mesh(new PlaneGeometry(lebar, 0.16), new MeshLambertMaterial({ color: WARNA.kapur })), 0);

  const kotak = gambar(2, 2, (c) => {
    c.fillStyle = WARNA.kapur;
    c.fillRect(0, 0, 2, 2);
    c.fillStyle = WARNA.tinta;
    c.fillRect(0, 0, 1, 1);
    c.fillRect(1, 1, 1, 1);
  });
  kotak.wrapS = kotak.wrapT = RepeatWrapping;
  kotak.magFilter = NearestFilter;
  kotak.repeat.set(12, 1);
  rebah(new Mesh(new PlaneGeometry(lebar, 0.4), new MeshLambertMaterial({ map: kotak })), -panjang);

  const bahanTiang = bahanPbr({ color: WARNA.goni, ...berulang(bambu(), 1, 7) });
  for (const sisi of [-1, 1]) {
    const tiang = new Mesh(new CylinderGeometry(0.08, 0.1, 3.7, 10), bahanTiang);
    tiang.position.set(sisi * (lebar / 2 + 0.2), 1.85, -panjang);
    tiang.castShadow = true;
    adegan.add(tiang);
  }

  const spanduk = gambar(1024, 160, (c) => {
    c.fillStyle = WARNA.merah;
    c.fillRect(0, 0, 1024, 160);
    c.fillStyle = WARNA.kapur;
    c.font = "900 120px 'Big Shoulders Stencil Variable', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("FINIS", 512, 86);
  });
  const kain = new Mesh(new PlaneGeometry(lebar + 0.4, 0.8), new MeshBasicMaterial({ map: spanduk, side: DoubleSide }));
  kain.position.set(0, 3.15, -panjang);
  adegan.add(kain);

  // Tali finis dua potong, masing-masing bertumpu di tiangnya, supaya bisa putus di tengah.
  const separuh = lebar / 2 + 0.2;
  const potong = [-1, 1].map((sisi) => {
    const tumpu = new Group();
    tumpu.position.set(sisi * separuh, 0.62, -panjang);
    const tali = new Mesh(new BoxGeometry(separuh, 0.07, 0.02), new MeshBasicMaterial({ color: WARNA.merah }));
    tali.position.x = (-sisi * separuh) / 2;
    tumpu.add(tali);
    adegan.add(tumpu);
    return { tumpu, sisi };
  });

  return (sejakPutus, diam) => {
    for (const { tumpu, sisi } of potong) {
      tumpu.visible = !(diam && sejakPutus !== null);
      const t = diam || sejakPutus === null ? 0 : Math.max(sejakPutus, 0);
      // Ujungnya terlempar ke depan, lalu jatuh dan berayun pelan di tiang.
      tumpu.rotation.z = sisi * Math.min(t * 6, 1) * (1.0 + Math.sin(t * 9) * 0.35 * Math.exp(-t * 2.5));
      tumpu.rotation.y = -sisi * Math.sin(Math.min(t * 3, Math.PI)) * 0.8;
    }
  };
}
