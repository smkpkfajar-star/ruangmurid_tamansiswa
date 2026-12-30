# Technical Specification (TECH_SPEC)
## Portal Media Pembelajaran Interaktif & Studio Generator Prompt

---

## 1. Pilihan Tech Stack

Dirancang agar ringan, mudah dikelola oleh guru/tim RPL, cepat di-deploy (Vercel, GitHub Pages, Netlify, atau server lokal sekolah), dan tetap berfungsi dalam skenario minim koneksi.

- **Core Frontend:** HTML5 semantik, CSS3 (Custom Properties / Design Tokens modular, opsional Tailwind CSS *build-time* tanpa bergantung pada CDN saat produksi), Vanilla JavaScript (ES6+ Modules).
- **Font Lokal / Fallback:** Self-hosted WOFF2 untuk `Plus Jakarta Sans` & `JetBrains Mono` di `/assets/fonts/` dengan *system font fallback*.
- **Persistensi Klien:** `localStorage` dibungkus `try/catch` (untuk draft otomatis formulir, preset kustom guru, dan preferensi tema).
- **Format Data:** File JavaScript/JSON statis di `/data/` agar penambahan media baru cukup menyunting satu berkas data tanpa menyentuh logika aplikasi.
- **Zero Server Dependency:** Tidak membutuhkan database atau backend untuk berjalan di v1.0. (Arsitektur service data dipisahkan sehingga mudah disambungkan ke Supabase / Google Sheets API pada v2.0).

---

## 2. Skema Data Utama

### A. Skema Item Katalog Media (`data/catalog.js`)
```json
{
  "id": "misi-agripreneur-rpg",
  "title": "Misi Agripreneur — RPG 2D Desa Minamakmur",
  "department": "UMUM",
  "subject": "Usaha Pertanian Terpadu / PKWU",
  "grade": "X",
  "phase": "Fase E",
  "genre": "rpg-2d",
  "genreLabel": "RPG 2D Top-Down",
  "summary": "Petualangan top-down menjelajahi Desa Minamakmur bersama Pak Wayan untuk menyelesaikan misi usaha pertanian terpadu.",
  "thumbnail": "./assets/thumbnails/misi-agripreneur.svg",
  "playUrl": "./media/misi-agripreneur/index.html",
  "embeddable": true,
  "author": "Fath Fadhilah Wardiwira",
  "kkm": 80,
  "duration": "20–30 Menit",
  "learningObjectives": [
    "Mengidentifikasi alur usaha pertanian terpadu dari hulu hingga hilir.",
    "Menerapkan pengambilan keputusan bisnis desa melalui studi kasus interaktif."
  ],
  "controls": "WASD / Panah: Jalan, E: Bicara NPC, M: Peta, Sentuh: Joystick Virtual",
  "promptPresetId": "preset-misi-agripreneur",
  "tags": ["RPG", "Offline ZIP", "16:9", "Kelas X"],
  "updatedAt": "2026-12-29"
}
```

### B. Skema State Formulir Prompt (`PromptConfig`)
State tunggal yang mengendalikan seluruh input di Studio Generator Prompt dan dapat diekspor/impor sebagai JSON.

