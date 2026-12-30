# Product Requirements Document (PRD)
## Portal Media Pembelajaran Interaktif & Studio Generator Prompt Karya

**Versi:** 1.0  
**Target Platform:** Web Application (Desktop, Tablet, Mobile)  
**Lingkungan Penerapan:** Sekolah Menengah Kejuruan (Default: SMK Tamansiswa Jetis Yogyakarta — dapat dikustomisasi untuk sekolah mana pun)

---

## 1. Latar Belakang & Tujuan

Guru dan siswa sering memiliki ide kuat untuk media pembelajaran interaktif berbasis web (seperti game RPG 2D, simulasi praktik, atau kuis gamifikasi), namun terkendala pada dua hal:
1. **Belum adanya satu portal terpusat** untuk mengoleksi, mengelompokkan, dan memainkan karya media pembelajaran interaktif lintas jurusan secara rapi.
2. **Kesulitan menyusun prompt teknis yang presisi** untuk AI *coding assistant* agar karya yang dihasilkan benar-benar stabil, responsif lintas perangkat (rasio 16:9, kontrol sentuh & keyboard), mudah diganti materinya (`data.js`), dan bisa dijalankan secara *offline* dalam bentuk paket ZIP tanpa bergantung pada CDN eksternal.

**Tujuan Produk:**
- Menyediakan **Portal Katalog Media Pembelajaran Interaktif** yang mudah dijelajahi berdasarkan jurusan, kelas, mata pelajaran, dan genre media.
- Menyediakan **Studio Generator Prompt Otomatis Kustom** yang mengubah standar teknis pembuatan media (berbasis blueprint *Misi Agripreneur — RPG 2D*) menjadi formulir terstruktur yang dapat dikustomisasi sepenuhnya oleh guru maupun siswa tanpa perlu menghafal struktur prompt panjang.
- Menghasilkan output prompt siap tempel (`.md` / `.txt`) sekaligus **kerangka `storyboard.md` pendamping** yang sinkron dengan konfigurasi formulir.

---

## 2. Target Pengguna (Persona)

| Persona | Peran | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Guru Mapel / Guru Produktif** | Pembuat prompt & kurator materi | Menyusun prompt game/simulasi sesuai CP & ATP Kurikulum Merdeka dengan cepat, menyimpan preset mapelnya, dan membagikan link media ke siswa. |
| **Siswa (Kelas X–XII)** | Pemain & kreator muda | Mencari dan memainkan media pembelajaran sesuai jurusan/mapel di HP atau laptop lab komputer, serta belajar membuat media interaktif untuk proyek PjBL/UKK. |
| **Tim Kurikulum / Admin Portal** | Pengelola repositori sekolah | Menambah entri media baru ke katalog melalui file data terstruktur tanpa harus mengubah kode inti website. |

---

## 3. Ruang Lingkup Fitur (Prioritas MoSCoW)

### Must Have (Wajib Ada di v1.0)
1. **Katalog Media Interaktif:**
   - Daftar kartu media dengan thumbnail, judul, lencana jurusan, kelas/fase, mapel, genre, nama pembuat, dan tombol aksi (**Mainkan** & **Detail**).
   - Pencarian *real-time* (judul, mapel, pembuat, kata kunci) dan filter kombinasi: Jurusan (`RPL`, `DKV`, `TITL`, `TSM`, `TKR`, `Umum/PKWU`), Kelas (`X`, `XI`, `XII`), serta Genre (`RPG 2D`, `Simulasi Praktik`, `Visual Novel`, `Kuis Gamifikasi`).
   - Halaman/Modal Detail Media berisi tujuan pembelajaran, indikator KKM/skor, petunjuk kontrol, kredit pembuat, tombol **Mainkan di Layar Penuh / Tab Baru**, serta tombol **Gunakan sebagai Basis Prompt** (langsung memuat preset terkait ke Studio Generator).

