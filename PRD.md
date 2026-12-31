# PRD: Estafet 17-an (versi 2 dari Balap Karung)

Status: **dirilis 31 Desember 2026**.

Versi 1, Balap Karung satu lomba, sudah dirilis 31 Desember 2026. Atas permintaan pengguna, game itu diubah menjadi estafet tiga lomba. PRD versi 1 tersimpan di riwayat git.

## 1. Ringkasan

Game lomba 17 Agustus yang dimainkan langsung di Karyaria. Satu pemain memainkan satu regu estafet: **balap karung, lalu balap sepeda, lalu makan kerupuk**, melawan tiga regu komputer. Tampilannya 3D.

## 2. Tujuan

- Tiap bagian bisa dipahami dalam sekali coba, dari satu kalimat petunjuk.
- Satu estafet sekitar 40 detik bila lancar, dan sekitar 1 menit untuk pemain baru.
- Tiga bagian terasa berbeda: menunggu saat yang pas, menghindar, lalu menggigit.
- Nyaman di HP (dipegang mendatar) dan di laptop.

## 3. Pengguna

Pengunjung Karyaria, dari anak-anak sampai orang dewasa. Tanpa daftar dan tanpa unduh.

## 4. Cara main

### 4.1 Urutan

Menu, hitung mundur 3-2-1, **karung** (25 m), oper, **sepeda** (80 m), oper, **kerupuk**, lalu hasil.

Saat oper, anggota regu berikutnya mulai sesudah 1,5 detik. Jam tetap berjalan, sama lamanya untuk semua regu, dan ketukan selama oper diabaikan. Sebelum tiap bagian muncul satu kalimat petunjuknya.

### 4.2 Bagian 1: balap karung

Aturannya sama dengan versi 1: ketuk tepat saat mendarat, di lingkaran kapur.

| Ketukan | Jarak dari saat mendarat | Akibat |
|---|---|---|
| **Pas** | paling jauh 0,08 detik | Lompatan 1,3 m, irama naik (sampai 1,6 m) |
| **Lumayan** | paling jauh 0,18 detik | Lompatan 1,0 m, irama tetap |
| **Kecepetan** | masih di udara, di luar dua rentang itu | Jatuh, rugi sekitar 1,2 detik |
| **Telat** | lebih dari 0,18 detik sesudah mendarat | Berhenti; lompatan berikutnya pendek |

Yang berubah hanya panjangnya, dari 45 m menjadi 25 m.

### 4.3 Bagian 2: balap sepeda

- **Tahan** untuk mengayuh. Sepeda makin cepat sampai batasnya. **Lepas** untuk melambat.
- **Geser** kiri atau kanan untuk pindah di dalam jalur sendiri. Jalur punya tiga posisi: kiri, tengah, kanan.
- **Lubang:** jatuh, rugi sekitar 1,2 detik, lalu mulai mengayuh lagi dari nol.
- **Genangan:** kecepatan turun separuh selama 1 detik.
- Tiap deret rintangan selalu menyisakan paling sedikit satu posisi kosong.
- Rintangan sudah terlihat paling sedikit 1,5 detik sebelum dicapai pada kecepatan penuh, supaya adil.

### 4.4 Bagian 3: makan kerupuk

Kerupuk tergantung di tali dan berayun di depan mulut. Tangan di belakang punggung, seperti aturan lombanya.

| Ketukan | Jarak dari saat kerupuk tepat di mulut | Akibat |
|---|---|---|
| **Pas** | paling jauh 0,08 detik | Gigitan besar (2 bagian) |
| **Lumayan** | paling jauh 0,18 detik | Gigitan kecil (1 bagian) |
| **Meleset** | di luar itu | Kerupuk tersenggol; tidak bisa menggigit selama 0,6 detik |

Kerupuk habis sesudah 10 bagian. Ia lewat di mulut tiap 0,8 detik; sesudah empat kali lewat menjadi tiap 0,7 detik. Jadwalnya tetap, tidak bergantung pada cara pemain mengetuk. Tiap lewat hanya bisa digigit sekali.

Semua angka di bagian 4 adalah angka awal. Angkanya disetel saat tiap bagian dicoba, dan dokumen ini diperbarui.

### 4.5 Regu lawan

| Regu | Gaya |
|---|---|
| Ujang | Stabil di semua bagian |
| Sari | Jagoan sepeda, tetapi sesekali jatuh |
| Pak Karto | Lambat di karung dan sepeda, sangat cepat makan kerupuk |

Kecepatan lawan tidak berubah mengikuti pemain, sehingga rekor waktu berarti.

### 4.6 Skor

Skor adalah waktu total dari aba-aba sampai gigitan terakhir, dalam detik dengan dua angka di belakang koma. **Makin kecil makin baik.** Layar hasil juga menampilkan waktu tiap bagian.

## 5. Layar

| Layar | Isi |
|---|---|
| Menu | Judul, urutan tiga lomba, tombol Mulai, tombol suara |
| Lomba | Waktu, peringkat, kemajuan tiga bagian untuk empat regu, tombol jeda |
| Oper | Nama bagian berikutnya dan satu kalimat cara mainnya |
| Jeda | Lanjutkan, Ulangi |
| Hasil | Peringkat, waktu total, waktu tiap bagian, rekor, tombol Main lagi |

