// Tulisan dan tombol di atas gambar 3D (HTML biasa, tajam di layar kecil).
import type { Nilai } from "../aturan/lompatan.ts";
import { tulisWaktu, type Baris } from "../aturan/lomba.ts";
import { SEPEDA } from "../aturan/sepeda.ts";
import { SETELAN_AWAL, type Setelan } from "../aturan/setelan.ts";

export type Kata = Nilai | "meleset" | "jatuh" | "byur";
const KATA: Record<Kata, string> = {
  pas: "Pas!",
  lumayan: "Lumayan",
  kecepetan: "Kecepetan!",
  telat: "Telat",
  meleset: "Meleset",
  jatuh: "Jatuh!",
  byur: "Byur!",
};

/** Nama tiap bagian dan cara mainnya, menurut HP (sentuh) atau laptop (papan tombol). */
const BAGIAN = [
  { judul: "Karung!", sentuh: "Ketuk saat karung menyentuh tanah.", tombol: "Tekan Spasi saat karung menyentuh tanah." },
  {
    judul: "Sepeda!",
    sentuh: "Tahan untuk mengayuh, geser untuk menghindar.",
    tombol: "Tahan Spasi untuk mengayuh, panah kiri dan kanan untuk menghindar.",
  },
  { judul: "Kerupuk!", sentuh: "Ketuk saat kerupuk tepat di mulut.", tombol: "Tekan Spasi saat kerupuk tepat di mulut." },
];

export interface Aksi {
  mulai(): void;
  jeda(): void;
  lanjut(): void;
  suara(nyala: boolean): void;
  /** Dipanggil pada setiap klik tombol, supaya browser mengizinkan bunyi. */
  disentuh(): void;
}

export interface Papan {
  siapLomba(): void;
  /** Pemain sudah menyentuh garis finis. */
  finis(): void;
  jeda(tampil: boolean): void;
  angin(kuat: number): void;
  waktu(detik: number): void;
  urutan(n: number): void;
  /** Kemajuan keempat regu, 0 sampai 3; regu pemain lebih dulu. */
  kemajuan(nilai: readonly number[]): void;
  /** Bagian yang sedang berjalan, 0 sampai 2. */
  bagian(ke: number): void;
  aba(teks: string): void;
  /** Spanduk nama bagian berikutnya; null menyembunyikan. */
  oper(ke: number | null): void;
  /** rekor: null bila game tidak tersambung ke Karyaria. */
  hasil(baris: readonly Baris[], waktuBagian: readonly number[], rekor: { waktu: number; baru: boolean } | null): void;
  /** true bila papan hasil tampil dan tombol "Main lagi" sudah bisa dipakai. */
  bisaMainLagi(): boolean;
  irama(tingkat: number): void;
  jarak(meter: number): void;
  gigitan(bagian: number): void;
  kata(kata: Kata): void;
  /** Petunjuk kecil di bawah saat bagian `ke` baru mulai; null menyembunyikan. */
  petunjuk(ke: number | null): void;
  catatSelisih(detik: number): void;
  kelancaran(gambarPerDetik: number): void;
  geser(): number; // detik yang dikurangkan dari jam ketukan
}

function cari<T extends Element>(pilih: string): T {
  const e = document.querySelector<T>(pilih);
  if (!e) throw new Error(`Tidak ada ${pilih}`);
  return e;
}

const ms = (detik: number) => Math.round(detik * 1000);
const arah = (detik: number) => (ms(detik) === 0 ? "tepat" : `${Math.abs(ms(detik))} md ${detik > 0 ? "lambat" : "cepat"}`);

