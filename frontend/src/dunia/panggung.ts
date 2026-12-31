// Panggung 3D: penggambar, cahaya, dan kamera.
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
import type { Pose } from "./kamera.ts";
import { TURUNAN, WARNA } from "./warna.ts";

export interface Panggung {
  adegan: Scene;
  /** `x` dan `jarak`: tempat yang disinari matahari (dan diberi bayangan). */
  pandang(pose: Pose, x: number, jarak: number): void;
  gambar(): void;
  /** 0 penuh, 1 ketajaman dikurangi, 2 tanpa bayangan dan tanpa PBR. */
  mutu(tingkat: number): void;
  /** Angka kerja kartu grafis pada gambar terakhir, untuk pemeriksaan. */
  beban(): { panggilan: number; segitiga: number };
  /** Hanya untuk mengambil gambar sampul. */
  kamera: PerspectiveCamera;
}

export function buatPanggung(kanvas: HTMLCanvasElement): Panggung {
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

  return {
    adegan,
    pandang(pose, x, jarak) {
      kamera.position.copy(pose.posisi);
      kamera.lookAt(pose.lihat);
      if (Math.abs(kamera.fov - pose.fov) > 0.01) {
        kamera.fov = pose.fov;
        kamera.updateProjectionMatrix();
      }
      matahari.position.set(x + 3, 7, -jarak + 2);
      matahari.target.position.set(x, 0, -jarak - 1.5);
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
