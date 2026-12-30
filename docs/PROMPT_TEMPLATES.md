# Master Prompt Blueprint & Customizable Variables
## Spesifikasi Mesin Perakitan Prompt Karya Media Pembelajaran

Dokumen ini membedah contoh prompt standar **"Misi Agripreneur — RPG 2D Desa Minamakmur"** menjadi blok-blok dinamis yang dapat dikustomisasi melalui formulir Studio Generator Prompt, serta menyediakan adaptasi untuk 3 genre media interaktif lainnya.

---

## 1. Kamus Variabel Dinamis

| Variabel | Sumber Field Form | Contoh Nilai (Preset Misi Agripreneur) | Wajib? |
| :--- | :--- | :--- | :---: |
| `{{judul}}` | `identity.title` | `Misi Agripreneur — RPG 2D Desa Minamakmur` | Ya |
| `{{arsitektur}}` | `identity.architectureType` | `web single page application (HTML, CSS, JavaScript murni, tanpa framework dan tanpa server)` | Ya |
| `{{rasio_layar}}` | `identity.aspectRatio` | `landscape 16:9` | Ya |
| `{{mapel}}` | `identity.subject` | `Usaha Pertanian Terpadu` | Ya |
| `{{sasaran_kelas}}` | `identity.grade` | `siswa SMK kelas X` | Ya |
| `{{file_storyboard}}` | `sources.storyboardFile` | `storyboard.md` | Ya |
| `{{isi_storyboard}}` | `sources.storyboardDetails` | `materi, dialog NPC, urutan misi, aktivitas, kunci jawaban, dan aturan skor` | Ya |
| `{{folder_aset}}` | `sources.assetsFolder` | `assets/` | Ya |
| `{{deskripsi_aset}}` | `sources.assetsDescription` | `gambar (karakter utama 4 arah, NPC beserta potret dialog, bangunan, peta, cover/judul) dan musik latar "Koi Pond Morning"` | Ya |
| `{{struktur_berkas}}` | `projectStructure.coreFiles` | `index.html, style.css, game.js (boleh dipecah per modul), assets/images/, assets/audio/, README.txt` | Ya |
| `{{file_data}}` | `projectStructure.separateDataFile` | `data.js` | Ya |
| `{{lokasi_prolog}}` | `flow.prologLocation` | `Balai Desa` | Ya |
| `{{mentor_prolog}}` | `flow.prologMentor` | `Pak Wayan` | Ya |
| `{{halaman_dialog}}` | `flow.prologDialogPages` | `8` | Ya |
| `{{rincian_level_misi}}` | Generator dari `flow.levels[]` | `Level 1 berisi Misi 1, 2, dan 3 (...)` | Ya |
| `{{nama_panel_aktivitas}}` | `flow.activityPanelTitle` | `Aktivitas Agripreneur` | Ya |
| `{{label_kembali}}` | `flow.backButtonLabel` | `← Kembali ke Desa` | Ya |
| `{{jenis_aktivitas}}` | Join dari `flow.activityTypes[]` | `kuis pilihan ganda, mencocokkan, atau mengurutkan` | Ya |
| `{{judul_laporan_akhir}}` | `flow.finalReportTitle` | `Laporan Akhir Petualangan` | Ya |
| `{{perspektif}}` | `gameplay.perspective` | `Tampilan atas (top-down)` | Ya |
| `{{nama_peta}}` | `gameplay.mapName` | `peta desa` | Ya |
| `{{daftar_lokasi}}` | Join dari `gameplay.locations[]` | `Kolam Nila, Sawah Pak Darmo, Kandang Ternak, Balai Desa, ...` | Ya |
| `{{kontrol_keyboard}}` | `gameplay.keyboardControls` | `WASD atau tombol panah untuk berjalan, E untuk bicara dengan NPC terdekat, M untuk membuka peta` | Ya |
| `{{petunjuk_interaksi}}` | `gameplay.interactionHint` | `Tekan E` | Ya |
| `{{nama_kompas}}` | `gameplay.compassName` | `Panduan Arah` | Ya |
| `{{nama_popup}}` | `gameplay.notificationPopup` | `Pemberitahuan` | Ya |
| `{{pembuat}}` | `hud.credits.author` | `Fath Fadhilah Wardiwira` | Ya |
| `{{kredit_gambar}}` | `hud.credits.visualCredit` | `ChatGPT` | Opsional |
| `{{kredit_musik}}` | `hud.credits.musicCredit` | `Generate AI Google Gemini - Koi Pond Morning` | Opsional |
| `{{catatan_disclaimer}}` | `hud.credits.disclaimer` | `skema permainan dan nama tempat fiktif serta hanya pendukung pembelajaran` | Opsional |
| `{{nyawa_awal}}` | `scoringAndAudio.initialLives` | `3` | Ya |
| `{{aturan_kurang_nyawa}}` | `scoringAndAudio.wrongAnswerPenalty` | `Jawaban salah atau gagal mengurangi nyawa sesuai storyboard` | Ya |
| `{{kriteria_bintang}}` | `scoringAndAudio.starCriteria` | `berdasarkan skor dan ketepatan jawaban pada storyboard` | Ya |
| `{{penalti_misi_akhir}}` | `scoringAndAudio.lastMissionFailPenalty` | `50` | Opsional |
| `{{kurang_nyawa_akhir}}` | `scoringAndAudio.lastMissionLifeLoss` | `1` | Opsional |
| `{{gaya_visual}}` | `identity.visualStyle` | `Gaya visual ceria bertema pertanian desa Indonesia...` | Ya |
| `{{resolusi_logis}}` | `identity.logicalWidth × logicalHeight` | `1280×720` | Ya |

