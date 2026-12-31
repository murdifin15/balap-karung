import { describe, expect, it } from "vitest";
import { buatJam } from "../src/aturan/jam.ts";
import { buatPenjagaMutu } from "../src/aturan/mutu.ts";

describe("jam permainan", () => {
  it("berhenti selama dijeda lalu lanjut dari titik yang sama", () => {
    const jam = buatJam();
    expect(jam.main(10)).toBe(10);
    jam.jeda(12);
    jam.jeda(14); // jeda kedua tidak menggeser titik berhenti
    expect(jam.main(20)).toBe(12);
    jam.lanjut(20);
    expect(jam.main(20)).toBe(12);
    expect(jam.main(23)).toBe(15);
    jam.lanjut(30); // lanjut tanpa jeda tidak berpengaruh
    expect(jam.main(30)).toBe(22);
  });
});

describe("penjaga kelancaran", () => {
  it("baru mengurangi grafis setelah tersendat terus-menerus", () => {
    const catat = buatPenjagaMutu(40, 3);
    expect([30, 30, 60, 30, 30].map(catat)).toEqual([0, 0, 0, 0, 0]);
    expect(catat(30)).toBe(1);
    expect([30, 30, 30, 30, 30, 30].map(catat).at(-1)).toBe(2);
    expect(catat(60)).toBe(2); // tidak naik lagi
  });
});
