# PRD: Balap Karung

Status: disetujui 31 Desember 2026, dirilis hari itu juga. Sebelum disetujui, diubah 31 Desember 2026 atas permintaan pengguna: gambar datar tampak samping diganti 3D tampak belakang.

## 1. Ringkasan

Balap Karung adalah game lomba 17 Agustus yang dimainkan langsung di Karyaria. Pemain melompat di dalam karung dan beradu cepat melawan tiga peserta. Tampilannya 3D, dilihat dari belakang pelari. Kendalinya satu ketukan: **ketuk tepat saat mendarat**.

## 2. Tujuan

- Bisa dipahami dalam sekali coba, tanpa membaca petunjuk panjang.
- Satu lomba singkat, sekitar 30 detik, sehingga orang mau mengulang untuk mengalahkan waktunya.
- Terasa menegangkan: pemain melihat lintasan dan lawan dari balik karungnya sendiri.
- Nyaman di HP (dipegang mendatar) dan di laptop.

## 3. Pengguna

Pengunjung Karyaria, dari anak-anak sampai orang dewasa. Tanpa daftar dan tanpa unduh.

## 4. Cara main

### 4.1 Lompatan

Pelari berada di udara sekitar 0,6 detik tiap lompatan. Di tanah, di titik ia akan mendarat (sedikit di depannya), ada lingkaran kapur yang mengecil dan menutup tepat saat mendarat. Waktu ketukan menentukan lompatan berikutnya.

| Ketukan | Jarak dari saat mendarat | Akibat |
|---|---|---|
| **Pas** | paling jauh 0,08 detik | Lompatan jauh (1,3 m), irama naik |
| **Lumayan** | paling jauh 0,18 detik | Lompatan biasa (1,0 m), irama tetap |
| **Kecepetan** | diketuk saat masih di udara, di luar dua rentang di atas | Jatuh, rugi sekitar 1,2 detik, irama kembali nol |
| **Telat** | sesudah mendarat lebih dari 0,18 detik, atau tidak mengetuk | Pelari berhenti; ketukan berikutnya lompatan pendek, irama kembali nol |

**Irama** punya empat tingkat. Tiap "Pas" menaikkan satu tingkat, sehingga lompatan sedikit lebih jauh dan lebih cepat. Pada irama penuh, jarak "Pas" menjadi 1,6 m.

Rincian yang ditetapkan saat membangun:

- Lompatan pendek (sesudah "Telat") sejauh 0,6 m.
- "Pas" melompat 1,3 m pada irama pertama, lalu bertambah 0,1 m tiap tingkat. Lama di udara berkurang 0,015 detik tiap tingkat.
- Sesudah jatuh dan bangun, ketukan berikutnya lompatan biasa.
- Dua ketukan yang jaraknya kurang dari 0,12 detik dianggap satu.
- Panel "Setel" (rentang "Pas" dan "Lumayan", lama di udara, geseran ketukan) dan angka kelancaran hanya muncul di alamat yang berakhiran `?uji`.

Semua angka di atas adalah angka awal. Angkanya disetel saat game dicoba, dan dokumen ini diperbarui.

### 4.2 Lomba

- Panjang lintasan 45 m.
- Urutannya: menu, hitung mundur 3-2-1, lomba, lalu hasil.
- Ketukan sebelum aba-aba mulai diabaikan, tanpa hukuman.
- Lomba berakhir saat pemain menyentuh garis finis. Peringkat dihitung pada saat itu.

### 4.3 Lawan

Tiga peserta digerakkan komputer, masing-masing punya gaya yang terasa berbeda.

| Nama | Gaya |
|---|---|
| Ujang | Stabil, jarang jatuh |
| Sari | Cepat, tetapi sesekali jatuh |
| Pak Karto | Lambat di awal, kencang di akhir |

Kecepatan lawan tidak berubah mengikuti pemain, sehingga rekor waktu berarti.

Waktu tengah dari ribuan lomba tiruan: Sari sekitar 22 detik (antara 19 dan 29, tergantung berapa kali jatuh), Pak Karto 23 detik, Ujang 24 detik. Pemain yang selalu "Pas" finis sekitar 16 detik, dan yang selalu "Lumayan" sekitar 30 detik.

### 4.4 Skor

Skor adalah waktu sampai finis dalam detik, dengan dua angka di belakang koma. **Makin kecil makin baik.** Skor dikirim setiap kali pemain finis, di peringkat berapa pun.

## 5. Layar

| Layar | Isi |
|---|---|
| Menu | Judul, cara main dalam satu kalimat, tombol Mulai, tombol suara |
| Lomba | Waktu, peringkat, jalur kemajuan keempat peserta, irama, tombol jeda |
| Jeda | Lanjutkan, Ulangi |
| Hasil | Peringkat, waktu, rekor terbaik, tombol Main lagi |

## 6. Kendali

| Perangkat | Melompat | Jeda |
|---|---|---|
| HP | Ketuk di mana saja pada arena | Tombol jeda |
| Laptop | Spasi, Enter, atau klik | Tombol P atau tombol jeda |

Game berhenti sendiri saat tab disembunyikan. Selama dijeda, lompatan, lawan, dan waktu ikut berhenti; setelah Lanjutkan ada hitung mundur 3 detik. Bila gambar tersendat (di bawah 40 per detik selama 2 detik), ketajaman dikurangi, lalu bayangan dimatikan dan penonton dikurangi.

## 7. Sambungan ke Karyaria

Mengikuti bagian 6 di PRD Karyaria.

