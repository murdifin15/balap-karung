# Tasks: Balap Karung

**Sekarang: versi 1 sudah dirilis** di https://karyaria-eight.vercel.app/main/balap-karung. **Versi 2 (Estafet 17-an) dirilis 31 Desember 2026**: https://karyaria-eight.vercel.app/main/estafet-17an. Yang tersisa di tahap 12: bunyi baru belum kamu konfirmasi, dan kelancaran di HP belum diukur.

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
- [x] Rumput dan kerikil di sekitar lintasan (procedural instancing, ditambahkan sesudah rilis)
- [x] Tekstur PBR buatan kode pada tanah, rumput, karung, dan bambu (sesudah rilis)
- [x] Pelari berbentuk manusia bersendi: bahu, lengan bersiku, jongkok saat mendarat (sesudah rilis)
- [x] Penonton berbadan manusia yang menghadap pelari, dan wajah pada semua karakter (sesudah rilis)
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
- [x] Buat repo `balap-karung` di GitHub, lengkap dengan README dan lisensi
- [x] Pasang versi rilis ke Karyaria (isi `tanggalRilis` di `frontend/katalog/game.json`, ubah `SUDAH_RILIS` di `frontend/alat/pasang.ts` jadi `true`)
- [x] Hapus alamat coba `frontend/public/coba/balap-karung/` di Karyaria
- [x] Commit dan push Karyaria, lalu mainkan di https://karyaria-eight.vercel.app

---

# Versi 2: Estafet 17-an

Selama tahap 9 sampai 13, `npm run pasang` tidak dijalankan, supaya versi yang tayang tidak tersentuh.

## Tahap 9. Aturan tanpa gambar
- [x] Urutan bagian dan oper (karung 25 m, sepeda 80 m, kerupuk), waktu total dan per bagian
- [x] Sepeda: kayuh, pindah posisi, lubang, genangan, deret rintangan yang selalu punya celah
- [x] Kerupuk: ayunan, Pas, Lumayan, Meleset
- [x] Tiga regu lawan dengan gaya tiap bagian
- [x] Uji otomatis untuk tiap aturan

## Tahap 10. Coba rasanya (bentuk sederhana)
- [x] Sepeda bisa dimainkan di HP: **kamu mencoba**, lalu angkanya disetel (31 Desember 2026: sudah enak, angka tidak diubah)
- [x] Kerupuk bisa dimainkan di HP: **kamu mencoba**, lalu angkanya disetel (31 Desember 2026: sudah enak, angka tidak diubah)

## Tahap 11. Tampilan
- [x] Sepeda, pengayuh berkaki, lubang, dan genangan
- [x] Gawang kerupuk, kerupuk yang tergigit, tangan di belakang
- [x] Kamera tiap bagian dan peralihan oper
- [x] Papan atas, petunjuk tiap bagian, hasil dengan waktu per bagian
- [x] Mode gerak dikurangi
- [ ] Bunyi baru (kayuhan, bel, cipratan, kriuk): sudah dipasang, belum didengar
- [x] Tangkapan layar laptop dan HP, lalu kritik hasilnya (ukuran tiruan 1280×720, 915×412, 667×375)

## Tahap 12. Uji
- [x] Satu estafet penuh di laptop dan di HP asli (laptop: otomatis lewat Karyaria dengan keyboard; HP: kamu)
- [ ] Kelancaran terukur di HP
- [x] Hasil build paling besar 2 MB (0,75 MB)
- [x] Kamu merasa ketiga bagiannya adil (jawabanmu: enak)

## Tahap 13. Rilis
- [x] `game.json` dan sampul baru
- [x] Pasang sebagai `estafet-17an`, keluarkan `balap-karung` dari katalog
- [x] Perbarui README
- [x] Commit, push, dan mainkan di situs tayang

