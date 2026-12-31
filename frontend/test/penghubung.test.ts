import { describe, expect, it } from "vitest";
import { bacaMulai, bulatkanWaktu } from "../src/penghubung.ts";

const pesan = (data: unknown, lain = {}) => ({ sumber: "lapakgame", versi: 1, jenis: "mulai", data, ...lain });

describe("pesan dari Karyaria", () => {
  it("membaca waktu terbaik", () => {
    expect(bacaMulai(pesan({ skorTerbaik: 27.45 }))).toEqual({ skorTerbaik: 27.45 });
  });

  it("menerima pemain yang belum punya skor", () => {
    expect(bacaMulai(pesan({ skorTerbaik: null }))).toEqual({ skorTerbaik: null });
  });

  it.each([
    ["bukan objek", "halo"],
    ["dari sumber lain", pesan({ skorTerbaik: 1 }, { sumber: "lain" })],
    ["versi lain", pesan({ skorTerbaik: 1 }, { versi: 2 })],
    ["jenis lain", pesan({ skorTerbaik: 1 }, { jenis: "selesai" })],
    ["tanpa data", pesan(undefined)],
  ])("menolak pesan %s", (_, mentah) => {
    expect(bacaMulai(mentah)).toBeNull();
  });

  it("membulatkan waktu ke dua angka desimal", () => {
    expect(bulatkanWaktu(27.4449)).toBe(27.44);
    expect(bulatkanWaktu(27.456)).toBe(27.46);
  });
});