/** Panel untuk menyetel angka lompatan, hanya muncul di alamat dengan `?uji`. */
function pasangSetelan(setelan: Setelan): () => number {
  const panel = cari<HTMLElement>("#setel");
  const tombolSetel = cari<HTMLButtonElement>("#buka-setel");
  const daftar = cari<HTMLElement>("#daftar-setel");
  let geser = 0;

  const baris: { nama: string; langkah: number; min: number; maks: number; ambil(): number; isi(n: number): void }[] = [
    { nama: "Rentang Pas", langkah: 10, min: 30, maks: 150, ambil: () => setelan.pas, isi: (n) => (setelan.pas = n) },
    { nama: "Rentang Lumayan", langkah: 10, min: 80, maks: 280, ambil: () => setelan.lumayan, isi: (n) => (setelan.lumayan = n) },
    { nama: "Lama di udara", langkah: 20, min: 420, maks: 900, ambil: () => setelan.lamaLompat, isi: (n) => (setelan.lamaLompat = n) },
    { nama: "Geser ketukan", langkah: 10, min: -100, maks: 150, ambil: () => geser, isi: (n) => (geser = n) },
  ];

  const tampilkan: (() => void)[] = [];
  for (const b of baris) {
    const li = document.createElement("li");
    const nama = document.createElement("span");
    nama.textContent = b.nama;
    const nilai = document.createElement("output");
    const tulis = () => (nilai.textContent = `${ms(b.ambil())} md`);
    const tombol = (tanda: string, arahnya: number) => {
      const t = document.createElement("button");
      t.type = "button";
      t.textContent = tanda;
      t.setAttribute("aria-label", `${arahnya > 0 ? "Tambah" : "Kurangi"} ${b.nama}`);
      t.addEventListener("click", () => {
        b.isi(Math.min(b.maks, Math.max(b.min, ms(b.ambil()) + arahnya * b.langkah)) / 1000);
        tulis();
      });
      return t;
    };
    li.append(nama, tombol("−", -1), nilai, tombol("+", 1));
    daftar.append(li);
    tampilkan.push(tulis);
    tulis();
  }

  const buka = (ya: boolean) => {
    panel.hidden = !ya;
    tombolSetel.setAttribute("aria-expanded", String(ya));
  };
  tombolSetel.addEventListener("click", () => buka(panel.hidden === true));
  cari("#tutup-setel").addEventListener("click", () => buka(false));
  cari("#awal-setel").addEventListener("click", () => {
    Object.assign(setelan, SETELAN_AWAL);
    geser = 0;
    for (const t of tampilkan) t();
  });
  return () => geser;
}

