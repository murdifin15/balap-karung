import { describe, expect, it } from "vitest";
import { ketuk, maju, pelariBaru, type Kejadian, type Nilai, type Pelari } from "../src/aturan/lompatan.ts";
import { SETELAN_AWAL as s } from "../src/aturan/setelan.ts";

// Meniru permainan sungguhan: aturan dimajukan tiap gambar, dan ketukan datang di jamnya sendiri.
function jalankan(p: Pelari, hz: number, dari: number, sampai: number, ketukan: number[] = []): Kejadian[] {
  const kejadian: Kejadian[] = [];
  const antre = [...ketukan];
  for (let i = Math.floor(dari * hz) + 1; i / hz < sampai; i++) {
    while (antre.length && antre[0]! <= i / hz) kejadian.push(...ketuk(p, antre.shift()!, s));
    kejadian.push(...maju(p, i / hz, s));
  }
  while (antre.length) kejadian.push(...ketuk(p, antre.shift()!, s));
  kejadian.push(...maju(p, sampai, s));
  return kejadian;
}

const nilaiDari = (kejadian: Kejadian[]): Nilai[] => kejadian.flatMap((k) => (k.jenis === "nilai" ? [k.nilai] : []));

// Ketukan pertama pada jam 1,0 membuat pendaratan pada jam 1,6.
function sudahMelompat(): Pelari {
  const p = pelariBaru();
  ketuk(p, 1, s);
  return p;
}

describe.each([60, 120])("penilaian ketukan pada %i Hz", (hz) => {
  it.each<[number, Nilai]>([
    [-0.45, "kecepetan"],
    [-0.181, "kecepetan"],
    [-0.18, "lumayan"],
    [-0.081, "lumayan"],
    [-0.08, "pas"],
    [0, "pas"],
    [0.08, "pas"],
    [0.081, "lumayan"],
    [0.18, "lumayan"],
    [0.181, "telat"],
    [1, "telat"],
  ])("selisih %f detik dinilai %s", (selisih, nilai) => {
    const p = sudahMelompat();
    const kejadian = jalankan(p, hz, 1, 1.6 + Math.max(selisih, 0), [1.6 + selisih]);
    expect(nilaiDari(kejadian)).toEqual([nilai]);
  });

  it("tidak mengetuk sama sekali menjadi Telat, dan pelari berhenti", () => {
    const p = sudahMelompat();
    expect(nilaiDari(jalankan(p, hz, 1, 5))).toEqual(["telat"]);
    expect(p.gerak.jenis).toBe("darat");
    expect(p.posisi).toBeCloseTo(1);
  });
});

describe("irama dan jarak", () => {
  it("naik satu tingkat tiap Pas sampai penuh, lompatan makin jauh dan singkat", () => {
    const p = sudahMelompat();
    const jarak: number[] = [];
    const lama: number[] = [];
    for (let i = 0; i < 6; i++) {
      const g = p.gerak;
      if (g.jenis !== "lompat") throw new Error("harus sedang melompat");
      const mendarat = g.mulai + g.lama;
      ketuk(p, mendarat, s);
      const baru = p.gerak;
      if (baru.jenis !== "lompat") throw new Error("harus melompat lagi");
      jarak.push(baru.jarak);
      lama.push(baru.lama);
    }
    expect(p.irama).toBe(4);
    [1.3, 1.4, 1.5, 1.6, 1.6, 1.6].forEach((m, i) => expect(jarak[i]).toBeCloseTo(m));
    [0.585, 0.57, 0.555, 0.54, 0.54, 0.54].forEach((d, i) => expect(lama[i]).toBeCloseTo(d));
  });

  it("Lumayan membuat lompatan biasa tanpa mengubah irama", () => {
    const p = sudahMelompat();
    ketuk(p, 1.6, s); // pas
    jalankan(p, 60, 1.6, 2.185, [2.185 + 0.12]);
    expect(p.irama).toBe(1);
    expect(p.gerak).toMatchObject({ jenis: "lompat", jarak: 1 });
  });

  it("ketukan lebih awal tidak memperpendek lompatan yang sedang berjalan", () => {
    const p = sudahMelompat();
    ketuk(p, 1.55, s);
    maju(p, 1.59, s);
    expect(p.posisi).toBe(0);
    maju(p, 1.6, s);
    expect(p.posisi).toBeCloseTo(1);
    expect(p.gerak).toMatchObject({ jenis: "lompat", mulai: 1.6 });
  });

  it("Telat menghapus irama, lalu ketukan berikutnya lompatan pendek", () => {
    const p = sudahMelompat();
    ketuk(p, 1.6, s);
    maju(p, 3, s);
    expect(p.irama).toBe(0);
    const kejadian = ketuk(p, 3, s);
    expect(nilaiDari(kejadian)).toEqual([]); // "Telat" sudah diberitahukan sebelumnya
    expect(p.gerak).toMatchObject({ jenis: "lompat", jarak: 0.6, mulai: 3 });
  });
});

describe("jatuh", () => {
  it("berhenti di tempat jatuh, mengabaikan ketukan, lalu bangun setelah 1,2 detik", () => {
    const p = sudahMelompat();
    ketuk(p, 1.3, s); // separuh lompatan
    expect(p.gerak.jenis).toBe("jatuh");
    expect(p.irama).toBe(0);
    expect(p.posisi).toBeCloseTo(0.5);
    ketuk(p, 2, s);
    maju(p, 2.49, s);
    expect(p.gerak.jenis).toBe("jatuh");
    maju(p, 2.5, s);
    expect(p.gerak.jenis).toBe("diam");
    ketuk(p, 2.6, s);
    expect(p.gerak).toMatchObject({ jenis: "lompat", jarak: 1 });
  });
});

describe("ketukan yang datang tidak rapi", () => {
  it("dua ketukan rapat dianggap satu, tidak membuat jatuh", () => {
    const p = sudahMelompat();
    ketuk(p, 1.55, s);
    const kejadian = ketuk(p, 1.63, s);
    expect(nilaiDari(kejadian)).toEqual([]);
    expect(p.gerak.jenis).toBe("lompat");
  });

  it("ketukan tepat waktu yang baru sampai sesudah gambar lewat tetap dihitung", () => {
    const p = sudahMelompat();
    ketuk(p, 1.6, s); // irama 1, mendarat lagi di 2,185
    maju(p, 2.4, s); // gambar sudah menganggapnya telat
    expect(p.irama).toBe(0);
    const kejadian = ketuk(p, 2.25, s);
    expect(nilaiDari(kejadian)).toEqual(["pas"]);
    expect(p.irama).toBe(2);
  });
});
