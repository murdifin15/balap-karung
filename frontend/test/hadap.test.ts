import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { hadap } from "../src/dunia/hadap.ts";

describe("penonton menghadap pelari", () => {
  it("sisi depan (-z) menuju sasaran dari segala arah", () => {
    for (const [x, z, sx, sz] of [[3, -10, 0, 0], [-3, -2, -0.6, -9], [3.5, 4, -0.6, -1], [-2.9, -5, -0.6, -5]] as const) {
      const depan = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(0, 1, 0), hadap(x, z, sx, sz));
      expect(depan.dot(new Vector3(sx - x, 0, sz - z).normalize())).toBeCloseTo(1);
    }
  });
});
