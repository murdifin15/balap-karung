// Lubang dan genangan di jalur sepeda pemain. Dibedakan lewat bentuk, bukan hanya warna.
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, TorusGeometry, type Material, type BufferGeometry, type Scene } from "three";
import type { Rintangan } from "../aturan/sepeda.ts";
import { POSISI, START_SEPEDA } from "./lintasan.ts";

export function buatRintangan(adegan: Scene, x: number): (daftar: readonly Rintangan[]) => void {
  const kumpulan = new Group();
  adegan.add(kumpulan);

  const lingkaran = new CircleGeometry(0.28, 24);
  const bibir = new TorusGeometry(0.29, 0.06, 8, 24);
  const kilau = new RingGeometry(0.12, 0.165, 24, 1, 0.3, Math.PI * 1.1);
  const gelap = new MeshBasicMaterial({ color: "#2A1C0E" });
  const tanahNaik = new MeshStandardMaterial({ color: "#E3C189", roughness: 1 });
  const air = new MeshStandardMaterial({ color: "#3C7FC4", roughness: 0.08 });
  const putih = new MeshBasicMaterial({ color: "#D6EFFC" });

  const taruh = (g: BufferGeometry, m: Material, px: number, y: number, z: number) => {
    const benda = new Mesh(g, m);
    benda.rotation.x = -Math.PI / 2;
    benda.position.set(px, y, z);
    kumpulan.add(benda);
    return benda;
  };

  return (daftar) => {
    kumpulan.clear();
    for (const r of daftar) {
      const px = x + r.posisi * POSISI;
      const z = -(START_SEPEDA + r.jarak);
      if (r.jenis === "lubang") {
        // Cekungan gelap bertepi tanah.
        taruh(lingkaran, gelap, px, 0.012, z);
        taruh(bibir, tanahNaik, px, 0.012, z);
      } else {
        // Genangan biru mengilap, bentuknya lonjong.
        taruh(lingkaran, air, px, 0.011, z).scale.set(1, 1.8, 1);
        taruh(kilau, putih, px + 0.04, 0.014, z - 0.08);
      }
    }
  };
}
