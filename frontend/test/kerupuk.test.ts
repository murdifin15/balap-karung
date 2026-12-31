import { describe, expect, it } from "vitest";
import { ayunan, gigit, kerupukBaru, saatLewat, type Kerupuk } from "../src/aturan/kerupuk.ts";

/** Mengetuk `geser` detik sesudah tiap kali kerupuk lewat. */
function makan(geser: number): Kerupuk {
  const k = kerupukBaru();
  for (let n = 1; k.finis === null; n++) gigit(k, saatLewat(n) + geser);
  return k;
}

describe("makan kerupuk", () => {
  it("selalu Pas habis dalam lima gigitan, selalu Lumayan dalam sepuluh", () => {
    expect(makan(0).finis!).toBeCloseTo(saatLewat(5));
    expect(saatLewat(5)).toBeCloseTo(3.9);
    const lumayan = makan(0.12).finis!;
    expect(lumayan).toBeGreaterThan(7);
    expect(lumayan).toBeLessThan(8);
  });

  it("kerupuk tepat di mulut pada saat lewat, bergantian arah, lalu makin cepat", () => {
    for (let n = 1; n < 14; n++) expect(ayunan(saatLewat(n))).toBeCloseTo(0);
    expect(ayunan(1.2)).toBeCloseTo(-ayunan(2.0));
    expect(Math.abs(ayunan(1.2))).toBeCloseTo(1);
    expect(saatLewat(7) - saatLewat(6)).toBeLessThan(saatLewat(2) - saatLewat(1));
  });

  it("meleset mengunci sebentar, dan satu lewat tidak bisa digigit dua kali", () => {
    const k = kerupukBaru();
    expect(gigit(k, 0.4 + 0.02)).toBe("meleset");
    expect(gigit(k, 0.8)).toBeNull();
    expect(gigit(k, 1.6)).toBe("pas");
    expect(gigit(k, 1.65)).toBeNull();
    expect(k.bagian).toBe(2);
  });

  it("mengetuk asal cepat lebih lambat daripada mengetuk dengan sabar", () => {
    const k = kerupukBaru();
    let t = 0;
    while (k.finis === null && t < 60) gigit(k, (t += 0.07));
    expect(k.finis ?? 60).toBeGreaterThan(makan(0.12).finis!);
  });
});
