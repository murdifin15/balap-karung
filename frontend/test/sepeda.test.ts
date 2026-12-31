import { describe, expect, it } from "vitest";
import { majukan, pindah, SEPEDA, sepedaBaru, susunRintangan, type Rintangan } from "../src/aturan/sepeda.ts";

const main = (tiap: number, rintangan: Rintangan[], sampai = 40) => {
  const s = sepedaBaru();
  for (let t = tiap; t <= sampai && s.finis === null; t += tiap) majukan(s, t, true, rintangan);
  return s;
};

describe("balap sepeda", () => {
  it("waktunya sama di layar 60 Hz, 120 Hz, dan yang tersendat", () => {
    const r = susunRintangan(3);
    const [a, b, c] = [main(1 / 60, r), main(1 / 120, r), main(1 / 17, r)];
    expect(b.finis).toBeCloseTo(a.finis!, 6);
    expect(c.finis).toBeCloseTo(a.finis!, 6);
  });

  it("tanpa rintangan selesai sekitar 12 detik, dan melambat bila kayuhan dilepas", () => {
    expect(main(1 / 60, []).finis).toBeGreaterThan(12);
    expect(main(1 / 60, []).finis).toBeLessThan(12.6);
    const s = main(1 / 60, [], 3);
    majukan(s, 4, false, []);
    expect(s.kecepatan).toBeCloseTo(SEPEDA.kecepatan - SEPEDA.perlambatan, 1);
  });

  it("lubang menjatuhkan, genangan memperlambat, dan menghindar tidak kena apa-apa", () => {
    const lubang: Rintangan[] = [{ jarak: 20, posisi: 0, jenis: "lubang" }];
    const jatuh = main(1 / 60, lubang);
    expect(jatuh.kena.map((k) => k.jenis)).toEqual(["lubang"]);
    expect(jatuh.finis!).toBeGreaterThan(main(1 / 60, []).finis! + SEPEDA.lamaJatuh);

    const basah = main(1 / 60, [{ jarak: 20, posisi: 0, jenis: "genangan" }]);
    expect(basah.finis!).toBeGreaterThan(main(1 / 60, []).finis! + 0.3);
    expect(basah.finis!).toBeLessThan(jatuh.finis!);

    const hindar = sepedaBaru();
    pindah(hindar, -1);
    majukan(hindar, 30, true, lubang);
    expect(hindar.kena).toEqual([]);
  });

  it("tiap deret rintangan selalu menyisakan posisi kosong dan berjarak cukup", () => {
    for (let benih = 0; benih < 500; benih++) {
      const deret = new Map<number, number>();
      for (const r of susunRintangan(benih)) deret.set(r.jarak, (deret.get(r.jarak) ?? 0) + 1);
      const jarak = [...deret.keys()];
      expect(Math.max(...deret.values())).toBeLessThanOrEqual(2);
      expect(jarak[0]!).toBeGreaterThanOrEqual(14);
      jarak.slice(1).forEach((j, i) => expect(j - jarak[i]!).toBeGreaterThanOrEqual(6));
    }
  });
});
