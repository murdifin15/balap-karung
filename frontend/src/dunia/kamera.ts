// Letak kamera untuk tiap bagian, dan perpindahan di antaranya saat oper.
import { Spherical, Vector3 } from "three";
import { POS_KERUPUK } from "./lintasan.ts";
import { MULUT_Y } from "./kerupuk3d.ts";

export interface Pose {
  posisi: Vector3;
  lihat: Vector3;
  fov: number;
}

const pose = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov: number): Pose => ({
  posisi: new Vector3(px, py, pz),
  lihat: new Vector3(lx, ly, lz),
  fov,
});

/** Di belakang pelari karung. `angkat` tinggi lompatan, `tengadah` 0..1. */
export const poseKarung = (x: number, jarak: number, angkat: number, fov: number): Pose =>
  pose(x * 0.6, 2.75 + angkat, -jarak + 3.3, x * 0.75, 0.55 + angkat * 0.5, -jarak - 2.8, fov);

/** Di belakang sepeda, lebih tinggi sedikit. `sisi` geseran dari tengah jalur, meter. */
export const poseSepeda = (x: number, sisi: number, jarak: number, fov: number): Pose =>
  pose(x * 0.6 + (x * 0.4 + sisi) * 0.6, 2.7, -jarak + 3, x * 0.75 + (x * 0.25 + sisi) * 0.4, -0.2, -jarak - 3.8, fov);

/** Di depan samping pemakan, menoleh ke belakang. */
export const poseKerupuk = (x: number): Pose =>
  pose(x + 0.24, 1.66, -(POS_KERUPUK + 1.95), x, MULUT_Y - 0.02, -POS_KERUPUK, 37);

/** Mundur dan naik, supaya spanduk FINIS dan penonton terlihat. */
export const poseFinis = (x: number): Pose =>
  pose(x + 1.3, 2.1, -(POS_KERUPUK + 5.6), x, 1.9, -POS_KERUPUK, 52);

const SATU_PUTARAN = Math.PI * 2;

/** Campuran dua letak kamera. Kamera berputar mengelilingi yang dilihat, bukan menembusnya. */
export function campur(a: Pose, b: Pose, t: number): Pose {
  const halus = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const sa = new Spherical().setFromVector3(a.posisi.clone().sub(a.lihat));
  const sb = new Spherical().setFromVector3(b.posisi.clone().sub(b.lihat));
  const putar = ((((sb.theta - sa.theta + Math.PI) % SATU_PUTARAN) + SATU_PUTARAN) % SATU_PUTARAN) - Math.PI;
  // Saat berputar jauh, jaraknya dipendekkan di tengah jalan supaya tidak melewati tiang
  // gawang, dan kamera sedikit naik supaya tidak menabrak orang di jalur sebelah.
  const tengah = Math.sin(Math.PI * halus) * (Math.abs(putar) / Math.PI);
  const jauh = (sa.radius + (sb.radius - sa.radius) * halus) * (1 - 0.5 * tengah);
  const bola = new Spherical(
    Math.max(jauh, Math.min(sa.radius, sb.radius)),
    sa.phi + (sb.phi - sa.phi) * halus,
    sa.theta + putar * halus,
  );
  const lihat = a.lihat.clone().lerp(b.lihat, halus);
  const posisi = new Vector3().setFromSpherical(bola).add(lihat);
  posisi.y += tengah * 1.1; // melihat dari atas kepala orang di jalur sebelah
  return { posisi, lihat, fov: a.fov + (b.fov - a.fov) * halus };
}
