# Project Architecture & Directory Structure
## Portal Media Pembelajaran Interaktif & Studio Generator Prompt

---

## 1. Pohon Direktori Proyek

```text
portal-media-pembelajaran/
├── docs/                          # Dokumentasi spesifikasi (Single Source of Truth)
│   ├── PRD.md                     # Kebutuhan produk & alur pengguna
│   ├── DESIGN.md                  # Sistem desain, warna, tipografi, layout
│   ├── TECH_SPEC.md               # Arsitektur teknis, skema JSON, mesin prompt
│   ├── STRUCTURE.md               # Peta folder & tanggung jawab modul (file ini)
│   ├── PROMPT_TEMPLATES.md        # Blueprint 11 blok prompt & variasi genre
│   ├── CONTENT.md                 # Data awal katalog, taksonomi jurusan, copywriting
│   ├── PROMPT.md                  # Panduan eksekusi bertahap untuk AI coding assistant
│   └── CHECKLIST.md               # Daftar verifikasi QA & kesiapan rilis
│
├── index.html                     # Entry point SPA / Multi-view Portal + Studio Prompt
├── README.md                      # Panduan instalasi, penggunaan, dan tambah media
│
├── assets/
│   ├── fonts/                     # Self-hosted Plus Jakarta Sans & JetBrains Mono (opsional)
│   ├── icons/                     # Ikon SVG lokal (tanpa bergantung CDN ikon)
│   └── thumbnails/                # Gambar cover 16:9 untuk item katalog media (.webp/.svg)
│
├── css/
│   ├── tokens.css                 # Variabel warna, tipografi, spasi, radius, shadow
│   ├── base.css                   # Reset ringan, tipografi dasar, utilitas aksesibilitas
│   ├── layout.css                 # Header, grid katalog, split-screen studio, responsive
│   └── components.css             # Kartu media, chip filter, stepper, repeater, preview, modal, toast
│
├── data/
│   ├── schoolConfig.js            # Identitas sekolah, daftar jurusan, warna lencana, daftar mapel
│   ├── catalogData.js             # Daftar media pembelajaran interaktif yang tampil di portal
│   └── promptPresets.js           # Preset generator prompt (Misi Agripreneur, Simulasi, VN, Kuis)
│
├── js/
│   ├── main.js                    # Bootstrap aplikasi, routing hash (#katalog, #studio, #panduan)
│   ├── state.js                   # Reactive state store sederhana (filter katalog & form prompt)
│   ├── modules/
│   │   ├── catalogView.js         # Render filter, pencarian, grid kartu, dan modal detail/player
│   │   ├── studioView.js          # Render stepper 7 tahap, input form, dan dynamic repeaters
│   │   ├── previewView.js         # Render live preview prompt, highlight variabel kosong, & stats
│   │   ├── guideView.js           # Render halaman panduan alur produksi karya guru
│   │   ├── promptEngine.js        # Mesin perakit 11 blok prompt lintas genre
│   │   ├── storyboardGen.js       # Generator otomatis kerangka storyboard.md pendamping
│   │   ├── storage.js             # Wrapper localStorage (try/catch) untuk draft & preset kustom
│   │   └── exporter.js            # Copy clipboard, download .md/.txt/.json, import .json
│   └── utils/
│       ├── dom.js                 # Helper query, escapeHtml, debounce, toast notification
│       └── format.js              # Slugify nama file, penghitung kata/token, format tanggal
│
└── media/                         # (Opsional) Folder lokal untuk menaruh game HTML5 hasil ZIP
    └── contoh-media/
        └── index.html
```

---

## 2. Tanggung Jawab Modul Inti

| Modul | Input | Output / Efek |
| :--- | :--- | :--- |
| `data/schoolConfig.js` | — | Menyediakan profil sekolah, daftar jurusan (`RPL`, `DKV`, `TITL`, `TSM`, `TKR`, `UMUM`), dan opsi genre. |
| `data/catalogData.js` | — | Array objek media pembelajaran yang ditampilkan di halaman Katalog. |
| `data/promptPresets.js` | — | Objek `PromptConfig` siap pakai (termasuk *Misi Agripreneur* lengkap). |
| `js/state.js` | Aksi perubahan dari UI | Menyimpan state aktif, memicu subscriber (*pub/sub*), dan memicu auto-save ter-debounce. |
| `js/modules/promptEngine.js` | `PromptConfig` | Mengembalikan `{ text, missingFields, stats }` berupa teks prompt final terformat rapi. |
| `js/modules/storyboardGen.js` | `PromptConfig` | Mengembalikan string Markdown untuk berkas `storyboard.md` yang sesuai jumlah level, misi, NPC, dan lokasi peta. |
| `js/modules/studioView.js` | State `PromptConfig` | Merender 7 tab formulir, menangani tambah/hapus lokasi peta & level/misi, serta sinkronisasi preset. |
| `js/modules/previewView.js` | Output `promptEngine` / `storyboardGen` | Merender tampilan pratinjau real-time, badge kelengkapan, sorotan kolom kosong, dan tombol salin/unduh. |
| `js/modules/catalogView.js` | `catalogData` + state filter | Merender daftar kartu media, pencarian instan, modal detail, dan modal player. |

---

## 3. Alur Data (*Data Flow*)

```text
[Interaksi Pengguna di Form Studio]
        │
        ▼
  studioView.js ──► state.updatePromptConfig(path, value)
                           │
            ┌──────────────┼──────────────┐
            ▼              ▼              ▼
     storage.js     promptEngine.js   storyboardGen.js
  (Auto-save draft)  (Rakit 11 blok)  (Rakit kerangka MD)
                           │              │
                           └──────┬───────┘
                                  ▼
                           previewView.js
                    (Render Live Preview + Stats)
                                  │
                                  ▼
                            exporter.js
                  (Salin / Unduh .md / .txt / .json)
```

---

## 4. Aturan Penambahan Media Baru oleh Guru/Admin

Untuk menambahkan media pembelajaran baru ke portal tanpa menyentuh kode logika:
1. Letakkan gambar thumbnail `16:9` di `assets/thumbnails/nama-media.webp` (atau `.svg`/`.png`).
2. Jika media di-hosting lokal, ekstrak paket ZIP media ke dalam folder `media/nama-media/` (pastikan ada `index.html`). Jika di-hosting eksternal (Vercel/GitHub Pages), salin URL-nya.
3. Tambahkan 1 objek entri baru pada array `CATALOG_ITEMS` di `data/catalogData.js`.
4. (Opsional) Jika ingin guru lain bisa mengkloning resep prompt-nya, tambahkan preset konfigurasinya di `data/promptPresets.js` lalu hubungkan melalui properti `promptPresetId`.

---

## 5. Konvensi Penamaan

- **File JavaScript:** `camelCase.js` (contoh: `promptEngine.js`).
- **File CSS:** `kebab-case.css` (contoh: `components.css`).
- **Class CSS:** Prefix kontekstual yang jelas (contoh: `.catalog-grid`, `.media-card`, `.studio-layout`, `.preview-pane`, `.repeater-item`).
- **ID Elemen Form:** Mencerminkan path data (`input-identity-title`, `input-scoring-initialLives`) agar fitur *jump-to-field* dari peringatan kolom kosong berjalan deterministik.
