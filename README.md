# Balap Karung

Game balap karung 3D untuk browser, suasana lomba 17 Agustus. Pemain melompat di dalam karung dan harus mengetuk tepat saat mendarat; makin pas ketukannya, makin jauh lompatannya. Dirilis 31 Desember 2026; daftar pekerjaannya ada di [Tasks.md](Tasks.md).

**Mainkan: https://karyaria-eight.vercel.app/main/balap-karung**

Game ini dipajang di [Karyaria](https://github.com/murdifin15/karyaria), etalase karya digital yang punya repo sendiri. Repo ini berisi kode sumbernya, sedangkan Karyaria hanya menyimpan hasil jadinya.

Rencananya ada di [PRD.md](PRD.md), dan tampilannya di [StyleGuide.md](StyleGuide.md).

## Cara main

| Perangkat | Melompat | Jeda |
|---|---|---|
| HP | Ketuk arena | Tombol jeda |
| Laptop | Spasi, Enter, atau klik | Tombol P atau tombol jeda |

Ketuk sekali untuk melompat, lalu ketuk lagi saat karung menyentuh tanah. Terlalu cepat membuatmu jatuh.

## Menjalankan

Semua perintah dijalankan dari folder `frontend`. Butuh Node.js 24 atau lebih baru.

```sh
cd frontend
npm install
npm run dev
```

Buka http://localhost:5600. Tambahan di alamat untuk mencoba: `?uji` menampilkan angka kelancaran dan panel untuk menyetel lompatan, `benih=3` mengulang lawan yang sama, dan `diam` mematikan efek goyang. Contoh: `http://localhost:5600/?uji&benih=3`.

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

1. Jalankan `npm test`, lalu `npm run pasang`. Hasilnya masuk ke `backend/games/balap-karung/` di Karyaria. Jangan mengubah isi folder itu langsung, karena dikosongkan setiap kali memasang.
2. Coba di Karyaria di laptop sendiri.
3. Commit dan push repo ini untuk menyimpan kode sumbernya. Langkah ini belum menayangkan apa pun.
4. Commit semua perubahan di `backend/games/balap-karung/` sekaligus di repo Karyaria. Push ke `main` di sana langsung menayangkannya.

## Susunan

```
frontend/
  src/
    aturan/    lompatan, lawan, dan lomba, tanpa gambar sehingga bisa diuji
    dunia/     3D: lapangan, pelari, kamera
    layar/     menu, papan atas, jeda, hasil
  test/        pengujian
  katalog/     game.json dan sampul untuk Karyaria
  alat/        skrip pemasang ke Karyaria
```

## Lisensi

Kodenya [MIT](LICENSE). Semua gambar dan bunyinya dibuat lewat kode. Lisensi Three.js dan kedua hurufnya ikut disertakan di hasil jadi, dalam file `LISENSI-PAKET.txt`.