2. **Studio Generator Prompt Otomatis (Custom Prompt Builder):**
   - **Pemilih Preset Genre & Demo Cepat:** Tersedia preset siap muat (termasuk preset lengkap *Misi Agripreneur — RPG 2D Desa Minamakmur*) agar pengguna bisa melihat contoh hasil jadi lalu memodifikasinya.
   - **Formulir Kustomisasi 7 Bagian (Stepper / Tab):**
     1. *Identitas & Kurikulum*: Judul karya, subjudul/tema latar, jurusan, mata pelajaran, kelas/fase, deskripsi singkat, rasio layar (`16:9` default), gaya visual & bahasa.
     2. *Sumber Materi & Aset*: Nama file sumber (`storyboard.md`), aturan ketat anti-mengarang materi, daftar aset gambar (karakter 4 arah, NPC + potret, bangunan, peta, cover), musik latar & sumber aset.
     3. *Struktur Proyek & Arsitektur*: Pilihan mode paket *single-folder offline* (HTML/CSS/JS murni, tanpa framework, tanpa server, tanpa CDN), pemisahan `data.js`, dan file `README.txt`.
     4. *Layar, Alur & Struktur Misi*: Konfigurasi Layar Judul, Prolog (lokasi awal, nama NPC mentor, jumlah halaman dialog), daftar dinamis **Level & Misi** (tambah/edit/hapus level, judul misi, lokasi tujuan, NPC, jenis aktivitas), nama panel aktivitas, serta Laporan Akhir Petualangan.
     5. *Peta, Kontrol & HUD*: Daftar dinamis **Lokasi Peta** (tambah/hapus titik lokasi), kontrol keyboard (`WASD`/Panah, `E`, `M`), kontrol sentuh (joystick virtual + tombol aksi kontekstual), kompas penunjuk arah, serta konfigurasi isi modal *Cara Bermain*, *Info Materi & Kredit*, dan *Pengaturan Suara*.
     6. *Skor, Nyawa, Checkpoint & Audio*: Jumlah nyawa awal, aturan pengurangan nyawa, kriteria bintang 1–3, mekanisme checkpoint & penalti gagal di misi terakhir (misal penalti `-50`, nyawa berkurang 1), penyimpanan `localStorage` dengan `try/catch`, serta musik latar & Web Audio API *fallback*.
     7. *Standar Lintas Perangkat & Alur Kerja AI*: Sakelar (*toggle*) untuk menyertakan/menyesuaikan blok **Tampilan Lintas Perangkat & Browser** (resolusi logis `1280x720`, scaling seragam, `100dvh`, `safe-area-inset`, `devicePixelRatio <= 2`, Pointer Events, Fullscreen API, daftar resolusi uji) serta **Alur Kerja 5 Fase** (rencana → versi dasar → misi & skor → audio & simpan → uji & README).
   - **Pratinjau Prompt Real-Time (*Live Preview*):**
     - Otomatis merakit teks prompt utuh setiap kali ada perubahan input.
     - Indikator kelengkapan (*completion meter*) dan peringatan jika ada kolom wajib yang masih kosong.
     - Informasi statistik: jumlah karakter, jumlah kata, dan estimasi token.
   - **Aksi Output & Manajemen Preset:**
     - **Salin Prompt** (1 klik ke clipboard + notifikasi toast).
     - **Unduh `.md` dan `.txt`** dengan nama file otomatis dari judul karya.
     - **Unduh Kerangka `storyboard.md` Pendamping** yang sudah terisi struktur prolog, lokasi peta, level, misi, dan tabel skor sesuai input formulir.
     - **Simpan/Muat Draft & Preset Kustom** ke `localStorage`, plus **Ekspor/Impor `.json`** agar guru bisa saling bertukar template konfigurasi.

