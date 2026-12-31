# Tasks: Balap Karung

**Sekarang: bahan rilis sudah siap (README, lisensi, sampul tanpa judul). Tahap 8 menunggu izinmu; belum ada yang di-commit.** Alamat coba berisi versi tahap 5. PRD, StyleGuide, dan Tasks disetujui 31 Desember 2026.

Alamat coba (tidak masuk katalog): https://karyaria-eight.vercel.app/coba/balap-karung/index.html. Isinya salinan hasil build di `Karyaria/frontend/public/coba/balap-karung/`, jadi perlu disalin dan di-push ulang tiap ada perubahan (dengan izinmu).

Tugas dicentang hanya bila sudah terbukti. Tiap tahap ditutup dengan penjelasan singkat apa yang dibuat dan kenapa.

## Tahap 1. Siapkan proyek
- [x] Buat susunan `frontend/` dengan TypeScript, Vite, Vitest, dan Three.js
- [x] Arena 3D kosong (tanah dan langit) 16:9 yang mengikuti ukuran jendela
- [x] `npm run dev`, `cek`, `test`, dan `build` berjalan

## Tahap 2. Aturan lompatan
- [x] Nilai ketukan: Pas, Lumayan, Kecepetan, Telat
- [x] Irama naik dan kembali nol
- [x] Jatuh dan bangun lagi
- [x] Uji otomatis untuk tiap batas waktu, di 60 Hz dan 120 Hz

## Tahap 3. Coba rasa lompatannya
- [x] Satu pelari bentuk sederhana dilihat dari belakang, dengan lingkaran kapur di titik pendaratan
- [x] Bisa diketuk di HP asli (lewat alamat coba, karena server Wi-Fi tidak terjangkau dari HP)
- [ ] Angka kelancaran terlihat di HP (paling sedikit 30 gambar per detik)
- [x] **Kamu mencobanya, lalu angka waktunya disetel** sebelum lanjut (dinilai enak, angka awal dipakai)

## Tahap 4. Lomba
- [x] Lintasan 45 m empat jalur, kamera mengikuti dari belakang
- [x] Tiga lawan dengan gaya berbeda
- [x] Finis, peringkat, dan waktu
- [x] Jalur kemajuan di bagian atas

## Tahap 5. Tampilan lengkap
- [x] Lapangan, umbul-umbul, penonton, dan peserta 3D sesuai StyleGuide
- [x] Efek kecepatan: sudut pandang melebar, garis angin, debu
- [x] Grafis dikurangi sendiri bila tersendat
- [x] Menu, hitung mundur, jeda, dan hasil
- [x] Bunyi dan tombol suara
- [x] Mode gerak dikurangi
- [x] Ambil tangkapan layar laptop dan HP, lalu kritik hasilnya

## Tahap 6. Sambungkan ke Karyaria
- [x] Pesan `siap`, `mulai`, dan `selesai`
- [x] `game.json` dan `sampul.webp`
- [x] `npm run pasang`, dengan folder hasil masih diabaikan git
- [x] Coba di Karyaria lokal lewat Edge atau Chrome: skor dan rekor tercatat (Edge, ketukan otomatis)

## Tahap 7. Uji
- [ ] Satu lomba penuh di laptop
- [ ] Satu lomba penuh di HP asli, dipegang mendatar
- [x] Hasil build paling besar 2 MB (terpasang 0,82 MB)
- [ ] Kelancaran terukur di laptop dan HP asli
- [ ] Kamu merasa ketukannya adil

## Tahap 8. Rilis (masing-masing menunggu izinmu)
- [ ] Buat repo `balap-karung` di GitHub, lengkap dengan README dan lisensi
- [ ] Pasang versi rilis ke Karyaria (isi `tanggalRilis` di `frontend/katalog/game.json`, ubah `SUDAH_RILIS` di `frontend/alat/pasang.ts` jadi `true`)
- [ ] Hapus alamat coba `frontend/public/coba/balap-karung/` di Karyaria
- [ ] Commit dan push Karyaria, lalu mainkan di https://karyaria-eight.vercel.app