/** `setelan` diubah langsung oleh panel Setel. */
export function buatPapan(setelan: Setelan, uji: boolean, aksi: Aksi): Papan {
  const arena = cari<HTMLElement>("#arena");
  const elJeda = cari<HTMLElement>("#jeda");
  const elAngin = cari<HTMLElement>("#angin");
  const tombolJeda = cari<HTMLButtonElement>("#tombol-jeda");
  const tombolSuara = cari<HTMLButtonElement>("#tombol-suara");
  const tombolLanjut = cari<HTMLButtonElement>("#lanjut");
  const elWaktu = cari<HTMLElement>("#waktu");
  const elUrutan = cari<HTMLElement>("#urutan");
  const elJalur = cari<HTMLElement>("#kemajuan");
  const penanda = [...elJalur.querySelectorAll<HTMLElement>("b")];
  const elAba = cari<HTMLElement>("#aba");
  const elAwal = cari<HTMLElement>("#awal");
  const elHasil = cari<HTMLElement>("#hasil");
  const elJuara = cari<HTMLElement>("#juara");
  const elDaftar = cari<HTMLElement>("#daftar-juara");
  const elRekor = cari<HTMLElement>("#rekor");
  const tombolUlang = cari<HTMLButtonElement>("#ulang");
  const tombolLagi = cari<HTMLButtonElement>("#lagi");
  const elIrama = cari<HTMLElement>("#irama");
  const elKata = cari<HTMLElement>("#kata");
  const elPetunjuk = cari<HTMLElement>("#petunjuk");
  const elOper = cari<HTMLElement>("#oper");
  const elOperJudul = cari<HTMLElement>("#oper h2");
  const elOperCara = cari<HTMLElement>("#oper p");
  const labelBagian = [...document.querySelectorAll<HTMLElement>("#nama-bagian span")];
  const elJarak = cari<HTMLElement>("#jarak");
  const elGigitan = cari<HTMLElement>("#gigitan");
  const kotakGigitan = [...elGigitan.querySelectorAll("i")];
  const elBagian = [cari("#waktu-karung"), cari("#waktu-sepeda"), cari("#waktu-kerupuk")];
  const sentuh = matchMedia("(pointer: coarse)");
  const cara = (ke: number) => BAGIAN[ke]![sentuh.matches ? "sentuh" : "tombol"];
  const elSelisih = cari<HTMLElement>("#selisih");
  const elFps = cari<HTMLElement>("#fps");

  const geser = uji ? pasangSetelan(setelan) : () => 0;
  cari<HTMLElement>("#buka-setel").hidden = !uji;
  cari<HTMLElement>(".uji").hidden = !uji;

  const selisih: number[] = [];
  const pasang = (tombol: Element, lakukan: () => void) =>
    tombol.addEventListener("click", () => {
      (tombol as HTMLElement).blur(); // supaya Spasi kembali untuk melompat
      aksi.disentuh();
      lakukan();
    });
  for (const t of [cari("#mulai"), tombolUlang, tombolLagi]) pasang(t, aksi.mulai);
  pasang(tombolJeda, aksi.jeda);
  pasang(tombolLanjut, aksi.lanjut);
  pasang(tombolSuara, () => {
    const nyala = tombolSuara.getAttribute("aria-pressed") !== "true";
    tombolSuara.setAttribute("aria-pressed", String(nyala));
    aksi.suara(nyala);
  });
  cari<HTMLButtonElement>("#mulai").focus();

  let angin = 0;

  let tertulis = { waktu: "", urutan: 0, irama: -1, aba: "", bagian: -1, oper: -1, petunjuk: -1, jarak: -1, gigitan: -1 };
  let jedaTombol = 0;
  let jedaKata = 0;

  return {
    siapLomba() {
      clearTimeout(jedaTombol);
      arena.classList.remove("menu", "usai");
      elAwal.hidden = true;
      elHasil.hidden = true;
      elJeda.hidden = true;
      tombolJeda.hidden = false;
      elOper.hidden = true;
      elPetunjuk.hidden = true;
      tertulis.oper = tertulis.petunjuk = -1;
      selisih.length = 0;
      elSelisih.textContent = "Belum ada ketukan";
      elKata.textContent = "";
      elKata.className = "";
    },
    finis() {
      arena.classList.add("usai");
      tombolJeda.hidden = true;
    },
    jeda(tampil) {
      elJeda.hidden = !tampil;
      arena.classList.toggle("dijeda", tampil);
      tombolJeda.hidden = tampil;
      if (tampil) tombolLanjut.focus();
      else (document.activeElement as HTMLElement | null)?.blur();
    },
    angin(kuat) {
      const bulat = Math.round(kuat * 14) / 20; // paling tebal 0,7 supaya tidak mengalahkan lingkaran kapur
      if (bulat === angin) return;
      angin = bulat;
      elAngin.style.opacity = String(bulat);
    },
    waktu(detik) {
      const teks = tulisWaktu(detik);
      if (teks !== tertulis.waktu) elWaktu.textContent = tertulis.waktu = teks;
    },
    urutan(n) {
      if (n === tertulis.urutan) return;
      tertulis.urutan = n;
      elUrutan.textContent = `ke-${n}`;
    },
    kemajuan(nilai) {
      penanda.forEach((b, i) => (b.style.left = `${(Math.min(nilai[i] ?? 0, 3) / 3) * 100}%`));
    },
    bagian(ke) {
      if (ke === tertulis.bagian) return;
      tertulis.bagian = ke;
      labelBagian.forEach((s, i) => s.classList.toggle("aktif", i === ke));
      [elIrama, elJarak, elGigitan].forEach((e, i) => (e.hidden = i !== ke));
    },
    oper(ke) {
      const n = ke ?? -1;
      if (n === tertulis.oper) return;
      tertulis.oper = n;
      elOper.hidden = ke === null;
      if (ke === null) return;
      elOperJudul.textContent = BAGIAN[ke]!.judul;
      elOperCara.textContent = cara(ke);
      elKata.className = "";
    },
    jarak(meter) {
      const n = Math.floor(meter);
      if (n === tertulis.jarak) return;
      tertulis.jarak = n;
      elJarak.textContent = `${n} / ${SEPEDA.panjang} m`;
    },
    gigitan(bagian) {
      if (bagian === tertulis.gigitan) return;
      tertulis.gigitan = bagian;
      elGigitan.setAttribute("aria-label", `Kerupuk dimakan ${bagian} dari ${kotakGigitan.length}`);
      kotakGigitan.forEach((kotak, i) => kotak.classList.toggle("isi", i < bagian));
    },
    aba(teks) {
      if (teks === tertulis.aba) return;
      elAba.textContent = tertulis.aba = teks;
    },
    bisaMainLagi: () => !elHasil.hidden && !tombolLagi.disabled,
    hasil(baris, waktuBagian, rekor) {
      elBagian.forEach((e, i) => (e.textContent = tulisWaktu(waktuBagian[i] ?? 0)));
      elRekor.hidden = rekor === null;
      if (rekor) elRekor.textContent = `${rekor.baru ? "Rekor baru" : "Rekormu"}: ${tulisWaktu(rekor.waktu)}`;
      const posisi = baris.findIndex((b) => b.pemain) + 1;
      elJuara.textContent = `Regumu juara ${posisi}`;
      elDaftar.replaceChildren(
        ...baris.map((b) => {
          const li = document.createElement("li");
          if (b.pemain) li.className = "kamu";
          const nama = document.createElement("span");
          nama.textContent = b.nama;
          const w = document.createElement("span");
          w.textContent = b.waktu === null ? "—" : tulisWaktu(b.waktu);
          li.append(nama, w);
          return li;
        }),
      );
      elHasil.hidden = false;
      elKata.className = "";
      tombolJeda.hidden = true;
      // Ketukan susulan sesudah finis tidak boleh langsung memulai lomba baru.
      tombolLagi.disabled = true;
      jedaTombol = window.setTimeout(() => {
        tombolLagi.disabled = false;
        tombolLagi.focus();
      }, 900);
    },
    irama(tingkat) {
      if (tingkat === tertulis.irama) return;
      tertulis.irama = tingkat;
      elIrama.setAttribute("aria-label", `Irama ${tingkat} dari ${setelan.iramaPenuh}`);
      elIrama.querySelectorAll("i").forEach((kotak, i) => kotak.classList.toggle("isi", i < tingkat));
    },
    kata(kata) {
      elKata.textContent = KATA[kata];
      elKata.className = "";
      void elKata.offsetWidth; // mengulang gerak munculnya
      elKata.className = `muncul ${kata}`;
      clearTimeout(jedaKata);
      jedaKata = window.setTimeout(() => (elKata.className = ""), 900);
    },
    petunjuk(ke) {
      const n = ke ?? -1;
      if (n === tertulis.petunjuk) return;
      tertulis.petunjuk = n;
      elPetunjuk.hidden = ke === null;
      if (ke !== null) elPetunjuk.textContent = cara(ke);
    },
    catatSelisih(detik) {
      selisih.push(detik);
      if (selisih.length > 10) selisih.shift();
      const rata = selisih.reduce((a, b) => a + b, 0) / selisih.length;
      elSelisih.textContent = `Ketukan: ${arah(detik)}. Rata-rata ${selisih.length} terakhir: ${arah(rata)}.`;
    },
    kelancaran(n) {
      elFps.textContent = `${Math.round(n)} gambar/dtk`;
    },
    geser,
  };
}