---

## 2. Master Template 1 (Default): Game RPG 2D Top-Down Edukatif

Seluruh 11 blok berikut dirakit secara utuh oleh `promptEngine.js` ketika genre `rpg-2d` dipilih. Blok yang ditandai `[OPSIONAL]` dikontrol melalui *toggle switch* di Langkah 7 atau bagian terkait.

```markdown
Bangun game RPG 2D berbasis {{arsitektur}}, ukuran {{rasio_layar}}, berjudul "{{judul}}". Game ini merupakan media pembelajaran {{mapel}} untuk {{sasaran_kelas}}.

SUMBER YANG SAYA SEDIAKAN
- {{file_storyboard}}: {{isi_storyboard}}. Ini sumber isi utama. {{#if strictStoryboardRule}}Jangan mengarang materi di luar storyboard.{{/if}}
- Folder {{folder_aset}}: {{deskripsi_aset}}.
{{#if askBeforeCoding}}Baca semuanya terlebih dahulu. Jika ada yang kurang atau ambigu, tanyakan sebelum menulis kode.{{/if}}

STRUKTUR PROYEK
- Satu folder utama: {{struktur_berkas}}.
{{#if offlineNoCdn}}- Semua aset dipanggil dengan path relatif dari dalam folder. Tidak boleh ada CDN atau tautan luar, supaya game berjalan setelah di-ZIP dan diunggah.{{/if}}

LAYAR DAN ALUR
1. Layar judul: gambar judul dan karakter utama, tombol {{tombol_layar_judul}}.
2. Prolog: pemain menjelajah area awal, datang ke {{lokasi_prolog}}, dan berbicara dengan mentor ({{mentor_prolog}}). Dialog berjalan per halaman dengan penanda "1 / {{halaman_dialog}}", potret NPC, dan efek mengetik. Klik atau Spasi mempercepat teks. Di akhir ada pilihan {{pilihan_akhir_prolog}}.
3. {{rincian_level_misi}} Setiap misi: pemain berjalan ke lokasi tujuan, berbicara dengan NPC, membaca materi, lalu mengerjakan aktivitas.
4. Aktivitas misi ({{jenis_aktivitas}}) tampil sebagai panel layar penuh bernama "{{nama_panel_aktivitas}}", dengan tombol "{{label_kembali}}".
{{#if lockSequentialMissions}}5. Misi berikutnya terkunci sampai misi sebelumnya selesai.{{/if}}
6. Setelah semua misi selesai tampil "{{judul_laporan_akhir}}": tabel No, Misi, Bintang, Skor, dan Total Skor. {{ajakan_laporan_akhir}}

PERMAINAN DAN KONTROL
- {{perspektif}}, {{nama_peta}} memuat: {{daftar_lokasi}}.
- Keyboard: {{kontrol_keyboard}}.
{{#if touchControls}}- Sentuhan: {{deskripsi_kontrol_sentuh}}.{{/if}}
{{#if collisionAndCamera}}- Tabrakan dengan bangunan dan batas peta. Kamera mengikuti pemain. Karakter berganti sprite sesuai arah jalan.{{/if}}
- Muncul petunjuk "{{petunjuk_interaksi}}" di dekat NPC.
{{#if directionCompass}}- Panah penunjuk arah (kompas "{{nama_kompas}}") yang mengarah ke tujuan misi aktif.{{/if}}
- Popup "{{nama_popup}}" untuk pesan informasi game.

HUD
{{#if showLivesAndScore}}- Pojok atas: nyawa (❤️ {{nyawa_awal}}/{{nyawa_awal}}), skor (🏅), dan tombol ikon untuk joystick/kontrol, peta, panduan, musik, dan efek suara.{{/if}}
{{#if showActiveMissionBanner}}- Banner misi aktif: tahap (misalnya "PROLOG"), level dan misi, judul, instruksi singkat.{{/if}}
{{#if showMapModal}}- Peta berupa modal: gambar peta, penanda ★ untuk tujuan misi aktif dan ● untuk posisi pemain.{{/if}}
{{#if showHowToPlayModal}}- Modal "Cara Bermain": ringkasan kontrol ({{kontrol_keyboard}}) dan aturan {{nyawa_awal}} nyawa.{{/if}}
- Modal "Info Materi": Dibuat oleh {{pembuat}}; Gambar oleh {{kredit_gambar}}; Musik oleh {{kredit_musik}}; catatan bahwa {{catatan_disclaimer}}. {{#if showRestartInInfo}}Tambahkan tombol "Mulai Ulang Game".{{/if}}
{{#if showAudioSettingsModal}}- Modal "Pengaturan Suara": sakelar Musik Latar dan Efek Suara (klik, langkah, notifikasi), masing-masing Nyala/Mati.{{/if}}

ATURAN SKOR, NYAWA, DAN CHECKPOINT
- Nyawa awal {{nyawa_awal}}. {{aturan_kurang_nyawa}}.
- Skor per misi dan bintang 1–3 {{kriteria_bintang}}.
{{#if checkpointOnZeroLives}}- Jika nyawa habis, pemain kembali ke checkpoint misi sebelumnya.{{/if}}
{{#if lastMissionFailPenalty > 0}}- Jika gagal di misi terakhir level, tampilkan layar "Gagal di Misi Terakhir": skor saat ini, penalti −{{penalti_misi_akhir}} untuk lanjut, sisa skor setelah penalti (minimal 0), dan nyawa di game utama berkurang {{kurang_nyawa_akhir}} (misalnya {{nyawa_awal}}/{{nyawa_awal}} → {{nyawa_sisa}}/{{nyawa_awal}}).{{/if}}
{{#if useLocalStorage}}- Simpan progres (misi selesai, skor, nyawa, pengaturan suara) di localStorage dengan try/catch. Jika tidak tersedia, game tetap jalan tanpa penyimpanan.{{/if}}

AUDIO
{{#if bgMusicLoop}}- Musik latar berulang, volume awal lembut, tidak menutupi dialog.{{/if}}
{{#if autoplayOnFirstInteraction}}- Browser memblokir autoplay, jadi mulai musik setelah interaksi pertama pemain.{{/if}}
{{#if webAudioFallback}}- Efek suara sederhana untuk klik, langkah, dan notifikasi. Jika berkas efek belum ada, buat dengan Web Audio API.{{/if}}

DESAIN DAN KUALITAS
- {{gaya_visual}}
- Responsif untuk laptop, tablet, dan ponsel (landscape dan portrait). Kanvas menyesuaikan layar, tanpa scroll dan tanpa zoom.
- Semua teks dan data misi dipisahkan dalam satu berkas data (misalnya {{file_data}}) agar guru mudah mengganti materi tanpa menyentuh logika game.

{{#if includeWorkflow5Steps}}
CARA KERJA
1. Tulis rencana singkat: daftar berkas, struktur data misi, dan daftar pertanyaan jika ada. Tunggu persetujuan saya.
2. Kerjakan versi dasar dulu: layar judul, jalan di peta, dialog Prolog, dan HUD.
3. Tambahkan misi dan aktivitas, skor, nyawa, checkpoint, dan laporan akhir.
4. Tambahkan audio, pengaturan, dan penyimpanan progres.
5. Jelaskan cara mencoba game, uji semua alur dari awal sampai Laporan Akhir, lalu perbaiki masalah yang ditemukan. Terakhir, tulis README.txt berisi cara menjalankan dan cara mengganti materi.
{{/if}}

{{#if includeCrossDeviceStandard}}
TAMPILAN LINTAS PERANGKAT DAN BROWSER
Game harus bisa dimainkan di perangkat dan browser apa pun, dan selalu mempertahankan rasio tampilan terbaiknya:
- Pakai satu resolusi logis tetap dengan rasio {{rasio_layar}} (misalnya {{resolusi_logis}}) untuk seluruh dunia game, HUD, dialog, dan modal. Bungkus semuanya dalam satu kontainer yang diskalakan seragam (satu faktor skala untuk lebar dan tinggi) agar tidak pernah melar atau terpotong.
- Hitung skala dari ukuran area tampil yang tersedia: skala = min(lebarTersedia / {{lebar_logis}}, tinggiTersedia / {{tinggi_logis}}). Tempatkan kontainer di tengah. Sisa ruang di tepi (letterbox atau pillarbox) diisi warna atau gambar latar yang serasi, bukan dibiarkan putih.
- Hitung ulang skala saat window resize, orientationchange, dan perubahan visualViewport (misalnya saat bilah alamat ponsel muncul atau hilang).
- Gunakan tinggi 100dvh (dengan cadangan 100vh) dan padding env(safe-area-inset-*) agar tidak tertutup notch atau bilah sistem. Matikan scroll, zoom cubit, double-tap zoom, dan pull-to-refresh.
- Render kanvas dengan devicePixelRatio supaya tajam di layar retina, dengan batas maksimum {{max_dpr}} agar tetap ringan. Gambar tetap proporsional tanpa distorsi.
- Di ponsel mode portrait, tampilkan pesan ramah "{{pesan_portrait}}" dan jangan memblokir permainan jika pemain tetap ingin lanjut. {{#if includeFullscreenApi}}Sediakan tombol layar penuh (Fullscreen API) yang disembunyikan otomatis jika browser tidak mendukungnya (misalnya Safari iPhone).{{/if}}
- {{#if usePointerEvents}}Kontrol memakai Pointer Events agar mouse, sentuhan, dan stylus bekerja sama.{{/if}} Joystick virtual dan tombol sentuh hanya tampil pada perangkat sentuh, ukurannya minimal {{min_touch_px}}px setelah diskalakan, dan tidak menutupi area dialog.
- Ukuran font dan tombol dihitung dalam satuan resolusi logis agar terbaca di layar kecil maupun besar.
- Kompatibel dengan Chrome, Edge, Firefox, Safari (macOS dan iOS), dan Samsung Internet versi dua tahun terakhir. Hindari fitur yang belum didukung luas, dan siapkan cadangan jika ada yang tidak tersedia. Audio dimulai setelah interaksi pertama (kebijakan autoplay), dan game tetap jalan jika audio gagal dimuat.
- Uji dan laporkan hasilnya pada ukuran: {{daftar_resolusi_uji}}. Pastikan tidak ada elemen yang terpotong, melar, atau keluar dari kontainer.
{{/if}}
```

