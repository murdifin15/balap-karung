// Panggung 3D: penggambar, cahaya, dan kamera di belakang pelari.
import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { hematkanBahan } from "./bahan.ts";
import { JALUR_PEMAIN, jalurX, TURUNAN, WARNA } from "./warna.ts";

export interface Panggung {
  adegan: Scene;
  ikuti(jarak: number, angkat: number, selang: number, irama: number, sejakJatuh: number, usai: boolean): void;
  lompatKe(jarak: number): void;
  gambar(): void;
  /** 0 penuh, 1 ketajaman dikurangi, 2 tanpa bayangan dan tanpa PBR. */
  mutu(tingkat: number): void;
  /** Angka kerja kartu grafis pada gambar terakhir, untuk pemeriksaan. */
  beban(): { panggilan: number; segitiga: number };
  /** Hanya untuk mengambil gambar sampul. */
  kamera: PerspectiveCamera;
}

export function buatPanggung(kanvas: HTMLCanvasElement, gerakDikurangi: () => boolean): Panggung {
  const penggambar = new WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: "high-performance" });
  penggambar.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  penggambar.shadowMap.enabled = true;
  penggambar.shadowMap.type = PCFShadowMap;

  const adegan = new Scene();
  adegan.background = new Color(WARNA.langit);
  adegan.fog = new Fog(WARNA.langit, 22, 55);

  const kamera = new PerspectiveCamera(55, 16 / 9, 0.1, 80);

  adegan.add(new HemisphereLight(WARNA.kapur, TURUNAN.rumputGelap, 1.5));
  const matahari = new DirectionalLight("#FFF4DC", 2.2);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(1024, 1024);
  matahari.shadow.camera.left = matahari.shadow.camera.bottom = -7;
  matahari.shadow.camera.right = matahari.shadow.camera.top = 7;
  adegan.add(matahari, matahari.target);

  const ukur = () => {
    penggambar.setSize(kanvas.clientWidth, kanvas.clientHeight, false);
    kamera.aspect = kanvas.clientWidth / Math.max(kanvas.clientHeight, 1);
    kamera.updateProjectionMatrix();
  };
  new ResizeObserver(ukur).observe(kanvas);
  ukur();

  const x = jalurX(JALUR_PEMAIN);
  let jarakKamera = 0;
  let tengadah = 0;

  return {
    adegan,
    ikuti(jarak, angkat, selang, irama, sejakJatuh, usai) {
      // Sesudah finis pandangan sedikit naik, supaya spanduk FINIS dan untaian bendera terlihat.
      tengadah += ((usai ? 1 : 0) - tengadah) * (1 - Math.exp(-selang * 4));
      // Irama tinggi: sudut pandang melebar, sehingga tanah terasa lewat lebih cepat.
      const lebar = gerakDikurangi() ? 55 : 55 + irama * 2.6;
      if (Math.abs(kamera.fov - lebar) > 0.01) {
        kamera.fov += (lebar - kamera.fov) * (1 - Math.exp(-selang * 5));
        kamera.updateProjectionMatrix();
      }
      // Penghalusan yang tidak bergantung pada jumlah gambar per detik.
      jarakKamera += (jarak - jarakKamera) * (1 - Math.exp(-selang * 14));
      const ayun = gerakDikurangi() ? 0 : angkat * 0.25;
      const sentak = !gerakDikurangi() && sejakJatuh < 0.35 ? Math.sin(sejakJatuh * 60) * (0.35 - sejakJatuh) * 0.25 : 0;
      kamera.position.set(x * 0.6 + sentak, 2.75 + ayun + sentak * 0.6, -jarakKamera + 3.3);
      kamera.lookAt(x * 0.75, 0.55 + ayun * 0.5 + tengadah * 1.05, -jarakKamera - 2.8);
      matahari.position.set(x + 3, 7, -jarakKamera + 2);
      matahari.target.position.set(x, 0, -jarakKamera - 1.5);
    },
    lompatKe(jarak) {
      tengadah = 0;
      jarakKamera = jarak;
    },
    gambar: () => penggambar.render(adegan, kamera),
    beban: () => ({ panggilan: penggambar.info.render.calls, segitiga: penggambar.info.render.triangles }),
    kamera,
    mutu(tingkat) {
      penggambar.setPixelRatio(tingkat >= 1 ? 1 : Math.min(window.devicePixelRatio, 1.5));
      matahari.castShadow = tingkat < 2;
      hematkanBahan(adegan, tingkat >= 2);
      ukur();
    },
  };
}