## 6. Kendali

| Perangkat | Karung | Sepeda | Kerupuk | Jeda |
|---|---|---|---|---|
| HP | Ketuk | Tahan, geser kiri atau kanan | Ketuk | Tombol jeda |
| Laptop | Spasi, Enter, klik | Tahan Spasi atau panah atas, panah kiri dan kanan | Spasi, Enter, klik | P |

Game berhenti sendiri saat tab disembunyikan, dan ada hitung mundur 3 detik sesudah Lanjutkan.

## 7. Sambungan ke Karyaria

Pesan `siap`, `mulai`, dan `selesai` tetap sama seperti versi 1. Game tidak memakai `localStorage` atau cookie.

**Nama dan rekor.** Karyaria menyimpan rekor menurut nama alamat game. Bila nama alamat tetap `balap-karung`, rekor lama sekitar 30 detik akan selalu lebih baik daripada waktu estafet, sehingga rekor baru tidak pernah tercatat. Karena itu:

- Judul menjadi **Estafet 17-an**, dengan alamat `estafet-17an`.
- `balap-karung` dikeluarkan dari katalog saat versi 2 tayang, dan tautan lamanya tidak berlaku lagi.
- Repo tetap `balap-karung`, dan folder proyek tetap di tempatnya.

```json
{
  "judul": "Estafet 17-an",
  "deskripsi": "Balap karung, balap sepeda, lalu makan kerupuk. Jadi regu tercepat.",
  "kategori": "refleks",
  "sampul": "sampul.webp",
  "rasio": "16:9",
  "kontrol": {
    "keyboard": "Spasi untuk ketuk dan kayuh, panah untuk pindah, P untuk jeda",
    "sentuh": "Ketuk, tahan, dan geser"
  },
  "skor": { "urutan": "terendah", "satuan": "detik" },
  "tanggalRilis": "2026-12-31"
}
```

## 8. Di luar lingkup sekarang

- Main bergantian berdua atau bertiga, atau lewat internet.
- Memilih bagian tertentu saja.
- Pilih karakter, toko, dan tingkat kesulitan.
- Papan peringkat antarpemain.

## 9. Rekomendasi Stack

Tetap memakai stack versi 1, karena sudah terbukti jalan dan game tetap ringan.

| Bagian | Pilihan | Alasan |
|---|---|---|
| Bahasa dan build | TypeScript dan Vite | Sudah dipakai, hasilnya file statis |
| Gambar 3D | Three.js dengan model buatan kode | Karakter, penonton, dan lapangan bisa dipakai ulang |
| Aturan | Berkas tersendiri tanpa gambar, diuji dengan Vitest | Keadilan ketukan bisa dibuktikan tanpa membuka game |
| Tombol, tulisan, suara | HTML, CSS, Web Audio | Tanpa file tambahan |
| Server | Tidak ada | Semua berjalan di browser |

**Alternatif:** tiga game terpisah lebih mudah dibuat satu per satu, tetapi rasa estafetnya hilang.

## 10. Susunan teknis

```
frontend/src/
  aturan/    lompatan.ts (karung), sepeda.ts, kerupuk.ts, estafet.ts (urutan bagian dan regu lawan), lomba.ts (hasil)
  dunia/     lapangan, lintasan, penonton, pelari, orang, sepeda, kerupuk, rintangan, kamera
  layar/     menu, papan atas, oper, jeda, hasil
  suara.ts  penghubung.ts  main.ts
```

Selama membangun, `npm run pasang` **tidak dijalankan**, sehingga versi 1 yang tayang tidak tersentuh.

## 11. Syarat kualitas

- Waktu dinilai dari saat jari menyentuh, memakai jam sentuhan, bukan jumlah gambar.
- Gerak sama cepat di layar 60 Hz maupun 120 Hz.
- Hasil build paling besar 2 MB.
- Lancar: paling sedikit 30 gambar per detik di HP kelas menengah. Bila tersendat, grafis dikurangi sendiri.
- Semua gambar dan bunyi buatan sendiri.

## 12. Selesai bila

- Satu estafet penuh bisa diselesaikan di laptop dan di HP asli.
- Skor dan rekor tercatat di Riwayat main Karyaria.
- Kamu merasa ketiga bagiannya adil.

## 13. Risiko

| Risiko | Penanganan |
|---|---|
| Tiga cara main membingungkan | Satu kalimat petunjuk sebelum tiap bagian, dan bagian pertama adalah yang sudah dikenal |
| Geser saat menahan terasa tidak enak di HP | Diuji dengan bentuk sederhana dulu, sebelum gambarnya dibuat |
| Estafet terlalu lama sehingga malas diulang | Jarak tiap bagian mudah disetel; target di bawah 1 menit |
| Model sepeda dan kaki mengayuh menambah beban | Bentuk digabung seperti penonton; kelancaran diukur di tiap tahap |
