# AI Execution Guide (PROMPT.md)
## Panduan Eksekusi Bertahap Membangun Portal Media & Studio Generator Prompt

> **Instruksi untuk AI Coding Assistant:**  
> Bacalah seluruh dokumen di folder `/docs` secara berurutan sebelum menulis satu baris kode pun:  
> 1. `docs/PRD.md`  
> 2. `docs/DESIGN.md`  
> 3. `docs/TECH_SPEC.md`  
> 4. `docs/STRUCTURE.md`  
> 5. `docs/PROMPT_TEMPLATES.md`  
> 6. `docs/CONTENT.md`  
> 7. `docs/CHECKLIST.md`

---

## Aturan Keras (Guardrails)

1. **Jangan menyederhanakan atau memotong blok prompt standar.** Preset default *Misi Agripreneur* pada Studio Generator Prompt wajib menghasilkan seluruh 11 bagian (Pembuka, Sumber, Struktur Proyek, Layar & Alur, Permainan & Kontrol, HUD, Aturan Skor/Nyawa/Checkpoint, Audio, Desain & Kualitas, Cara Kerja 5 Langkah, serta Tampilan Lintas Perangkat & Browser lengkap dengan rumus skala 16:9 dan daftar 6 resolusi uji).
2. **Jangan sisakan variabel mentah `{{...}}`** pada output prompt akhir. Jika kolom opsional dikosongkan, rapikan kalimatnya secara cerdas; jika kolom wajib kosong, tampilkan penanda `[ISI: NAMA KOLOM]` beserta peringatan interaktif di panel pratinjau.
3. **Zero CDN / Offline-Resilient:** Seluruh CSS, JS, dan ikon SVG harus berjalan lokal tanpa bergantung pada CDN eksternal agar website tetap dapat dibuka di lab komputer sekolah meski internet terputus.
4. **Pisahkan data dari logika:** Semua daftar media, profil jurusan, dan preset prompt berada di `/data/`.
5. **Anti-estetika generik AI:** Ikuti token warna, tipografi `Plus Jakarta Sans` + `JetBrains Mono`, dan layout *split-screen* pada `docs/DESIGN.md`.

---

## Rencana Eksekusi 5 Fase

### Fase 1 — Pondasi, Sistem Desain & Katalog Media
- Buat `index.html`, struktur folder sesuai `docs/STRUCTURE.md`, dan 4 berkas CSS (`tokens.css`, `base.css`, `layout.css`, `components.css`).
- Buat berkas data (`schoolConfig.js`, `catalogData.js`, `promptPresets.js`) berdasarkan `docs/CONTENT.md`.
- Bangun navigasi 3 tampilan (`#katalog`, `#studio`, `#panduan`) serta fitur lengkap halaman **Katalog Media**: pencarian *real-time*, filter chip jurusan, filter kelas & genre, kartu media 16:9, modal detail media, dan tombol **"Gunakan sebagai Basis Prompt"**.
- *Berhenti sejenak untuk verifikasi tampilan katalog desktop & mobile sebelum lanjut ke Fase 2.*

### Fase 2 — Mesin `promptEngine.js` & `storyboardGen.js`
- Implementasikan `js/modules/promptEngine.js` yang merakit 11 blok prompt secara modular sesuai `docs/PROMPT_TEMPLATES.md` untuk 4 genre (`rpg-2d`, `simulasi-praktik`, `visual-novel`, `kuis-gamifikasi`).
- Implementasikan validasi kolom wajib (`missingFields`) dan penghitung statistik (`chars`, `words`, `estimatedTokens`).
- Implementasikan `js/modules/storyboardGen.js` untuk menghasilkan berkas `storyboard.md` pendamping yang sinkron dengan daftar lokasi peta, mentor prolog, level, dan misi.

### Fase 3 — UI Studio Generator Prompt & Dynamic Repeaters
- Bangun layout *split-screen* (desktop) dan *segmented toggle* (mobile) pada `studioView.js` dan `previewView.js`.
- Buat navigasi **7 Tab / Stepper** dengan seluruh kontrol input yang memetakan `PromptConfig`.
- Implementasikan **Dynamic Repeater** untuk:
  - Daftar Lokasi Peta (tambah, edit, hapus).
  - Daftar Level dan Misi di dalamnya (tambah level, tambah misi per level, pilih lokasi & jenis aktivitas, hapus).
- Implementasikan **Toggle Cards** di Langkah 7 untuk mengaktifkan/menonaktifkan blok *Cara Kerja 5 Fase*, *Standar Lintas Perangkat 16:9*, *Pointer Events*, *Fullscreen API*, dan *Web Audio Fallback*.
- Hubungkan seluruh input ke `state.js` sehingga panel **Live Preview** di kanan langsung diperbarui secara *real-time*.

### Fase 4 — Ekspor, Manajemen Preset & Halaman Panduan
- Implementasikan `storage.js` (auto-save draft dengan `try/catch`, simpan preset kustom guru, muat ulang preset).
- Implementasikan `exporter.js` (Salin ke Clipboard + fallback, Unduh `.md`, Unduh `.txt`, Unduh `storyboard.md`, Ekspor & Impor `.json`).
- Bangun halaman **Panduan Guru** (`guideView.js`) dengan alur 5 langkah produksi karya.

### Fase 5 — Pengujian QA & Dokumentasi Akhir
- Uji seluruh item pada `docs/CHECKLIST.md` pada viewport ponsel kecil (`360×640`), tablet (`768×1024`), dan desktop (`1366×768` & `1920×1080`).
- Pastikan tidak ada error konsol, tidak ada *horizontal overflow*, dan hasil prompt dari preset *Misi Agripreneur* akurat 100% terhadap spesifikasi awal.
- Tulis `README.md` di root proyek berisi cara menjalankan lokal, cara menambah media ke katalog, dan cara menambah preset prompt baru.