---

## 3. Adaptasi Preset Genre Lainnya

Mesin generator menggunakan kerangka kualitas yang sama (Sumber, Struktur Offline, HUD, Skor/Checkpoint, Audio, Desain `data.js`, Cara Kerja 5 Fase, dan Lintas Perangkat 16:9), namun menyesuaikan bagian **Layar & Alur** serta **Permainan & Kontrol**:

### Preset 2: Simulasi Praktik / Lab Virtual (`simulasi-praktik`)
- **Cocok untuk:** TITL (rangkaian listrik/PLC), TSM & TKR (diagnosa mesin/kelistrikan), RPL (simulasi jaringan/CLI/Git).
- **Penyesuaian Blok Permainan & Kontrol:**
  - Mengganti *Peta Desa Top-Down* dengan **Meja Kerja / Area Bengkel Interaktif** (`daftar_lokasi` menjadi daftar *Stasiun/Komponen Kerja*).
  - Interaksi berbasis *drag-and-drop*, klik komponen, sakelar/slider parameter, dan panel inspeksi/alat ukur (multimeter, terminal log, indikator keselamatan K3).
  - Menambahkan mekanisme **Peringatan K3 / Error Praktik** jika urutan pemasangan salah.

### Preset 3: Visual Novel & Studi Kasus (`visual-novel`)
- **Cocok untuk:** DKV (komunikasi klien & desain brief), PKWU, Bahasa, Bimbingan Karier, dan simulasi konflik tim.
- **Penyesuaian Blok Permainan & Kontrol:**
  - Fokus pada layar latar adegan (*background scene*), ekspresi karakter (netral, senang, ragu, tegas), kotak dialog dengan efek mengetik, tombol *Auto/Skip/Log Dialog*, dan **Pilihan Keputusan Bercabang** yang memengaruhi indikator hubungan/skor profesionalisme.

