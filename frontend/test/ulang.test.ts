import { describe, expect, it } from "vitest";
import { BELAKANG, ulang } from "../src/dunia/ulang.ts";

describe("lapangan tak berujung", () => {
  it("empat petak 20 meter selalu menutup pandangan tanpa celah", () => {
    for (let jarak = 0; jarak <= 120; jarak += 0.7) {
      const mulai = [0, 1, 2, 3].map((n) => -ulang(n * 20, 80, jarak - 20)).sort((a, b) => a - b);
      mulai.slice(1).forEach((m, i) => expect(m - mulai[i]!).toBeCloseTo(20));
      expect(mulai[0]!).toBeLessThanOrEqual(jarak - BELAKANG);
      expect(mulai[3]! + 20).toBeGreaterThanOrEqual(jarak + 54);
    }
  });
});
