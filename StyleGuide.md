# StyleGuide: Balap Karung

## 1. Konsep

**Lapangan kampung saat lomba 17 Agustus.** Bahan tampilannya diambil dari benda yang memang ada di sana: karung goni dengan cetakan stensil, garis kapur di tanah, umbul-umbul, spanduk kain, papan tulis untuk mencatat juara, dan bunyi kentongan.

Semuanya 3D dan dilihat dari balik karung pemain, supaya terasa ikut berlomba.

Satu hal yang harus diingat pemain: **lingkaran kapur di titik pendaratan**. Itulah penanda waktu ketuk.

## 2. Warna

| Nama | Kode | Dipakai untuk |
|---|---|---|
| Langit | `#9ED4EE` | Langit siang |
| Rumput | `#4C9A45` | Lapangan |
| Goni | `#CFA96B` | Karung, jalur tanah, tiang bambu |
| Merah umbul | `#D92D2A` | Umbul-umbul, tombol utama, tanda "jatuh" |
| Kapur | `#FBFBF6` | Garis lintasan, lingkaran waktu, teks di bidang gelap |
| Tinta stensil | `#1C3566` | Teks, garis tepi, papan tulis |

Cahaya, bayangan, kulit, dan kayu memakai versi lebih gelap atau terang dari enam warna itu, tanpa warna baru. Siang terik: satu matahari dengan bayangan tegas.

**Keterbacaan** (hasil hitung kontras): tinta di kapur 11,6, tinta di langit 7,5, tinta di goni 5,5, kapur di merah 4,6. Teks **tidak pernah** ditaruh langsung di rumput (3,4). Teks di atas lapangan selalu punya bidang latar.

## 3. Huruf

| Huruf | Dipakai untuk | Alasan |
|---|---|---|
| **Big Shoulders Stencil** (700 sampai 900) | Judul, hitung mundur, waktu, kata "Pas!" | Seperti cetakan stensil di karung beras |
| **Atkinson Hyperlegible Next** (400 dan 700) | Petunjuk, tombol, nama peserta | Tetap jelas di layar HP kecil |

Keduanya berlisensi OFL, dipasang lewat paket `@fontsource-variable`, dan ikut di dalam game, bukan diambil dari internet saat dimainkan.

Ukuran pada arena 960 × 540, dan ikut membesar atau mengecil bersama arena:

| Peran | Ukuran |
|---|---|
| Hitung mundur | 160 |
| Judul | 80 |
| "Pas!", "Jatuh!" | 56 |
| Waktu | 44 |
| Tombol dan petunjuk | 26 |
| Teks terkecil | 22 (sekitar 16 piksel di HP mendatar) |

Angka waktu digambar dengan lebar tetap per angka, supaya tidak bergoyang saat berjalan.

## 4. Tata letak

Arena 16:9, mengikuti ukuran jendela. Kamera berada rendah di belakang pemain, sedikit di atas kepalanya, menghadap garis finis. Empat jalur lurus menyempit ke kejauhan.

**Lomba**

```
┌────────────────────────────────────────────────┐
│ 12,48      kemajuan: ··2··K···4·3··▌FINIS    ❚❚│
│ ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼  ▌ FINIS ▐  ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ │
│ penonton  ╲        ╱ ╱ ╲ ╲        ╱  penonton  │
│            ╲     ☺ ╱   ╲ ☺       ╱             │
│             ╲     ╱  ◯  ╲    ☺  ╱              │
│              ╲   ╱  KAMU  ╲    ╱               │
│               ╲ ╱  [ 1 ]   ╲  ╱   irama ▮▮▯▯   │
└────────────────────────────────────────────────┘
```

Pemain berada di jalur kedua, supaya lawan terlihat di kiri dan kanan. Lingkaran kapur ada di depan karung, sehingga tidak tertutup badannya. Lawan yang tertinggal di belakang tetap terlihat di jalur kemajuan.

**Menu**

