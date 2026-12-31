# Estafet 17-an

Game lomba 17 Agustus 3D untuk browser: satu regu estafet **balap karung, lalu balap sepeda, lalu makan kerupuk**, melawan tiga regu komputer. Dirilis 31 Desember 2026, menggantikan Balap Karung (versi 1), sehingga repo dan foldernya masih bernama `balap-karung`. Daftar pekerjaannya ada di [Tasks.md](Tasks.md).

**Mainkan: https://karyaria-eight.vercel.app/main/estafet-17an**

Game ini dipajang di [Karyaria](https://github.com/murdifin15/karyaria), etalase karya digital yang punya repo sendiri. Repo ini berisi kode sumbernya, sedangkan Karyaria hanya menyimpan hasil jadinya.

Rencananya ada di [PRD.md](PRD.md), dan tampilannya di [StyleGuide.md](StyleGuide.md).

## Cara main

| Bagian | HP | Laptop |
|---|---|---|
| Balap karung | Ketuk saat karung menyentuh tanah | Spasi, Enter, atau klik |
| Balap sepeda | Tahan untuk mengayuh, geser untuk menghindar | Tahan Spasi atau panah atas, panah kiri dan kanan |
| Makan kerupuk | Ketuk saat kerupuk tepat di mulut | Spasi, Enter, atau klik |

Jeda: tombol jeda, atau P di laptop. Skornya waktu total; makin kecil makin baik.

## Menjalankan

Semua perintah dijalankan dari folder `frontend`. Butuh Node.js 24 atau lebih baru.

```sh
cd frontend
npm install
npm run dev
```

Buka http://localhost:5600. Tambahan di alamat untuk mencoba: `?uji` menampilkan angka kelancaran dan panel untuk menyetel lompatan karung, `benih=3` mengulang lawan dan rintangan yang sama, dan `diam` mematikan efek goyang. Contoh: `http://localhost:5600/?uji&benih=3`.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Mencoba game sendirian, perubahan kode langsung terlihat |
| `npm run coba-hp` | Membuat hasil jadi dan menyajikannya, supaya bisa dibuka dari HP di Wi-Fi yang sama |
| `npm run cek` | Memeriksa tipe TypeScript |
| `npm test` | Menjalankan pengujian |
| `npm run pasang` | Membuat hasil jadi, lalu menyalinnya ke Karyaria |

`npm run pasang` hanya bekerja bila repo ini berada di dalam folder Karyaria:

```
Karyaria/              repo Karyaria
  backend/games/       hasil jadi tiap game
  Game/
    Balap Karung/      repo ini, diabaikan oleh git Karyaria
```

Setelah memasang, nyalakan ulang server Karyaria supaya perubahannya terlihat.

## Menayangkan perubahan

1. Jalankan `npm test`, lalu `npm run pasang`. Hasilnya masuk ke `backend/games/estafet-17an/` di Karyaria. Jangan mengubah isi folder itu langsung, karena dikosongkan setiap kali memasang.
2. Coba di Karyaria di laptop sendiri.
3. Commit dan push repo ini untuk menyimpan kode sumbernya. Langkah ini belum menayangkan apa pun.
4. Commit semua perubahan di `backend/games/estafet-17an/` sekaligus di repo Karyaria. Push ke `main` di sana langsung menayangkannya.

## Susunan

```
frontend/
  src/
    aturan/    karung, sepeda, kerupuk, regu lawan, dan hasil; tanpa gambar sehingga bisa diuji
    dunia/     3D: lapangan, anggota regu, sepeda, kerupuk, kamera
    layar/     menu, papan atas, spanduk bagian, jeda, hasil
  test/        pengujian
  katalog/     game.json dan sampul untuk Karyaria
  alat/        skrip pemasang ke Karyaria
```

## Lisensi

Kodenya [MIT](LICENSE). Semua gambar dan bunyinya dibuat lewat kode. Lisensi Three.js dan kedua hurufnya ikut disertakan di hasil jadi, dalam file `LISENSI-PAKET.txt`.
