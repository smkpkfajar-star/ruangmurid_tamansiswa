# Studio Media Interaktif

Portal katalog media pembelajaran dan Studio Generator Prompt untuk SMK Tamansiswa Jetis Yogyakarta. Dibuat dengan HTML, CSS, dan JavaScript biasa: tanpa server, tanpa proses build, tanpa CDN.

## Menjalankan

- **Di komputer sendiri:** klik dua kali `index.html`.
- **Dari HP di jaringan sekolah:** jalankan `python -m http.server 8000` di folder ini, lalu buka `http://IP-KOMPUTER:8000` di HP.
- **Di internet:** unggah seluruh folder ini ke Vercel, Netlify, atau GitHub Pages.

## Menambah media ke katalog

1. Simpan gambar 16:9 di `assets/thumbnails/`, misalnya `game-saya.jpg`. Prompt untuk membuatnya ada di Studio, mode **Thumbnail**: tempel ke AI pembuat gambar, lalu ubah ukuran hasilnya menjadi 840 × 472 px. Sampul di Ruang Murid wajib berukuran itu dan berformat JPG atau PNG.
2. Jika media dalam bentuk ZIP, ekstrak ke `media/game-saya/` sampai ada `media/game-saya/index.html`. Jika sudah online, salin URL-nya.
3. Buka `data/catalogData.js`, salin satu blok `{ ... },`, lalu ubah isinya.

Contoh yang sudah jadi ada di `media/misi-agripreneur/` (RPG 2D) dan `media/komponen-motor-3d/` (simulasi 3D). Materi dan soalnya bisa diganti lewat `data.js` di tiap folder; caranya ada di `README.txt`.

Katalog hanya menampilkan media yang `playUrl`-nya sudah terisi. Entri lain tetap tersimpan di `catalogData.js` sebagai draf dan tampil sendiri begitu `playUrl` diisi. Chip jurusan serta pilihan kelas dan genre juga mengikuti media yang tampil.

| Kolom | Isi |
| --- | --- |
| `id` | Kode unik, huruf kecil dan tanda hubung |
| `title`, `subject`, `author`, `summary` | Judul, mata pelajaran, pembuat, ringkasan |
| `department` | Kode jurusan dari `data/schoolConfig.js`: `UMUM` (normada dan mapel lain), `RPL`, `DKV`, `TITL`, `TSM`, `TKR` |
| `grade` | `X`, `XI`, atau `XII` |
| `genre` | Salah satu `id` di `genres`, `data/schoolConfig.js`, misalnya `rpg-2d` atau `percobaan-virtual` |
| `thumbnail` | `./assets/thumbnails/game-saya.jpg` |
| `playUrl` | `./media/game-saya/index.html` atau URL. Selama dikosongkan, media tidak tampil di katalog |
| `embeddable` | `true` = dimainkan di dalam portal. `false` = dibuka di tab baru, untuk situs yang menolak ditampilkan di dalam situs lain |
| `promptPresetId` | Opsional. Id preset untuk tombol "Gunakan sebagai Basis Prompt" |
| `phase`, `kkm`, `duration`, `learningObjectives`, `controls`, `tags`, `updatedAt` | Opsional. Tampil di Detail; `tags` dipakai pencarian. KKM kosong memakai nilai di `schoolConfig.js` |

Jika katalog kosong setelah disunting, biasanya ada koma atau tanda kutip yang hilang di `data/catalogData.js`.

**Keamanan:** game di folder `media/` berjalan di alamat yang sama dengan portal, jadi bisa membaca draft dan preset yang tersimpan di browser. Pasang hanya game dari pembuat yang dipercaya.

## Studio Prompt

Dari satu isian, Studio menyusun dokumen rancangan bahan ajar, storyboard, dan prompt untuk AI yang membangun medianya. Hasilnya tampil di panel kanan selagi guru mengetik.

| Langkah | Isi |
| --- | --- |
| A Identitas | Tipe media, impor berkas mengajar, judul, mapel, kelas, cakupan materi, satu tujuan pembelajaran |
| B Deskripsi | Deskripsi umum media |
| C Flowchart | Kerangka alur: satu baris satu kotak. Bagannya digambar otomatis dan bisa diunduh sebagai PNG |
| D Implementasi | Penerapan di kelas dan jadwal pengembangan per minggu |
| E Storyboard | Satu kartu tiap scene: treatment, visual, gambar mockup, narasi, suara, dan interaksi |
| F Prompt | Aturan teknis untuk AI pembuat media, dalam tujuh kelompok (F1 sampai F7) |
| Unduh | Daftar periksa, dokumen Word dan PDF, prompt, dan berkas proyek |

Cara tercepat: isi langkah A, klik **Isi Semua dengan Templat**, lalu sunting hasilnya. Langkah B sampai E mengikuti langkah A selama belum disunting. Tautan **Kembalikan ke otomatis** membatalkan suntingan.