```
┌────────────────────────────────────────────────┐
│   ┃▔▔▔▔▔▔▔▔▔  BALAP KARUNG  ▔▔▔▔▔▔▔▔▔┃  🔊    │  spanduk di dua tiang bambu
│   ┃▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁┃        │
│        Ketuk saat karung menyentuh tanah.      │
│                   [ Mulai ]                    │
│   peserta bersiap di garis start               │
└────────────────────────────────────────────────┘
```

**Hasil** (papan tulis di tepi lapangan)

```
┌──────────── papan tulis ────────────┐
│ Kamu juara 2                        │
│ 1  Sari                      26,10  │
│ 2  Kamu                      27,45  │
│ 3  Ujang                       —    │
│ 4  Pak Karto                   —    │
│ Rekormu: 27,45                      │
│ [ Main lagi ]                       │
└─────────────────────────────────────┘
```

Nama rata kiri, waktu rata kanan. Spanduk dan tombol di menu rata tengah.

## 5. Peserta

Model 3D yang dibuat lewat kode: badan, kepala, ikat kepala, dan karung, berbentuk halus dan membulat. Karungnya bertekstur anyaman goni. Tiap karung punya cetakan stensil dan nomor berbeda **di sisi belakang**, misalnya "BERAS PULEN" atau "GULA PASIR", tanpa merek asli.

Pemain dikenali dari nomor 1, ikat kepala merah putih, dan tulisan "Kamu". Warna bukan satu-satunya pembeda.

**Permukaan (PBR).** Ditambahkan sesudah rilis atas permintaan pengguna. Tanah, rumput, karung goni, dan bambu punya peta warna, tonjolan, dan kekasaran, semuanya dibuat lewat kode. Warnanya tetap dari palet; teksturnya hanya memberi terang gelap. Bambu sedikit mengilap, lainnya kusam. Tonjolan goni sengaja lemah supaya stensil tetap terbaca. Penonton, rumah, dan pohon tetap polos supaya pelari menonjol. Saat grafis dihemat (tingkat 2), permukaannya kembali ke bahan sederhana.

## 6. Gerak dan bunyi

- Kamera ikut naik turun sedikit mengikuti lompatan.
- Irama makin tinggi: sudut pandang melebar, garis angin di tepi layar, dan umbul-umbul lewat makin cepat.
- Saat mendarat, karung sedikit gepeng lalu kembali, dengan debu kecil.
- Jatuh: pelari terjerembap, debu lebih besar, kamera tersentak pendek.
- Satu momen perayaan: **tali finis putus** dan umbul-umbul berkibar.
- Bila perangkat meminta gerak dikurangi: kamera tidak naik turun, melebar, atau tersentak, dan tanpa garis angin serta kibaran. Lompatan tetap ada, karena itu inti permainan.

| Kejadian | Bunyi |
|---|---|
| Hitung mundur | Kentongan |
| Mendarat | Gedebuk pelan |
| "Pas" | Ketukan kentongan bernada lebih tinggi |
| Jatuh | Gedebuk berat |
| Finis | Sorak pendek |

Semua bunyi punya pasangan tampilan, jadi game tetap bisa dimainkan tanpa suara.

## 7. Kata-kata

| Saat | Tulisan |
|---|---|
| Ketukan | "Pas!", "Lumayan", "Kecepetan!", "Telat" |
| Menu | "Ketuk saat karung menyentuh tanah." |
| Tombol | "Mulai", "Jeda", "Lanjutkan", "Ulangi", "Main lagi" |

Kalimat pendek dan santai, seperti panitia lomba berbicara.

## 8. Yang sengaja dihindari

Rancangan pertama yang terlintas adalah game kasual pada umumnya. Ini yang diganti:

| Pilihan umum | Diganti dengan | Alasan |
|---|---|---|
| Bilah waktu dengan zona hijau di bawah layar | Lingkaran kapur di titik pendaratan | Mata pemain tetap di lintasan |
| Huruf bulat menggelembung | Huruf stensil | Mengambil ciri cetakan karung |
| Kartu putih bersudut bulat | Spanduk dan papan tulis | Benda yang ada di lomba kampung |
| Hujan konfeti | Tali finis putus | Lebih khas, satu momen saja |
| Gambar datar tampak samping | 3D dari belakang pelari | Pemain merasa ikut berlomba |