```json
{
  "meta": {
    "presetId": "preset-misi-agripreneur",
    "presetName": "RPG 2D — Misi Agripreneur",
    "genre": "rpg-2d",
    "version": "1.0"
  },
  "identity": {
    "title": "Misi Agripreneur — RPG 2D Desa Minamakmur",
    "subject": "Usaha Pertanian Terpadu",
    "department": "SMK (Agribisnis / PKWU)",
    "grade": "SMK kelas X",
    "architectureType": "web single page application (HTML, CSS, JavaScript murni, tanpa framework dan tanpa server)",
    "aspectRatio": "landscape 16:9",
    "logicalWidth": 1280,
    "logicalHeight": 720,
    "visualStyle": "Gaya visual ceria bertema pertanian desa Indonesia. Panel dan modal bergaya kartu membulat, font mudah dibaca, bahasa Indonesia sederhana."
  },
  "sources": {
    "storyboardFile": "storyboard.md",
    "storyboardDetails": "materi, dialog NPC, urutan misi, aktivitas, kunci jawaban, dan aturan skor",
    "strictStoryboardRule": true,
    "assetsFolder": "assets/",
    "assetsDescription": "gambar (karakter utama 4 arah, NPC beserta potret dialog, bangunan, peta, cover/judul) dan musik latar \"Koi Pond Morning\"",
    "askBeforeCoding": true
  },
  "projectStructure": {
    "singleFolder": true,
    "coreFiles": "index.html, style.css, game.js (boleh dipecah per modul), assets/images/, assets/audio/, README.txt",
    "offlineNoCdn": true,
    "separateDataFile": "data.js"
  },
  "flow": {
    "titleScreenButtons": ["Mulai", "Lanjutkan (muncul jika ada progres tersimpan)", "Panduan", "Pengaturan"],
    "prologLocation": "Balai Desa",
    "prologMentor": "Pak Wayan",
    "prologDialogPages": 8,
    "prologEndChoices": ["Nanti", "Mulai Aktivitas"],
    "activityPanelTitle": "Aktivitas Agripreneur",
    "backButtonLabel": "← Kembali ke Desa",
    "activityTypes": ["kuis pilihan ganda", "mencocokkan", "mengurutkan"],
    "lockSequentialMissions": true,
    "finalReportTitle": "Laporan Akhir Petualangan",
    "finalReportCallout": "Sertakan teks ajakan bermain dengan teman sekelas untuk membandingkan skor, serta tombol \"Reset & Mulai Ulang\".",
    "levels": [
      {
        "levelNumber": 1,
        "levelTitle": "Level 1",
        "missions": [
          {
            "missionNumber": 1,
            "title": "Misi 1 — Pengenalan Ekosistem Desa",
            "location": "Kolam Nila",
            "npc": "Pak Darmo",
            "activityType": "kuis pilihan ganda"
          },
          {
            "missionNumber": 2,
            "title": "Misi 2 — Rantai Pasok & Koperasi",
            "location": "Koperasi",
            "npc": "Bu Sari",
            "activityType": "mencocokkan"
          },
          {
            "missionNumber": 3,
            "title": "Misi 3 — Rencana Usaha Terpadu",
            "location": "Klinik Bisnis",
            "npc": "Pak Wayan",
            "activityType": "mengurutkan"
          }
        ]
      }
    ]
  },
  "gameplay": {
    "perspective": "Tampilan atas (top-down)",
    "mapName": "peta desa",
    "locations": [
      "Kolam Nila", "Sawah Pak Darmo", "Kandang Ternak", "Balai Desa",
      "Pasar Desa", "Koperasi", "Pojok Keuangan", "Rumah Produksi",
      "Klinik Bisnis", "Panggung"
    ],
    "keyboardControls": "WASD atau tombol panah untuk berjalan, E untuk bicara dengan NPC terdekat, M untuk membuka peta",
    "touchControls": true,
    "touchControlsDesc": "joystick virtual di kiri bawah dan tombol \"Sentuh/Bicara\" yang muncul saat dekat NPC",
    "collisionAndCamera": true,
    "interactionHint": "Tekan E",
    "directionCompass": true,
    "compassName": "Panduan Arah",
    "notificationPopup": "Pemberitahuan"
  },
  "hud": {
    "showLivesAndScore": true,
    "showActiveMissionBanner": true,
    "showMapModal": true,
    "showHowToPlayModal": true,
    "credits": {
      "author": "Fath Fadhilah Wardiwira",
      "visualCredit": "ChatGPT",
      "musicCredit": "Generate AI Google Gemini - Koi Pond Morning",
      "disclaimer": "skema permainan dan nama tempat fiktif serta hanya pendukung pembelajaran"
    },
    "showRestartInInfo": true,
    "showAudioSettingsModal": true
  },
  "scoringAndAudio": {
    "initialLives": 3,
    "wrongAnswerPenalty": "Jawaban salah atau gagal mengurangi nyawa sesuai aturan storyboard",
    "starCriteria": "berdasarkan perolehan skor dan ketepatan jawaban pada storyboard",
    "checkpointOnZeroLives": true,
    "lastMissionFailPenalty": 50,
    "lastMissionLifeLoss": 1,
    "useLocalStorage": true,
    "bgMusicLoop": true,
    "autoplayOnFirstInteraction": true,
    "webAudioFallback": true
  },
  "technicalFlags": {
    "includeWorkflow5Steps": true,
    "includeCrossDeviceStandard": true,
    "preventScrollZoom": true,
    "maxDpr": 2,
    "portraitHintMessage": "Putar perangkat ke mode landscape untuk pengalaman terbaik",
    "includeFullscreenApi": true,
    "usePointerEvents": true,
    "minTouchSizePx": 48,
    "testResolutions": [
      "360×640 (ponsel kecil, portrait dan landscape)",
      "390×844",
      "768×1024 (tablet)",
      "1366×768 (laptop)",
      "1920×1080",
      "2560×1080 (layar ultrawide)"
    ]
  }
}
```

---

## 3. Arsitektur Mesin Generator Prompt (`src/modules/promptEngine.js`)

