# Content, Taxonomy & Seed Data
## Portal Media Pembelajaran Interaktif & Studio Generator Prompt

Dokumen ini berisi konfigurasi identitas sekolah, taksonomi jurusan, data contoh awal (*seed data*) katalog, preset prompt siap coba, serta seluruh teks antarmuka (copywriting) dalam bahasa Indonesia.

---

## 1. Profil Sekolah (Dapat Dikustomisasi di `data/schoolConfig.js`)

```json
{
  "schoolName": "SMK Tamansiswa Jetis Yogyakarta",
  "portalTitle": "Studio Media Interaktif",
  "portalTagline": "Katalog karya pembelajaran interaktif & generator prompt siap bangun untuk guru dan siswa SMK.",
  "defaultKkm": 80,
  "departments": [
    { "code": "UMUM", "name": "Umum & PKWU", "colorBg": "#D1FAE5", "colorText": "#065F46" },
    { "code": "RPL", "name": "Rekayasa Perangkat Lunak", "colorBg": "#DBEAFE", "colorText": "#1E40AF" },
    { "code": "DKV", "name": "Desain Komunikasi Visual", "colorBg": "#FCE7F3", "colorText": "#9D174D" },
    { "code": "TITL", "name": "Teknik Instalasi Tenaga Listrik", "colorBg": "#FEF3C7", "colorText": "#92400E" },
    { "code": "TSM", "name": "Teknik Sepeda Motor", "colorBg": "#FEE2E2", "colorText": "#991B1B" },
    { "code": "TKR", "name": "Teknik Kendaraan Ringan", "colorBg": "#E0E7FF", "colorText": "#3730A3" }
  ],
  "genres": [
    { "id": "rpg-2d", "label": "RPG 2D Top-Down", "desc": "Eksplorasi peta, dialog NPC, misi berurutan, dan aktivitas interaktif." },
    { "id": "simulasi-praktik", "label": "Simulasi Praktik / Lab", "desc": "Meja kerja virtual, perakitan komponen, alat ukur, dan prosedur K3." },
    { "id": "visual-novel", "label": "Visual Novel & Studi Kasus", "desc": "Narasi dialog bercabang dengan dampak keputusan pada skor." },
    { "id": "kuis-gamifikasi", "label": "Kuis Gamifikasi / Escape Room", "desc": "Ruang tantangan, pemecahan sandi, dan evaluasi formatif seru." }
  ]
}
```

---

## 2. Seed Data Katalog Media (`data/catalogData.js`)

Minimal 5 karya contoh lintas jurusan agar katalog langsung hidup sejak pertama dijalankan:

1. **Misi Agripreneur — RPG 2D Desa Minamakmur**
   - Jurusan: `UMUM` | Mapel: `Usaha Pertanian Terpadu / PKWU` | Kelas: `X` | Genre: `RPG 2D Top-Down`
   - Pembuat: `Fath Fadhilah Wardiwira`
   - Preset Terhubung: `preset-misi-agripreneur` (contoh rujukan utama)
   - Ringkasan: Menjelajahi 10 lokasi di Desa Minamakmur bersama Pak Wayan, menyelesaikan misi interaktif dengan sistem 3 nyawa, kompas arah, dan laporan akhir petualangan.

2. **GitBranch Rescue — Misi Kolaborasi Tim RPL**
   - Jurusan: `RPL` | Mapel: `Pemrograman Web & Perangkat Lunak` | Kelas: `XI` | Genre: `RPG 2D Top-Down`
   - Pembuat: `Tim Produktif RPL`
   - Preset Terhubung: `preset-rpl-git`
   - Ringkasan: Simulasi peran developer menyelamatkan repositori proyek sekolah melalui misi branching, pull request, dan resolusi konflik kode.

3. **Klien Brief Studio — Simulasi Desainer DKV**
   - Jurusan: `DKV` | Mapel: `Dasar-Dasar Desain Grafis & Tipografi` | Kelas: `X` | Genre: `Visual Novel & Studi Kasus`
   - Pembuat: `Tim Produktif DKV`
   - Preset Terhubung: `preset-dkv-brief`
   - Ringkasan: Wawancarai klien UMKM, pilih hierarki tipografi dan palet warna yang tepat, lalu pertahankan keputusan desain di ruang presentasi.

