// Letak siku untuk lengan dua ruas: bahu dan tangan sudah ditentukan, sikunya dihitung.
// Jadi saat badan jongkok atau karung naik, lengan menekuk sendiri dan tangan tetap memegang.
import { Vector3 } from "three";

/** `arah` menunjukkan ke mana siku menonjol (ke luar dan ke belakang). */
export function letakSiku(bahu: Vector3, tangan: Vector3, atas: number, bawah: number, arah: Vector3): Vector3 {
  const garis = tangan.clone().sub(bahu);
  // Lengan tidak bisa lebih panjang dari lurus, atau terlipat lebih dari habis.
  const jarak = Math.min(Math.max(garis.length(), Math.abs(atas - bawah) + 0.001), atas + bawah - 0.001);
  garis.normalize();
  const maju = (atas * atas - bawah * bawah + jarak * jarak) / (2 * jarak);
  const tonjol = arah.clone().addScaledVector(garis, -arah.dot(garis)).normalize();
  return bahu.clone().addScaledVector(garis, maju).addScaledVector(tonjol, Math.sqrt(atas * atas - maju * maju));
}
