import { describe, expect, it } from "vitest";
import { estafetBaru, kemajuanRegu, letakSepedaRegu, OPER, peringkatEstafet, selesaiBagian, susunRegu } from "../src/aturan/estafet.ts";
import { susunHasil, tulisWaktu } from "../src/aturan/lomba.ts";
import { SEPEDA } from "../src/aturan/sepeda.ts";

describe("estafet", () => {
  it("mencatat waktu tiap bagian dan jeda oper", () => {
    const e = estafetBaru();
    selesaiBagian(e, 10);
    expect([e.ke, e.mulaiBagian, e.finis]).toEqual([1, 10 + OPER, null]);
    selesaiBagian(e, 25);
    selesaiBagian(e, 32);
    expect(e.waktu).toEqual([10, 25 - 11.5, 32 - 26.5]);
    expect(e.finis).toBe(32);
  });

  it("regu lawan finis sekitar 40 detik, dan kemajuannya tidak pernah mundur", () => {
    const jumlah = [0, 0, 0];
    for (let benih = 1; benih <= 300; benih++) {
      susunRegu(benih).forEach((r, i) => {
        jumlah[i]! += r.kerupuk.finis / 300;
        if (benih > 20) return;
        let lalu = 0;
        for (let t = 0; t <= r.kerupuk.finis + 1; t += 0.25) {
          const kini = kemajuanRegu(r, t);
          expect(kini).toBeGreaterThanOrEqual(lalu - 1e-9);
          lalu = kini;
        }
        expect(lalu).toBeCloseTo(3);
      });
    }
    for (const rata of jumlah) {
      expect(rata).toBeGreaterThan(34);
      expect(rata).toBeLessThan(44);
    }
    console.log("rata-rata regu lawan:", jumlah.map((j) => j.toFixed(1)).join(" / "));
  });

  it("peringkat menghitung regu yang lebih maju", () => {
    const lawan = susunRegu(1);
    expect(peringkatEstafet(0, 0, lawan)).toBe(1);
    expect(peringkatEstafet(0.1, 20, lawan)).toBe(4);
    expect(peringkatEstafet(3, 20, lawan)).toBe(1);
  });

  it("sepeda lawan tidak meloncat, dan sampai tepat pada jam finisnya", () => {
    for (let benih = 1; benih <= 40; benih++) {
      for (const r of susunRegu(benih)) {
        const { mulai, finis } = r.sepeda;
        expect(letakSepedaRegu(r, mulai).jarak).toBe(0);
        expect(letakSepedaRegu(r, finis - 0.02).jarak).toBeLessThan(SEPEDA.panjang);
        expect(letakSepedaRegu(r, finis + 0.001).jarak).toBeCloseTo(SEPEDA.panjang, 1);
        let lalu = 0;
        for (let w = mulai; w <= finis; w += 0.02) {
          const { jarak } = letakSepedaRegu(r, w);
          expect(jarak - lalu).toBeGreaterThanOrEqual(0);
          expect(jarak - lalu).toBeLessThan(0.2);
          lalu = jarak;
        }
      }
    }
  });

  it("hasil: urut menurut waktu, yang belum sampai tanpa waktu", () => {
    const lawan = susunRegu(1);
    const cepat = susunHasil({ ...estafetBaru(), finis: 20 }, lawan);
    expect(cepat[0]).toMatchObject({ nama: "Kamu", waktu: 20 });
    expect(cepat.slice(1).every((b) => b.waktu === null)).toBe(true);
    expect(cepat.slice(1).map((b) => b.kemajuan)).toEqual(cepat.slice(1).map((b) => b.kemajuan).sort((a, b) => b - a));
    const lambat = susunHasil({ ...estafetBaru(), finis: 90 }, lawan);
    expect(lambat[3]!.nama).toBe("Kamu");
    const waktu = lambat.map((b) => b.waktu!);
    expect(waktu).toEqual([...waktu].sort((a, b) => a - b));
  });

  it("waktu ditulis dengan koma dan dua angka", () => {
    expect(tulisWaktu(27.4512)).toBe("27,45");
  });
});