3. **Halaman Panduan Alur Pembuatan Karya:**
   - Panduan visual 5 langkah bagi guru/siswa: *Rancang Materi → Generate Prompt & Kerangka Storyboard → Siapkan Aset → Bangun dengan AI → Uji & Publikasikan ke Portal*.

### Should Have (Sangat Disarankan)
- Mode **Embed Player** (memainkan media berbasis web langsung di dalam modal/halaman portal dengan tombol *Fullscreen*, dengan fallback "Buka di Tab Baru" jika situs tujuan memblokir `iframe`).
- Filter cepat "Hanya Media Siap Main" vs "Template Prompt".
- Sakelar Tema Terang/Gelap (*Light/Dark Mode*) yang tersimpan di `localStorage`.

### Could Have (Pengembangan Fase Berikutnya)
- Integrasi backend ringan (Supabase atau Google Sheets API) agar guru dapat mengirim karya baru langsung melalui formulir *Submit Karya* tanpa menyunting file JSON.
- Statistik jumlah dimainkan (*play counter*) dan ulasan singkat dari guru/siswa.

### Won't Have (Di Luar Cakupan v1.0)
- Sistem autentikasi kompleks (login siswa/LMS penuh dengan buku nilai).
- Hosting penyimpanan file ZIP raksasa di dalam *client-side* tanpa server (media ditautkan melalui folder statis `/media/` atau URL hosting masing-masing seperti Vercel/GitHub Pages).

---

## 4. Alur Pengguna Utama (User Flows)

### Alur A: Siswa Mencari & Memainkan Media
1. Siswa membuka Beranda Portal → memilih chip jurusan (misal `RPL` atau `Umum`) atau mengetik nama mapel di kolom pencarian.
2. Katalog memfilter kartu secara instan.
3. Siswa mengklik kartu media → membaca tujuan pembelajaran & panduan kontrol → klik **Mainkan Media**.
4. Media terbuka di player layar penuh / tab baru.

### Alur B: Guru Membuat Prompt Kustom untuk Karya Baru
1. Guru membuka menu **Studio Generator Prompt**.
2. Guru memilih **Preset Dasar** (misal: *RPG 2D Eksplorasi — Basis Misi Agripreneur*, *Simulasi Praktik*, *Visual Novel*, atau *Kuis Gamifikasi*).
3. Guru mengisi/memodifikasi formulir per langkah (Langkah 1 s.d. 7), misalnya mengganti judul, mapel, daftar lokasi peta, jumlah level/misi, jenis aktivitas, aturan skor, dan kredit pembuat.
4. Sambil mengisi, panel **Pratinjau Prompt** di sisi kanan langsung terbarui secara *real-time*.
5. Guru mengecek indikator kelengkapan (memastikan 0 kolom wajib kosong), lalu mengklik:
   - **Salin Prompt** untuk langsung ditempel ke AI *coding assistant*, atau
   - **Unduh `prompt-[judul].md`**, dan
   - **Unduh `storyboard-template-[judul].md`** sebagai lembar kerja penulisan materi.

---

## 5. Kebutuhan Non-Fungsional

- **Kinerja:** Waktu muat awal (*First Contentful Paint*) < 1,5 detik pada jaringan sekolah standar.
- **Ketahanan Offline:** Aplikasi tetap berjalan normal meski tanpa koneksi internet setelah aset lokal dimuat; tidak boleh rusak jika font eksternal gagal dimuat.
- **Responsivitas:** Tampil rapi tanpa *horizontal scroll* pada lebar layar `360px` (ponsel kecil) hingga `2560px` (layar ultrawide).
- **Aksesibilitas:** Kontras teks memenuhi WCAG AA (minimal 4.5:1), semua tombol dan input dapat dinavigasi dengan keyboard, ukuran area sentuh minimal `44px × 44px`.
- **Kemudahan Pemeliharaan:** Data katalog, taksonomi jurusan, dan template prompt dipisahkan dari logika antarmuka agar mudah diperbarui oleh guru/admin.
