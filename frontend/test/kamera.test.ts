import { describe, expect, it } from "vitest";
import { campur, poseKarung, poseKerupuk, poseSepeda } from "../src/dunia/kamera.ts";

describe("perpindahan kamera", () => {
  const dari = poseSepeda(-0.75, 0, 111, 60);
  const ke = poseKerupuk(-0.75);

  it("mulai dan berakhir tepat di kedua letak", () => {
    for (const [t, harap] of [[0, dari], [1, ke]] as const) {
      const p = campur(dari, ke, t);
      expect(p.posisi.distanceTo(harap.posisi)).toBeCloseTo(0);
      expect(p.lihat.distanceTo(harap.lihat)).toBeCloseTo(0);
      expect(p.fov).toBeCloseTo(harap.fov);
    }
  });

  it("berputar lewat samping, tidak menembus yang dilihat", () => {
    const dekat = Math.min(dari.posisi.distanceTo(dari.lihat), ke.posisi.distanceTo(ke.lihat));
    for (let t = 0; t <= 1; t += 0.02) {
      const p = campur(dari, ke, t);
      expect(p.posisi.distanceTo(p.lihat)).toBeGreaterThanOrEqual(dekat - 1e-6);
      expect(p.posisi.y).toBeGreaterThan(1);
      expect(p.posisi.y).toBeLessThan(2.75); // di bawah palang dan spanduk, kecuali letak awalnya
      // Tiang gawang ada di x = ±3,2.
      if (t > 0.15) expect(Math.abs(p.posisi.x)).toBeLessThan(2.4);
    }
  });

  it("perpindahan lurus ke depan tetap lurus", () => {
    const p = campur(poseKarung(-0.75, 25, 0, 55), poseSepeda(-0.75, 0, 31, 55), 0.5);
    expect(-p.lihat.z).toBeGreaterThan(30);
    expect(-p.lihat.z).toBeLessThan(36);
  });
});