4. **Lab Panel 1 Fasa — Simulasi Instalasi Aman K3**
   - Jurusan: `TITL` | Mapel: `Instalasi Penerangan Listrik` | Kelas: `XI` | Genre: `Simulasi Praktik / Lab`
   - Pembuat: `Tim Produktif TITL`
   - Preset Terhubung: `preset-titl-panel`
   - Ringkasan: Merangkai MCB, sakelar tukar, dan titik lampu sesuai standar PUIL dengan deteksi korsleting otomatis sebelum uji daya.

5. **Bengkel Diagnosa Injeksi — Escape Room Otomotif**
   - Jurusan: `TSM` | Mapel: `Pemeliharaan Mesin Sepeda Motor` | Kelas: `XII` | Genre: `Kuis Gamifikasi / Escape Room`
   - Pembuat: `Tim Produktif Otomotif`
   - Preset Terhubung: `preset-otomotif-injeksi`
   - Ringkasan: Pecahkan kode kedipan MIL (Malfunction Indicator Lamp) dan urutkan langkah servis sistem bahan bakar injeksi sebelum waktu bengkel habis.

---

## 3. Copywriting Antarmuka (Bahasa Indonesia)

### Hero Beranda
- **Badge:** `Portal Karya & Prompt Studio`
- **Judul Utama:** `Belajar Lebih Hidup dengan Media Interaktif Buatan Sekolah`
- **Subjudul:** `Jelajahi kumpulan game edukasi dan simulasi lintas jurusan, atau rakit prompt teknis kustom siap pakai untuk melahirkan media pembelajaran baru bersama AI.`
- **CTA Primer:** `Buka Studio Generator Prompt`
- **CTA Sekunder:** `Jelajahi Katalog Media`

### Label 7 Langkah Studio Generator Prompt
1. `Identitas & Kurikulum` — Judul, mapel, jurusan, sasaran kelas, rasio layar, dan gaya visual.
2. `Sumber & Aset` — Acuan `storyboard.md`, aturan anti-mengarang materi, serta daftar gambar & musik.
3. `Struktur Proyek` — Paket folder mandiri tanpa CDN dan pemisahan `data.js` agar mudah diedit guru.
4. `Alur & Misi` — Layar judul, prolog mentor, daftar level & misi dinamis, aktivitas, dan laporan akhir.
5. `Peta, Kontrol & HUD` — Daftar titik lokasi peta, keyboard & sentuh, kompas arah, dan info kredit materi.
6. `Skor, Nyawa & Audio` — Aturan nyawa, bintang 1–3, checkpoint/penalti misi akhir, `localStorage`, dan Web Audio.
7. `Kualitas & Lintas Perangkat` — Standar 16:9 seragam lintas layar, `100dvh`, `Pointer Events`, uji resolusi, dan alur 5 fase AI.

### Pesan Umpan Balik (Feedback & Empty States)
- **Katalog Kosong (Hasil Filter):** `Belum ada media yang cocok dengan filter ini. Coba ganti kata kunci atau buat media barunya langsung di Studio Prompt.`
- **Berhasil Salin Prompt:** `Prompt lengkap berhasil disalin ke clipboard.`
- **Berhasil Unduh MD:** `Berkas prompt (.md) berhasil diunduh.`
- **Berhasil Unduh Storyboard:** `Kerangka storyboard.md pendamping berhasil diunduh.`
- **Peringatan Kolom Kosong:** `Masih ada {{n}} kolom wajib yang belum diisi. Klik item di bawah untuk melengkapi sebelum menyalin prompt.`

### Panduan 5 Langkah Guru Membuat Karya (Halaman Panduan)
1. **Pilih Preset & Kustomisasi di Studio Prompt:** Tentukan genre (misalnya RPG 2D), sesuaikan mapel, lokasi peta, jumlah misi, aturan skor, dan kredit pembuat.
2. **Unduh Kerangka `storyboard.md`:** Lengkapi materi pembelajaran, dialog NPC, soal aktivitas, dan kunci jawaban pada file kerangka yang sudah otomatis disiapkan.
3. **Siapkan Folder `assets/`:** Kumpulkan gambar karakter, potret NPC, peta, cover, dan audio latar di dalam folder lokal.
4. **Bangun Karya Bertahap dengan AI:** Tempel hasil prompt dari Studio bersama `storyboard.md` dan daftar aset ke AI *coding assistant*. Ikuti 5 tahap pengerjaan agar hasilnya stabil dan teruji.
5. **Uji & Publikasikan ke Portal:** Uji di HP dan laptop, kemas paket folder atau unggah ke hosting, lalu daftarkan entri karyanya di katalog sekolah.
