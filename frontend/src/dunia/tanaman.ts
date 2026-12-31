// Rumput dan kerikil dengan "procedural instancing": satu rumpun dan satu kerikil disalin
// ratusan kali (instancing), letak, ukuran, dan warnanya dihitung dengan angka acak berbenih
// (procedural). Salinannya diisi sekali per petak 20 meter; saat berlari hanya petaknya yang
// digeser, jadi prosesor tidak menghitung apa-apa per rumpun.
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  IcosahedronGeometry,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
  type Material,
  type Scene,
} from "three";
import { acakDari } from "../aturan/acak.ts";
import { ulang } from "./ulang.ts";
import { LEBAR_JALUR, TURUNAN } from "./warna.ts";

export const PANJANG_PETAK = 20;
export const JUMLAH_PETAK = 4;
const RUMPUT = 460; // rumpun per petak
const KERIKIL = 110;

const HIJAU = ["#63B155", TURUNAN.rumputGelap, "#316D2C", "#57A84C"];
const BATU = [TURUNAN.goniGelap, "#A57F4E", "#D2B07C", "#96897A"];
const TEPI_LINTASAN = LEBAR_JALUR * 2;

/** Lima helai berbentuk segitiga yang merekah ke segala arah. */
function rumpun(): BufferGeometry {
  const posisi: number[] = [];
  for (let i = 0; i < 5; i++) {
    const arah = (i / 5) * Math.PI * 2;
    const [c, s] = [Math.cos(arah), Math.sin(arah)];
    const tinggi = i % 2 ? 0.2 : 0.14;
    const kiri = [c * 0.03 - s * 0.024, 0, s * 0.03 + c * 0.024];
    const kanan = [c * 0.03 + s * 0.024, 0, s * 0.03 - c * 0.024];
    const ujung = [c * 0.11, tinggi, s * 0.11];
    // Dua urutan titik, supaya helainya terlihat dari kedua sisi.
    posisi.push(...kiri, ...kanan, ...ujung, ...kanan, ...kiri, ...ujung);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(posisi, 3));
  // Semua menghadap ke atas, supaya terangnya sama dengan tanah di bawahnya.
  g.setAttribute("normal", new Float32BufferAttribute(posisi.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

export interface Tanaman {
  geser(jarak: number): void;
  mutu(tingkat: number): void;
}

export function buatTanaman(adegan: Scene): Tanaman {
  const bentukRumput = rumpun();
  const bentukBatu = new IcosahedronGeometry(0.045, 0);
  const bahanRumput = new MeshLambertMaterial();
  const bahanBatu = new MeshLambertMaterial({ flatShading: true });
  const bantu = new Object3D();
  const warna = new Color();

  const salin = (bentuk: BufferGeometry, bahan: Material, jumlah: number, isi: (sisi: number) => string) => {
    const m = new InstancedMesh(bentuk, bahan, jumlah);
    for (let i = 0; i < jumlah; i++) {
      const pilihan = isi(i % 2 ? 1 : -1);
      bantu.updateMatrix();
      m.setMatrixAt(i, bantu.matrix);
      m.setColorAt(i, warna.set(pilihan));
    }
    adegan.add(m);
    return m;
  };

  const petak = Array.from({ length: JUMLAH_PETAK }, (_, n) => {
    const acak = acakDari(1945 + n); // tiap petak berbeda, tetapi selalu sama di tiap lomba
    const pilih = (daftar: string[]) => daftar[Math.floor(acak() * daftar.length)]!;

    const rumput = salin(bentukRumput, bahanRumput, RUMPUT, (sisi) => {
      // Makin dekat lintasan makin rapat, karena di sanalah ia lewat di depan mata.
      bantu.position.set(sisi * (TEPI_LINTASAN + 0.1 + acak() ** 2 * 6), 0, -acak() * PANJANG_PETAK);
      bantu.rotation.set(0, acak() * Math.PI * 2, 0);
      bantu.scale.setScalar(0.85 + acak() * 1.0);
      return pilih(HIJAU);
    });

    const kerikil = salin(bentukBatu, bahanBatu, KERIKIL, (sisi) => {
      // Kebanyakan di pinggir; sedikit saja di tengah, supaya lingkaran kapur tetap jelas.
      const pinggir = acak() < 0.7;
      const x = pinggir ? sisi * (TEPI_LINTASAN - 0.3 + acak() * 0.8) : (acak() * 2 - 1) * TEPI_LINTASAN;
      const besar = (pinggir ? 0.6 : 0.4) + acak() * (pinggir ? 0.9 : 0.35);
      bantu.position.set(x, 0.012, -acak() * PANJANG_PETAK);
      bantu.rotation.set(0, acak() * Math.PI * 2, 0);
      bantu.scale.set(besar, besar * 0.55, besar);
      return pilih(BATU);
    });

    return [rumput, kerikil] as const;
  });

  return {
    geser(jarak) {
      petak.forEach((isi, n) => {
        const z = ulang(n * PANJANG_PETAK, JUMLAH_PETAK * PANJANG_PETAK, jarak - PANJANG_PETAK);
        for (const m of isi) m.position.z = z;
      });
    },
    mutu(tingkat) {
      // Urutan salinannya acak, jadi membuang separuh tetap tersebar rata.
      for (const [rumput, kerikil] of petak) {
        rumput.count = tingkat >= 2 ? RUMPUT / 2 : RUMPUT;
        kerikil.count = tingkat >= 2 ? KERIKIL / 2 : KERIKIL;
      }
    },
  };
}