### Prinsip Perakitan Modular
Mesin generator tidak menggunakan satu string raksasa yang rapuh, melainkan fungsi *section builder* terpisah sesuai genre dan *feature flags*:

1. `compilePrompt(config)` — orkestrator utama yang mengembalikan objek:
   ```js
   {
     text: "...",           // Teks prompt final siap salin
     missingFields: [...],  // Daftar { fieldId, tabIndex, label } yang masih kosong
     stats: {
       chars: 4820,
       words: 690,
       estimatedTokens: 1205
     },
     sectionsCount: 11
   }
   ```
2. **Fungsi Pembangun Blok (11 Blok Standar):**
   - `buildOpening(cfg)`
   - `buildSources(cfg)`
   - `buildProjectStructure(cfg)`
   - `buildScreensAndFlow(cfg)` — otomatis memformat rincian level dan misi dari `cfg.flow.levels`
   - `buildGameplayAndControls(cfg)` — otomatis menggabungkan array `cfg.gameplay.locations`
   - `buildHud(cfg)`
   - `buildScoringAndCheckpoint(cfg)`
   - `buildAudio(cfg)`
   - `buildDesignAndQuality(cfg)`
   - `buildWorkflow(cfg)` *(kondisional)*
   - `buildCrossDeviceStandard(cfg)` *(kondisional)*
3. **Adaptor Genre:**
   - Untuk genre `simulasi-praktik`, `visual-novel`, dan `kuis-gamifikasi`, fungsi `buildScreensAndFlow` dan `buildGameplayAndControls` menyesuaikan terminologi (misalnya: *Ruang Praktik / Meja Kerja* alih-alih *Peta Desa*, *Adegan & Percabangan Dialog* untuk Visual Novel, atau *Ruang Teka-Teki & Timer* untuk Escape Room), sambil tetap mempertahankan standar arsitektur *offline*, `data.js`, `localStorage`, audio, dan lintas perangkat 16:9.

---

## 4. Generator Kerangka `storyboard.md` Pendamping (`src/modules/storyboardGen.js`)

Setiap kali guru mengisi formulir di Studio Prompt, sistem juga menyediakan fungsi `compileStoryboardTemplate(config)` yang menghasilkan file `storyboard.md` siap isi, berisi:
- Tabel metadata karya (Judul, Mapel, Jurusan, Kelas, Penulis).
- Tabel daftar aset yang harus disiapkan di folder `assets/images/` dan `assets/audio/` (otomatis dibuat dari daftar lokasi peta & NPC yang diisi guru).
- Kerangka tabel dialog Prolog (1 s.d. N halaman sesuai `prologDialogPages`).
- Blok templat untuk setiap Level & Misi (Tujuan, Dialog NPC, Ringkasan Materi, Soal/Aktivitas, Kunci Jawaban, dan Kriteria Bintang 1–3).

---

## 5. Persistensi, Ekspor & Keamanan

### Penyimpanan (`src/modules/storage.js`)
- Semua operasi `localStorage.getItem` / `setItem` wajib dibungkus `try/catch` agar aplikasi tetap bekerja pada mode *Incognito* ketat atau browser dengan penyimpanan dibatasi.
- Kunci penyimpanan:
  - `portal_media_draft_v1`: Auto-save formulir (*debounced* 400ms).
  - `portal_media_custom_presets_v1`: Array preset buatan guru.
  - `portal_media_theme_v1`: Preferensi tema (`light` / `dark`).

### Utilitas Ekspor (`src/modules/exporter.js`)
- `copyToClipboard(text)`: Memakai `navigator.clipboard.writeText`, dengan *fallback* elemen `<textarea>` + `document.execCommand('copy')` untuk konteks non-HTTPS lokal (`file://`).
- `downloadTextFile(content, filename, mimeType)`: Memakai `Blob` + `URL.createObjectURL` lalu membersihkan URL dengan `URL.revokeObjectURL`.
- `slugify(title)`: Mengubah judul menjadi nama file aman (misal `Misi Agripreneur — RPG 2D` → `prompt-misi-agripreneur-rpg-2d.md`).
- `importConfigJson(file)`: Membaca file `.json` dengan `FileReader`, memvalidasi struktur dasar kunci utama sebelum menimpa state formulir.

### Keamanan
- Seluruh teks pengguna yang ditampilkan di pratinjau HTML wajib melalui fungsi `escapeHtml()` sebelum disisipkan ke DOM (mencegah XSS).
- Modal pemutar media menggunakan `<iframe sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-fullscreen">` dengan opsi fallback buka di tab baru.
