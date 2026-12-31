import { describe, expect, it } from "vitest";
import { acakDari } from "../src/aturan/acak.ts";
import { derau, normalDari } from "../src/dunia/derau.ts";

describe("tekstur buatan kode", () => {
  it("menyambung mulus di tepinya", () => {
    const n = 64;
    const d = derau(n, 8, acakDari(1));
    for (let i = 0; i < n; i++) {
      expect(Math.abs(d[i * n]! - d[i * n + n - 1]!)).toBeLessThan(0.2);
      expect(Math.abs(d[i]! - d[(n - 1) * n + i]!)).toBeLessThan(0.2);
    }
  });

  it("permukaan rata menghadap lurus ke luar, lereng miring menjauhi tanjakan", () => {
    expect([...normalDari(new Float32Array(16), 4, 2).slice(0, 4)]).toEqual([128, 128, 255, 255]);
    // Makin ke kanan dan makin ke atas gambar, makin tinggi.
    const lereng = Float32Array.from({ length: 64 }, (_, i) => (i % 8) - Math.floor(i / 8));
    const [r, g] = normalDari(lereng, 8, 1).slice((3 * 8 + 3) * 4);
    expect(r!).toBeLessThan(128);
    expect(g!).toBeLessThan(128);
  });
});
