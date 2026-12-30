# Quality Assurance & Release Checklist
## Portal Media Pembelajaran Interaktif & Studio Generator Prompt

Gunakan daftar verifikasi ini sebelum mempublikasikan portal ke server sekolah, Vercel, atau GitHub Pages.

---

## 1. Verifikasi Katalog Media
- [ ] Seluruh 5 media contoh awal (*seed data*) tampil rapi beserta thumbnail rasio 16:9 dan lencana jurusan yang kontras.
- [ ] Pencarian *real-time* mencocokkan judul, mata pelajaran, pembuat, dan tag tanpa lag.
- [ ] Kombinasi filter (Jurusan + Kelas + Genre) bekerja akurat; tombol "Reset Filter" mengembalikan seluruh item.
- [ ] Modal Detail Media menampilkan tujuan pembelajaran, kontrol, dan KKM dengan jelas.
- [ ] Tombol **"Gunakan sebagai Basis Prompt"** pada kartu/modal media berhasil membuka halaman Studio Prompt dengan preset yang sesuai langsung termuat.
- [ ] Jika hasil filter kosong, muncul *empty state* ramah dengan tombol pintas ke Studio Prompt.

---

## 2. Verifikasi Studio Generator Prompt
- [ ] Preset default **"Misi Agripreneur — RPG 2D"** termuat lengkap di 7 langkah formulir.
- [ ] Penggantian preset ke *Simulasi Praktik*, *Visual Novel*, dan *Kuis Gamifikasi* langsung menyesuaikan label & struktur teks di Live Preview.
- [ ] **Repeater Lokasi Peta:** bisa menambah lokasi baru, mengubah nama, dan menghapus lokasi, serta langsung tercermin di bagian `PERMAINAN DAN KONTROL`.
- [ ] **Repeater Level & Misi:** bisa menambah/menghapus level dan misi, serta otomatis memperbarui poin 3 pada bagian `LAYAR DAN ALUR`.
- [ ] **Toggle Modul Teknis:** mematikan/menyalakan *Standar Lintas Perangkat 16:9*, *Cara Kerja 5 Fase*, *Kontrol Sentuh*, atau *Web Audio Fallback* benar-benar menghapus/menambahkan blok terkait pada teks output.
- [ ] **Deteksi Kolom Kosong:** saat judul atau mapel dikosongkan, badge peringatan muncul dan klik peringatan langsung mengarahkan fokus ke tab & input terkait.
- [ ] Tidak ada token mentah `{{...}}` atau `undefined` / `null` yang bocor ke teks hasil prompt.

---

## 3. Verifikasi Ekspor, Storyboard & Penyimpanan
- [ ] Tombol **Salin Prompt** menyalin teks utuh ke clipboard (diuji pada HTTPS dan mode lokal) dan memunculkan toast konfirmasi.
- [ ] Tombol **Unduh `.md`** dan **Unduh `.txt`** menghasilkan file dengan nama ter-slugify rapi dan isi UTF-8 utuh (termasuk emoji HUD `❤️`, `🏅`, `★`, `●`, `←`).
- [ ] Mode pratinjau **Kerangka `storyboard.md`** menampilkan tabel prolog, daftar aset, dan daftar level/misi yang sinkron dengan input formulir, serta dapat diunduh sebagai `.md`.
- [ ] **Auto-save Draft:** setelah menyunting formulir lalu me-refresh halaman, isi terakhir tetap terjaga.
- [ ] **Simpan Preset Kustom & Ekspor/Impor JSON:** konfigurasi yang diekspor ke `.json` dapat diimpor kembali tanpa merusak state.
- [ ] Jika `localStorage` diblokir browser, aplikasi tetap berjalan normal tanpa error fatal (*uncaught exception*).

---

## 4. Verifikasi Responsivitas & Lintas Browser
Uji tampilan dan pastikan tidak ada elemen terpotong, tumpang tindih, atau *horizontal scroll* pada ukuran berikut:
- [ ] `360 × 640` (Ponsel kecil portrait — tombol editor/pratinjau mudah diakses)
- [ ] `390 × 844` (Ponsel modern)
- [ ] `768 × 1024` (Tablet portrait)
- [ ] `1366 × 768` (Laptop standar — *split-screen* Studio 55%/45% nyaman dipakai)
- [ ] `1920 × 1080` (Monitor Full HD)
- [ ] Diuji pada minimal 2 browser berbeda (Chrome/Edge dan Firefox/Safari).

---

## 5. Verifikasi Ketahanan Offline & Kualitas Kode
- [ ] Tidak ada panggilan CDN wajib yang menyebabkan tampilan rusak saat internet dimatikan.
- [ ] Tidak ada error pada DevTools Console selama seluruh alur uji coba.
- [ ] Input berisi karakter khusus HTML (`<script>`, `"`, `&`) aman di-escape saat ditampilkan di panel pratinjau.
- [ ] `README.md` tersedia dan menjelaskan cara menjalankan portal serta cara menambah media baru.