**Isi Semua dengan AI** tidak tersambung langsung ke AI, jadi tidak perlu kunci API dan tidak ada yang terkirim sendiri:

1. Klik **Buka ChatGPT**, **Buka Gemini**, atau **Buka Claude**. Permintaannya ikut tersalin.
2. Di tab AI, tekan `Ctrl+V`, kirim, lalu tunggu jawabannya selesai. Jawabannya berbentuk kode.
3. Salin seluruh jawaban itu, kembali ke Studio, lalu tekan `Ctrl+V`. Isinya langsung masuk.

Bagian yang tidak diyakini AI ditandai `[PERIKSA: …]` dan muncul di daftar periksa.

Dokumennya ada tiga, dengan kertas A4, F4, atau Letter:

- Rancangan bahan ajar A sampai E.
- `1_storyboard.docx`, sesuai "Template Storyboard - SMK" dari pelatihan.
- `4_atribut.docx`, berisi atribut media dan daftar sumber aset.

Gambar scene diperkecil menjadi paling besar 800 piksel dan disimpan di browser. Jika penyimpanan browser penuh, tulisannya tetap tersimpan tetapi gambarnya tidak. Klik **Simpan proyek** untuk menyimpan semuanya sebagai berkas `.json`.

Kalimat templat, jadwal awal, ukuran kertas, dan daftar pilihan ada di `data/designData.js`. Isian otomatis disusun `js/modules/design.js`, bagan alur `flowchart.js`, isi ketiga dokumen `designDoc.js`, berkas Word `docxWriter.js`, serta permintaan dan jawaban AI `aiFill.js`. Tampilannya ada di `studioView.js`, `designView.js`, `previewView.js`, dan `aiView.js`.

### Tipe media dan impor berkas

Guru memilih tipe media, mengimpor berkas mengajar, mencentang tujuan dan materinya, lalu mengklik **Jadikan prompt**.

- Kategori dan tipe media ada di `data/schoolConfig.js` (`genres`) dan `data/mediaTypes.js` (kata, syarat, dan isian awal tiap tipe).
- "Isi dari berkas mengajar" membaca `.docx`, `.pptx`, `.xlsx`, `.pdf`, `.txt`, `.md`, dan `.csv` di browser guru. Berkas tidak diunggah. Gambar, hasil pindai, serta format lama `.doc`, `.ppt`, dan `.xls` tidak didukung.
- Templat Word untuk CP, TP, dan ATP: `assets/templates/template-cp-tp-atp.docx`.
- Pembaca berkas: `js/modules/fileReader.js` dan `js/modules/pdfReader.js`. Pengenalan CP, TP, ATP, KKTP, dan materi: `js/modules/fileAnalysis.js`. Tampilannya: `js/modules/importView.js`.
- `js/vendor/pdf.min.js` adalah pdf.js 6.5.438 (Apache-2.0, lihat `pdf.LICENSE.txt`), hanya dimuat saat guru memilih PDF.

## Memilih dan menambah preset prompt

Daftar **Muat contoh atau preset** di Studio dikelompokkan: Kejuruan, Normatif & Adaptif, Mapel lain, dan Templat kosong. Jika mapel Anda belum ada, pilih tipe medianya, lalu klik **Mulai Baru**.

- **Untuk diri sendiri:** di langkah Unduh, klik **Simpan sebagai preset**. Preset hanya ada di browser itu.
- **Untuk dibagikan ke guru lain:** klik **Simpan proyek**, kirim berkasnya, lalu mereka klik **Buka proyek**.
- **Untuk semua pengunjung:** tambahkan `preset('preset-id', 'Nama di daftar', 'genre', { ... })` ke dalam salah satu `group(...)` di `data/promptPresets.js`. Cara termudah: salin satu preset bergenre sama, lalu ubah isinya. Preset pertama tiap genre jangan dipindah.

Draft dan preset pribadi tersimpan di browser. Keduanya hilang jika data browser dihapus, jadi simpan proyek yang penting sebagai berkas.

## Mengganti identitas sekolah

Ubah nama sekolah, jurusan, saran mata pelajaran, warna lencana, dan KKM di `data/schoolConfig.js`.

## Tes

`node --test` memeriksa preset, tipe media, pembaca dan pengenal berkas impor, templat Word, perakit prompt, isian otomatis, bagan alur, dokumen Word, jawaban AI, penyimpanan, kerangka storyboard, prompt thumbnail, data katalog, serta isi dan aturan skor Misi Agripreneur dan Komponen Motor 3D. Perlu Node.js (dicoba di v24).

## Lisensi

Space Grotesk, Inter, dan JetBrains Mono memakai SIL Open Font License. Teksnya ada di `assets/fonts/LICENSE.txt`. Font dan pustaka milik tiap media (misalnya three.js untuk media 3D) disertai lisensinya di folder media itu.
