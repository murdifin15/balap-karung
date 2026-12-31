import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { letakSiku } from "../src/dunia/sendi.ts";

describe("siku lengan", () => {
  const bahu = new Vector3(0.19, 1, 0);
  const keluar = new Vector3(1, 0, 0.5);

  it("menjaga panjang kedua ruas dan menonjol ke luar", () => {
    const tangan = new Vector3(0.3, 0.75, -0.03);
    const siku = letakSiku(bahu, tangan, 0.2, 0.2, keluar);
    expect(siku.distanceTo(bahu)).toBeCloseTo(0.2);
    expect(siku.distanceTo(tangan)).toBeCloseTo(0.2);
    expect(siku.x).toBeGreaterThan(tangan.x);
  });

  it("tetap masuk akal saat tangan di luar jangkauan", () => {
    const siku = letakSiku(bahu, new Vector3(0.19, 0, 0), 0.2, 0.2, keluar);
    expect(siku.distanceTo(bahu)).toBeCloseTo(0.2);
    expect(siku.y).toBeCloseTo(0.8, 1);
  });
});