### Preset 4: Kuis Gamifikasi / Escape Room (`kuis-gamifikasi`)
- **Cocok untuk:** Evaluasi formatif, latihan ASTS/ASAS, dan review materi cepat seluruh jurusan.
- **Penyesuaian Blok Permainan & Kontrol:**
  - Terdiri atas serangkaian **Ruang / Gerbang Tantangan** terkunci (`daftar_lokasi` = daftar ruangan/objek yang dapat diklik untuk menemukan petunjuk).
  - Mendukung variasi soal (pilihan ganda, isian singkat/kode sandi, susun urutan, cocokkan pasangan) dengan sistem *Hint*, *Combo Multiplier*, dan *Timer Opsional*.

---

## 4. Template Kerangka `storyboard.md` Otomatis

Ketika tombol **Unduh Kerangka `storyboard.md`** diklik, `storyboardGen.js` menghasilkan berkas Markdown siap isi untuk guru:

```markdown
# Storyboard — {{judul}}

- **Mata Pelajaran:** {{mapel}}
- **Sasaran:** {{sasaran_kelas}}
- **Pembuat:** {{pembuat}}
- **Genre:** {{label_genre}}

## 1. Daftar Aset (Folder `{{folder_aset}}`)
- `assets/images/cover.png` — Gambar layar judul
- `assets/images/map.png` — Gambar {{nama_peta}}
- `assets/images/player.png` — Sprite karakter utama (4 arah)
- `assets/images/npc-{{slug_mentor}}.png` — Potret & sprite {{mentor_prolog}}
- `assets/audio/bgm.mp3` — Musik latar
*(Tambahkan daftar sprite lokasi & NPC lainnya sesuai tabel misi di bawah)*

## 2. Daftar Lokasi Peta
{{bullet_daftar_lokasi}}

## 3. Prolog ({{lokasi_prolog}} — Mentor: {{mentor_prolog}})
| Halaman | Pembicara | Teks Dialog |
| :---: | :--- | :--- |
| 1 / {{halaman_dialog}} | {{mentor_prolog}} | [Isi pembukaan prolog] |
...

## 4. Rincian Level, Misi, Materi & Aktivitas
*(Di-generate otomatis sesuai jumlah level & misi yang diisi di formulir)*

### Level X — Misi Y: [Judul Misi]
- **Lokasi:** [Lokasi]
- **NPC:** [Nama NPC]
- **Jenis Aktivitas:** [Jenis Aktivitas]
- **Ringkasan Materi:** [Isi poin materi dari modul ajar/ATP]
- **Dialog NPC:** [Isi dialog pembuka & penutup]
- **Daftar Soal & Kunci Jawaban:**
  1. [Pertanyaan] — Kunci: [Jawaban]

## 5. Aturan Skor & Kriteria Bintang
- Nyawa Awal: {{nyawa_awal}}
- Bintang 1: [Contoh: Skor 60–74]
- Bintang 2: [Contoh: Skor 75–89]
- Bintang 3: [Contoh: Skor 90–100]
- Penalti Gagal Misi Terakhir: -{{penalti_misi_akhir}} poin & -{{kurang_nyawa_akhir}} nyawa
```