- Game kirim `siap`, menerima `mulai` berisi `skorTerbaik`, lalu mengirim `selesai` berisi `skor`.
- Nilai `sumber` pada pesan adalah `"lapakgame"`, nama lama yang sengaja dipertahankan.
- Game jalan di dalam bingkai terbatas, jadi **tidak memakai `localStorage` atau cookie**. Rekor disimpan Karyaria.
- Bila dibuka sendiri tanpa Karyaria, game tetap bisa dimainkan, hanya tanpa rekor.

Isi `game.json`:

```json
{
  "judul": "Balap Karung",
  "deskripsi": "Ketuk tepat saat mendarat dan jadi yang pertama sampai finis.",
  "kategori": "refleks",
  "sampul": "sampul.webp",
  "rasio": "16:9",
  "kontrol": {
    "keyboard": "Spasi atau Enter untuk melompat, P untuk jeda",
    "sentuh": "Ketuk arena tepat saat mendarat"
  },
  "skor": { "urutan": "terendah", "satuan": "detik" },
  "tanggalRilis": "diisi saat rilis"
}
```

## 8. Di luar lingkup sekarang

- Main berdua atau lewat internet.
- Pilih karakter, ganti karung, atau toko.
- Lomba bertingkat atau tingkat kesulitan.
- Pindah jalur. Tiap peserta tetap di jalurnya, dan kendalinya tetap satu ketukan.
- Papan peringkat antarpemain.

## 9. Rekomendasi Stack

| Bagian | Pilihan | Alasan |
|---|---|---|
| Bahasa | TypeScript | Sama dengan Karyaria dan Pacuan Kuda, dan salah ketik ketahuan sebelum dijalankan |
| Build | Vite | Cepat, dan hasilnya hanya file statis |
| Gambar 3D | Three.js | Sudah dipakai Pacuan Kuda, dan memberi rasa kedalaman serta kecepatan dari belakang pelari |
| Model 3D | Dibuat lewat kode | Tidak ada file model yang diunduh, jadi tetap ringan dan tanpa urusan lisensi |
| Tombol dan tulisan | HTML dan CSS di atas game | Lebih tajam di layar kecil dan bisa dipakai dengan keyboard |
| Suara | Web Audio bawaan browser | Bunyi dibuat lewat kode, tanpa file dan tanpa urusan lisensi |
| Uji | Vitest | Aturan lompatan bisa diuji tanpa membuka game |
| Server | Tidak ada | Semua berjalan di browser |

**Alternatif:** gambar datar dengan Canvas 2D lebih ringan dan lebih cepat dibuat, tetapi rasa kedalaman dari belakang harus diakali. Babylon.js lebih lengkap, tetapi lebih besar. Unity atau Godot jauh lebih berat untuk web.

## 10. Susunan teknis

```
Balap Karung/
  PRD.md  StyleGuide.md  Tasks.md
  backend/            kosong, game ini tidak butuh server
  frontend/
    src/
      aturan/         lompatan, lawan, lomba (tanpa gambar, bisa diuji)
      dunia/          3D: lapangan, pelari, kamera
      layar/          menu, papan atas, jeda, hasil
      suara.ts
      penghubung.ts   pesan ke Karyaria
      main.ts
    katalog/          game.json dan sampul.webp
    alat/pasang.ts    menyalin hasil build ke Karyaria
    test/
```

`npm run pasang` menyalin hasil build ke `Karyaria/backend/games/balap-karung`. Selama game belum siap rilis, folder itu diabaikan git, sehingga game setengah jadi tidak ikut tayang.

Sesuai aturan satu proyek satu repo, game ini nanti punya repo sendiri, `balap-karung`.

## 11. Syarat kualitas

- Ketukan terasa langsung: waktu dinilai dari saat jari menyentuh, bukan saat diangkat.
- Gerak sama cepat di layar 60 Hz maupun 120 Hz.
- Hasil build paling besar 2 MB.
- Lancar: 60 gambar per detik di laptop, paling sedikit 30 di HP kelas menengah. Bila tersendat, grafis dikurangi sendiri.
- Ketukan dinilai memakai jam sentuhan, bukan jumlah gambar, sehingga rentang "Pas" sama di HP lambat maupun cepat.
- Semua gambar dan bunyi buatan sendiri.
- Tombol bisa dipakai dengan keyboard, dan fokusnya terlihat.

## 12. Balap Karung dianggap selesai bila

- Satu lomba bisa diselesaikan di laptop dan di HP asli.
- Skor dan rekor tercatat di Riwayat main Karyaria.
- Kamu sendiri merasa ketukannya adil: tidak pernah merasa sudah pas tetapi dianggap meleset.

## 13. Risiko

| Risiko | Penanganan |
|---|---|
| Ketukan terasa tidak adil karena layar HP telat merespons | Rentang "Pas" dan "Lumayan" dilonggarkan setelah dicoba di HP asli |
| Membosankan setelah dua kali main | Irama membuat tempo berubah, dan lawan punya gaya berbeda |
| 3D tersendat di HP | Kelancaran diukur sejak tahap 3; bayangan dan penonton dikurangi |
| Dari belakang, saat mendarat sulit dikira | Lingkaran kapur ada di depan pelari, ditambah bayangan di tanah; diuji di tahap 3 |
| Pelari buatan kode terlihat seperti boneka | Dinilai di tahap 5; bila kurang, bentuknya dipahat di Blender seperti Pacuan Kuda |
| Panel browser di aplikasi Claude tidak memuat game di dalam bingkai | Uji sambungan di Edge atau Chrome biasa |
