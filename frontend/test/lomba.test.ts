import { describe, expect, it } from "vitest";
import { GAYA, letakLawan, rencanakan } from "../src/aturan/lawan.ts";
import { PANJANG, peringkat, susunHasil, tulisWaktu } from "../src/aturan/lomba.ts";
import { ketuk, maju, pelariBaru } from "../src/aturan/lompatan.ts";
import { SETELAN_AWAL as s } from "../src/aturan/setelan.ts";

// Pemain yang selalu mengetuk tepat saat mendarat (selisih bisa digeser).
function berlomba(selisih: number, hz: number) {
  const p = pelariBaru(PANJANG);
  ketuk(p, 0.3, s);
  for (let i = 1; p.finis === null && i < hz * 60; i++) {
    const g = p.gerak;
    const waktu = i / hz;
    const mendarat = g.jenis === "lompat" && !g.antre ? g.mulai + g.lama : g.jenis === "darat" ? g.sejak : null;
    if (mendarat !== null && waktu >= mendarat + selisih) ketuk(p, mendarat + selisih, s);
    maju(p, waktu, s);
  }
  return p;
}

const banyak = (nama: string) => {
  const gaya = GAYA.find((g) => g.nama === nama)!;
  return Array.from({ length: 400 }, (_, i) => rencanakan(gaya, i + 1, PANJANG));
};
const rata = (angka: number[]) => angka.reduce((a, b) => a + b, 0) / angka.length;

describe("garis finis", () => {
  it("jam finis sama di 30, 60, dan 120 Hz", () => {
    const [a, b, c] = [30, 60, 120].map((hz) => berlomba(0, hz).finis!);
    expect(a).toBeCloseTo(b!, 6);
    expect(b).toBeCloseTo(c!, 6);
  });

  it("selalu Pas sekitar 16 detik, selalu Lumayan sekitar 30 detik", () => {
    expect(berlomba(0, 60).finis!).toBeGreaterThan(15);
    expect(berlomba(0, 60).finis!).toBeLessThan(17.5);
    expect(berlomba(0.12, 60).finis!).toBeGreaterThan(27);
    expect(berlomba(0.12, 60).finis!).toBeLessThan(34);
  });

  it("sesudah finis, ketukan diabaikan dan tidak ada Telat", () => {
    const p = berlomba(0, 60);
    const kejadian = [...maju(p, 100, s), ...ketuk(p, 101, s)];
    expect(kejadian.filter((k) => k.jenis === "nilai")).toEqual([]);
    expect(p.gerak.jenis).toBe("darat");
    expect(p.posisi).toBeGreaterThanOrEqual(PANJANG);
  });

  it("jatuh sebelum garis tidak dihitung finis", () => {
    const p = pelariBaru(0.9);
    ketuk(p, 1, s); // lompatan 1 m, garis di 0,9 m terlewati pada jam 1,54
    ketuk(p, 1.3, s); // jatuh di tengah udara
    maju(p, 5, s);
    expect(p.finis).toBeNull();
  });
});

describe("lawan", () => {
  it("benih yang sama menghasilkan lomba yang sama", () => {
    expect(rencanakan(GAYA[1]!, 7, PANJANG)).toEqual(rencanakan(GAYA[1]!, 7, PANJANG));
  });

  it("semua sampai finis dalam rentang yang bisa dikejar pemain", () => {
    for (const gaya of GAYA) {
      const waktu = banyak(gaya.nama).map((r) => r.finis);
      expect(rata(waktu), gaya.nama).toBeGreaterThan(19);
      expect(rata(waktu), gaya.nama).toBeLessThan(27);
      expect(Math.min(...waktu), gaya.nama).toBeGreaterThan(17); // selalu Pas pasti menang
    }
  });

  it("Ujang jarang jatuh, Sari lebih cepat tetapi sering jatuh", () => {
    const jatuh = (nama: string) => rata(banyak(nama).map((r) => r.segmen.filter((x) => x.jatuh).length));
    expect(jatuh("Ujang")).toBeLessThan(0.3);
    expect(jatuh("Sari")).toBeGreaterThan(1.2);
    expect(rata(banyak("Sari").map((r) => r.finis))).toBeLessThan(rata(banyak("Ujang").map((r) => r.finis)));
  });

  it("Pak Karto tertinggal di awal lalu mengejar", () => {
    const karto = banyak("Pak Karto");
    const ujang = banyak("Ujang");
    const jarakRata = (daftar: typeof karto, t: number) => rata(daftar.map((r) => letakLawan(r, t).jarak));
    const awal = jarakRata(karto, 10) - jarakRata(ujang, 10);
    const akhir = jarakRata(karto, 22) - jarakRata(ujang, 22);
    expect(awal).toBeLessThan(-3);
    expect(akhir).toBeGreaterThan(awal + 3);
  });
});

describe("hasil", () => {
  const lawan = GAYA.map((gaya, i) => ({ nama: gaya.nama, rencana: rencanakan(gaya, i + 1, PANJANG) }));

  it("pemain tercepat juara 1, lawan yang belum sampai tanpa waktu", () => {
    const hasil = susunHasil(10, lawan);
    expect(hasil[0]).toMatchObject({ nama: "Kamu", waktu: 10 });
    expect(hasil.slice(1).every((b) => b.waktu === null)).toBe(true);
    expect(hasil.slice(1).map((b) => b.jarak)).toEqual(hasil.slice(1).map((b) => b.jarak).sort((a, b) => b - a));
    expect(peringkat(PANJANG, 10, lawan)).toBe(1);
  });

  it("pemain paling lambat juara 4, urut menurut waktu", () => {
    const hasil = susunHasil(60, lawan);
    expect(hasil[3]!.nama).toBe("Kamu");
    const waktu = hasil.map((b) => b.waktu!);
    expect(waktu).toEqual([...waktu].sort((a, b) => a - b));
    expect(peringkat(PANJANG, 60, lawan)).toBe(4);
  });

  it("waktu ditulis dengan koma dan dua angka", () => {
    expect(tulisWaktu(27.4512)).toBe("27,45");
  });
});
