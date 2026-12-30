// Kategori dan tipe media di Studio Prompt. Nama serta keterangan tiap tipe ada di schoolConfig.js (genres).
// Syarat kategori diringkas dari "Konten Digital Interaktif di Ruang Murid" (Ketentuan Media, slide 14 dan 44-51).
(function (P) {
  P.mediaCategories = [
    {
      id: 'konten-interaktif',
      label: 'Konten Interaktif',
      desc: 'Materi, soal, teka-teki, atau cerita yang menanggapi pilihan murid.',
      rules: [
        'Sedikitnya tiga interaksi yang relevan dengan materi, misalnya memilih jawaban, mencocokkan gambar, atau mengurutkan langkah.',
        'Umpan balik langsung dan mudah dipahami pada setiap interaksi: benar atau salah, disertai alasannya.',
        'Tombol Kembali dan Berikutnya selalu ada di tempat yang sama. Materi berjalan runtut dan bisa diikuti tanpa bantuan guru.',
        'Ikon, warna, dan ukuran tombol sama untuk fungsi yang sama. Tidak ada animasi yang menutupi informasi utama.',
      ],
    },
    {
      id: 'lab-maya',
      label: 'Laboratorium Maya',
      desc: 'Percobaan atau praktik dengan alat virtual, aman diulang berkali-kali.',
      rules: [
        'Murid memilih alat, mengatur variabel, dan menjalankan simulasi sendiri dengan alur yang logis.',
        'Setiap masukan langsung mendapat respons yang sesuai, misalnya angka ukur, perubahan warna, suara, atau teks.',
        'Sedikitnya tiga interaksi yang mendorong eksplorasi, termasuk membandingkan dua keadaan yang berbeda.',
        'Panduan langkah selalu terlihat, misalnya "Langkah 1 dari 4". Tahap yang sudah dilalui bisa dibuka lagi tanpa mengulang dari awal.',
        'Alat, tombol, dan indikator berlabel jelas. Bentuk dan angkanya mendekati keadaan sebenarnya.',
        'Pertanyaan di akhir meminta murid menerapkan atau merefleksikan hasil percobaannya.',
      ],
    },
    {
      id: 'gim-edukasi',
      label: 'Gim Edukasi',
      desc: 'Permainan bermisi dengan tantangan, skor, dan hasil akhir.',
      rules: [
        'Sedikitnya tiga misi atau tantangan yang relevan dengan materi, dengan alur penyelesaian yang jelas.',
        'Mekanik permainan menjadi cara belajarnya, misalnya seret dan lepas, mencocokkan, mengurutkan, menghubungkan, atau mengisi.',
        'Setiap interaksi langsung mendapat umpan balik visual atau suara.',
        'Instruksi awal, indikator progres, skor, dan hasil akhir tampil jelas.',
        'Animasi dan suara mendukung permainan tanpa mengganggu fokus pada materi.',
      ],
    },
  ];

  // Berlaku untuk semua kategori.
  P.mediaRules = [
    'Kemas sebagai satu berkas .zip, paling besar 25 MB, dengan index.html (huruf kecil) di folder terluar. Media tetap berjalan di dalam iframe dan tanpa internet.',
    'Semua fungsi bisa dipakai dengan sentuhan. Jangan ada informasi yang hanya muncul saat kursor diarahkan.',
    'Tampilkan tujuan belajar dan petunjuk singkat di awal, lalu refleksi singkat di akhir.',
    'Jangan tulis kelas di dalam media. Nama pembuat tidak tampil di halaman awal, hanya di Info Materi dan halaman paling akhir.',
    'Cantumkan sumber aset dari luar, dan beri keterangan pada gambar atau suara buatan AI.',
  ];

  // Dipakai saat berkas guru diubah menjadi misi. Guru bisa menggantinya di formulir.
  P.starterMentor = 'Kak Tama';

  var EKSPRESI = 'Karakter punya ekspresi netral, senang, ragu, dan tegas. Kotak dialog memakai efek mengetik, dengan tombol Auto, Skip, dan Log Dialog.';

  // product s.d. npc = kata-kata di prompt; locations s.d. perspective = label formulir; {tempat} dan {mentor} diisi dari formulir.
  // spots = nama tempat awal untuk misi hasil impor; config = isian bawaan tipe ini.
  P.mediaTypes = {
    'materi-interaktif': {
      product: 'materi interaktif', self: 'Media ini', noun: 'media', user: 'murid', level: 'Bab', unit: 'bagian', npc: 'pemandu',
      locations: 'Daftar Halaman', map: 'Nama Daftar Isi', prolog: 'Halaman Pembuka', mentor: 'Pemandu', perspective: 'Tata Letak Halaman',
      intro: 'Pembuka: di {tempat}, pemandu ({mentor}) mengajukan pertanyaan pemantik dan menyebutkan tujuan belajar.',
      each: 'Setiap bagian: murid membaca penjelasan singkat, mengetuk gambar atau istilah untuk melihat rinciannya, lalu mengerjakan cek pemahaman.',
      places: 'memuat:', move: 'perpindahan antarhalaman',
      spots: ['Halaman Materi', 'Halaman Contoh', 'Halaman Latihan'], start: 'Halaman Pembuka',
      config: {
        sources: { storyboardDetails: 'materi, penjelasan tiap gambar, pertanyaan cek pemahaman, umpan balik, dan kunci jawaban', assetsDescription: 'gambar (ilustrasi materi, ikon, cover) dan musik latar' },
        flow: { activityPanelTitle: 'Cek Pemahaman', backButtonLabel: '← Kembali ke Materi', activityTypes: ['menjelajahi gambar berlabel', 'mencocokkan', 'kuis pilihan ganda'], lockSequentialMissions: false, finalReportTitle: 'Rangkuman Belajar' },
        gameplay: {
          perspective: 'Satu halaman per layar, teks dan gambar berdampingan', mapName: 'daftar isi',
          mechanics: 'Gambar punya titik yang bisa diketuk untuk membuka penjelasan singkat.\nIstilah penting bisa diketuk untuk melihat arti dan contohnya.\nPenjelasan dipecah menjadi langkah pendek yang dibuka satu per satu.\nCek pemahaman boleh diulang sampai benar.',
          keyboardControls: 'panah kiri dan kanan untuk pindah halaman, Tab untuk memilih titik atau tombol, Enter untuk membuka',
          touchControlsDesc: 'ketuk titik, istilah, serta tombol Kembali dan Berikutnya', interactionHint: 'Ketuk untuk melihat',
        },
      },
    },

    'latihan-soal': {
      product: 'kuis dan latihan soal interaktif', self: 'Media ini', noun: 'media', user: 'murid', level: 'Bab', unit: 'paket soal', npc: 'pemandu',
      locations: 'Daftar Paket Soal', map: 'Nama Daftar Soal', prolog: 'Halaman Pembuka', mentor: 'Pemandu', perspective: 'Tata Letak Soal',
      intro: 'Pembuka: di {tempat}, pemandu ({mentor}) menjelaskan tujuan, jumlah soal, dan cara menjawab.',
      each: 'Setiap paket soal: murid menjawab satu soal per layar, langsung melihat benar atau salah beserta pembahasannya, lalu bisa mengulang soal yang keliru.',
      places: 'memuat:', move: 'perpindahan antarsoal',
      spots: ['Soal Dasar', 'Soal Penerapan', 'Soal Penalaran'], start: 'Halaman Pembuka',
      config: {
        sources: { storyboardDetails: 'soal, pilihan jawaban, petunjuk, kunci jawaban, dan pembahasan', assetsDescription: 'gambar (stimulus soal, ikon, cover) dan musik latar' },
        flow: { activityPanelTitle: 'Latihan Soal', backButtonLabel: '← Kembali ke Daftar Soal', activityTypes: ['pilihan ganda', 'isian singkat', 'menjodohkan', 'mengurutkan'], finalReportTitle: 'Hasil Latihan' },
        gameplay: {
          perspective: 'Satu soal per layar dengan nomor soal di atas', mapName: 'daftar nomor soal',
          mechanics: 'Kesulitan soal naik bertahap: ingatan, penerapan, lalu penalaran.\nSetiap soal punya petunjuk yang boleh dibuka sebelum menjawab.\nPembahasan langkah demi langkah tampil setelah menjawab, baik jawabannya benar maupun salah.\nUrutan soal dan pilihan jawaban diacak setiap kali latihan diulang.',
          keyboardControls: 'angka 1–5 untuk memilih jawaban, Enter untuk memeriksa, panah kanan untuk soal berikutnya',
          touchControlsDesc: 'ketuk pilihan jawaban, lalu ketuk tombol Periksa', interactionHint: 'Pilih jawaban, lalu Periksa',
        },
      },
    },

    'teka-teki': {
      product: 'teka-teki dan kartu istilah interaktif', self: 'Media ini', noun: 'media', user: 'murid', level: 'Bab', unit: 'teka-teki', npc: 'pemandu',
      locations: 'Daftar Teka-teki', map: 'Nama Daftar Teka-teki', prolog: 'Halaman Pembuka', mentor: 'Pemandu', perspective: 'Tata Letak',
      intro: 'Pembuka: di {tempat}, pemandu ({mentor}) memperkenalkan topik dan cara mengerjakan teka-teki.',
      each: 'Setiap teka-teki: murid mempelajari kartu istilahnya, lalu memecahkan teka-teki dari istilah yang sama.',
      places: 'memuat:', move: 'perpindahan antar-teka-teki',
      spots: ['Kartu Istilah', 'Papan Teka-teki', 'Kotak Tantangan'], start: 'Halaman Pembuka',
      config: {
        sources: { storyboardDetails: 'daftar istilah, arti, contoh pemakaian, petunjuk, dan kunci jawaban', assetsDescription: 'gambar (ilustrasi istilah, ikon, cover) dan musik latar' },
        flow: { activityPanelTitle: 'Papan Teka-teki', backButtonLabel: '← Kembali ke Daftar', activityTypes: ['kartu bolak-balik', 'teka-teki silang', 'mencocokkan istilah dan arti'], finalReportTitle: 'Istilah yang Dikuasai' },
        gameplay: {
          perspective: 'Papan teka-teki di tengah, petunjuk di samping', mapName: 'daftar teka-teki',
          mechanics: 'Kartu istilah dibalik untuk melihat arti, contoh, dan gambarnya.\nTeka-teki disusun otomatis dari daftar istilah di berkas data, jadi guru cukup mengganti daftarnya.\nPetunjuk membuka satu huruf atau satu contoh kalimat.\nIstilah yang keliru dijawab muncul lagi di putaran berikutnya.',
          keyboardControls: 'huruf untuk mengisi kotak, panah untuk pindah kotak, Enter untuk memeriksa',
          touchControlsDesc: 'ketuk kotak lalu isi dengan papan huruf di layar, ketuk kartu untuk membaliknya', interactionHint: 'Ketuk kartu untuk membalik',
        },
      },
    },

    'visual-novel': {
      product: 'visual novel studi kasus', self: 'Visual novel ini', noun: 'visual novel', user: 'pemain', level: 'Level', unit: 'misi', npc: 'NPC', hero: true,
      locations: 'Latar Adegan', map: 'Nama Daftar Adegan', prolog: 'Latar Pembuka', mentor: 'Tokoh Mentor', perspective: 'Gaya Tampilan',
      intro: 'Prolog: adegan pembuka di {tempat}, tokoh mentor ({mentor}) memperkenalkan kasus.',
      each: 'Setiap misi: pemain melihat adegan di latar tujuan, bercakap dengan tokoh, lalu mengambil keputusan. Pilihan bercabang memengaruhi percakapan lanjutan dan skor.',
      places: 'dengan latar:', move: 'navigasi antar ruang/adegan',
      spots: ['Lokasi Kejadian', 'Ruang Diskusi', 'Ruang Rapat'], start: 'Ruang Kerja',
      config: {
        sources: { storyboardDetails: 'materi, naskah dialog, pilihan keputusan, dampak skor, dan kunci jawaban', assetsDescription: 'gambar (latar adegan, karakter dengan beberapa ekspresi, cover) dan musik latar' },
        flow: { activityTypes: ['pilihan keputusan bercabang', 'mencocokkan', 'kuis pilihan ganda'] },
        gameplay: {
          perspective: 'Tampilan adegan 2D (latar dan karakter setengah badan)', mapName: 'daftar adegan',
          mechanics: EKSPRESI + '\nPilihan keputusan bercabang memengaruhi indikator hubungan dan skor sikap.',
          keyboardControls: 'Spasi atau Enter untuk lanjut dialog, angka 1–4 untuk memilih keputusan',
          touchControlsDesc: 'ketuk kotak dialog untuk lanjut dan ketuk tombol pilihan', interactionHint: 'Klik untuk lanjut',
        },
      },
    },

    'percobaan-virtual': {
      product: 'lab maya percobaan virtual', self: 'Simulasi ini', noun: 'simulasi', user: 'murid', level: 'Kegiatan', unit: 'tahap', npc: 'pembimbing',
      locations: 'Area Percobaan', map: 'Nama Area Lab', prolog: 'Tempat Pengarahan', mentor: 'Pembimbing', perspective: 'Sudut Pandang',
      intro: 'Pengarahan: di {tempat}, pembimbing ({mentor}) menyampaikan tujuan percobaan, alat, dan aturan keselamatan.',
      each: 'Setiap kegiatan: murid menulis dugaan, memilih alat, mengatur variabel, menjalankan percobaan, mencatat hasilnya di tabel, lalu membandingkannya dengan dugaan.',
      places: 'memuat:', move: 'perpindahan antartahap',
      spots: ['Rak Alat', 'Meja Percobaan', 'Meja Data'], start: 'Papan Petunjuk',
      config: {
        sources: { storyboardDetails: 'materi, variabel dan rentang nilainya, rumus atau tabel hasil, langkah percobaan, pertanyaan analisis, dan kunci jawaban', assetsDescription: 'gambar (meja percobaan, alat, bahan, alat ukur, cover) dan musik latar' },
        flow: { activityPanelTitle: 'Lembar Pengamatan', backButtonLabel: '← Kembali ke Lab', activityTypes: ['memilih alat dan bahan', 'mengatur variabel', 'menarik kesimpulan'], finalReportTitle: 'Laporan Percobaan' },
        gameplay: {
          perspective: 'Tampilan depan meja percobaan', mapName: 'area lab',
          mechanics: 'Variabel diatur dengan slider atau tombol. Hasilnya dihitung dari rumus atau tabel di berkas data, bukan angka acak.\nHasil tampil sebagai angka ukur, grafik, dan perubahan pada alat.\nTabel pengamatan terisi setiap kali percobaan dijalankan, dan dua percobaan bisa dibandingkan berdampingan.\nNilai yang berbahaya atau di luar batas alat memunculkan peringatan beserta penjelasannya.',
          keyboardControls: 'Tab untuk memilih alat atau slider, panah untuk mengubah nilai, Enter untuk menjalankan',
          touchControlsDesc: 'geser slider, seret alat, dan ketuk tombol Jalankan', interactionHint: 'Geser untuk mengubah nilai',
        },
      },
    },

    'simulasi-praktik': {
      product: 'simulasi praktik (lab virtual)', self: 'Simulasi ini', noun: 'simulasi', user: 'murid', level: 'Level', unit: 'misi', npc: 'instruktur',
      locations: 'Stasiun / Komponen Kerja', map: 'Nama Area Kerja', prolog: 'Tempat Pengarahan', mentor: 'Instruktur', perspective: 'Sudut Pandang',
      intro: 'Pengarahan: di {tempat}, instruktur ({mentor}) menjelaskan prosedur dan aturan keselamatan.',
      each: 'Setiap misi: murid memilih stasiun kerja tujuan, membaca instruksi kerja dan materi, lalu mengerjakan praktik.',
      places: 'memuat stasiun/komponen kerja:', move: 'navigasi antar ruang/adegan',
      spots: ['Rak Alat', 'Meja Kerja', 'Meja Periksa'], start: 'Papan Prosedur',
      config: {
        sources: { storyboardDetails: 'materi, urutan langkah praktik, data pengamatan, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (area praktik, alat, bahan, cover) dan musik latar' },
        flow: { activityTypes: ['mengurutkan', 'memilih alat', 'kuis pilihan ganda'], finalReportTitle: 'Laporan Praktik' },
        gameplay: {
          perspective: 'Tampilan depan area praktik 2D', mapName: 'area praktik',
          mechanics: 'Interaksi: seret dan lepas alat atau bahan, klik objek, slider parameter, dan panel pengamatan.\nPeringatan keselamatan atau kesalahan prosedur muncul jika urutan langkah salah, disertai penyebab dan langkah yang benar.',
          keyboardControls: 'Tab untuk memilih alat atau objek, Enter untuk memakai, Esc untuk batal',
          touchControlsDesc: 'seret dan lepas alat, ketuk objek untuk memeriksa', interactionHint: 'Seret atau ketuk untuk mencoba',
        },
      },
    },

    'rakit-bongkar': {
      product: 'lab maya rakit dan bongkar pasang', self: 'Simulasi ini', noun: 'simulasi', user: 'murid', level: 'Kegiatan', unit: 'tahap', npc: 'instruktur',
      locations: 'Area Kerja', map: 'Nama Area Kerja', prolog: 'Tempat Pengarahan', mentor: 'Instruktur', perspective: 'Sudut Pandang',
      intro: 'Pengarahan: di {tempat}, instruktur ({mentor}) memperlihatkan hasil akhir, alat, dan aturan keselamatan.',
      each: 'Setiap tahap: murid mengenali komponen dan fungsinya, memilih alat yang tepat, lalu memasang atau melepasnya dalam urutan yang benar.',
      places: 'memuat:', move: 'perpindahan antartahap',
      spots: ['Rak Komponen', 'Meja Rakit', 'Meja Uji'], start: 'Papan Prosedur',
      config: {
        sources: { storyboardDetails: 'daftar komponen dan fungsinya, urutan bongkar pasang, alat yang dipakai, spesifikasi, aturan keselamatan, dan kunci jawaban', assetsDescription: 'gambar (tiap komponen terpisah dengan latar transparan, alat kerja, tampilan utuh, cover) dan musik latar' },
        flow: { activityPanelTitle: 'Meja Rakit', backButtonLabel: '← Kembali ke Area Kerja', activityTypes: ['mengenali komponen', 'memasang berurutan', 'menguji hasil rakitan'], finalReportTitle: 'Laporan Perakitan' },
        gameplay: {
          perspective: 'Tampilan objek di meja kerja yang bisa diperbesar', mapName: 'area kerja',
          mechanics: 'Mode Kenali: ketuk komponen untuk melihat nama, fungsi, dan letaknya.\nMode Rakit: seret komponen ke tempatnya. Komponen menempel jika posisi dan urutannya tepat, dan kembali ke rak beserta alasannya jika belum.\nMode Bongkar memakai urutan kebalikannya.\nSetelah lengkap, hasil rakitan bisa diuji untuk memperlihatkan cara kerjanya.',
          keyboardControls: 'Tab untuk memilih komponen, Enter untuk memasang, Esc untuk batal',
          touchControlsDesc: 'seret dan lepas komponen, ketuk untuk melihat fungsinya, cubit untuk memperbesar', interactionHint: 'Seret komponen ke tempatnya',
        },
      },
    },

    diagnosa: {
      product: 'lab maya diagnosa dan perbaikan', self: 'Simulasi ini', noun: 'simulasi', user: 'murid', level: 'Kasus', unit: 'tahap', npc: 'pembimbing',
      locations: 'Titik Pemeriksaan', map: 'Nama Area Pemeriksaan', prolog: 'Tempat Penerimaan Kasus', mentor: 'Pembimbing', perspective: 'Sudut Pandang',
      intro: 'Pengarahan: di {tempat}, pembimbing ({mentor}) menyampaikan keluhan atau gejala kasus.',
      each: 'Setiap kasus: murid membaca gejala, memilih pemeriksaan, membaca hasilnya, menentukan penyebab, lalu memperbaiki dan menguji ulang.',
      places: 'memuat:', move: 'perpindahan antartahap',
      spots: ['Meja Gejala', 'Meja Periksa', 'Meja Perbaikan'], start: 'Meja Penerimaan',
      config: {
        sources: { storyboardDetails: 'kasus, gejala, pemeriksaan yang tersedia beserta hasilnya, penyebab, cara perbaikan, dan kunci jawaban', assetsDescription: 'gambar (objek yang diperiksa, alat periksa, hasil pemeriksaan, cover) dan musik latar' },
        flow: { activityPanelTitle: 'Lembar Diagnosa', backButtonLabel: '← Kembali ke Area Kerja', activityTypes: ['membaca gejala', 'memilih pemeriksaan', 'menentukan penyebab dan perbaikan'], finalReportTitle: 'Laporan Diagnosa' },
        gameplay: {
          perspective: 'Tampilan depan objek yang diperiksa', mapName: 'area pemeriksaan',
          mechanics: 'Setiap kasus punya satu penyebab utama, dan hasil tiap pemeriksaan cocok dengan penyebab itu.\nPapan catatan mengumpulkan gejala dan hasil pemeriksaan.\nJika penyebab yang dipilih keliru, umpan balik menunjuk bukti yang terlewat.\nKasus diambil dari daftar di berkas data, sehingga guru bisa menambah kasus baru.',
          keyboardControls: 'Tab untuk memilih titik periksa, Enter untuk memeriksa, C untuk membuka catatan',
          touchControlsDesc: 'ketuk titik periksa, seret alat ukur, dan ketuk tombol Catatan', interactionHint: 'Ketuk bagian yang ingin diperiksa',
        },
      },
    },

    'rpg-2d': {
      product: 'game RPG 2D', self: 'Game ini', noun: 'game', user: 'pemain', level: 'Level', unit: 'misi', npc: 'NPC', hero: true,
      locations: 'Lokasi Peta', map: 'Nama Peta', prolog: 'Lokasi Prolog', mentor: 'NPC Mentor', perspective: 'Perspektif',
      intro: 'Prolog: pemain menjelajah area awal, datang ke {tempat}, dan berbicara dengan mentor ({mentor}).',
      each: 'Setiap misi: pemain berjalan ke lokasi tujuan, berbicara dengan NPC, membaca materi, lalu mengerjakan aktivitas.',
      places: 'memuat:', move: 'jalan di peta',
      spots: ['Perpustakaan', 'Ruang Kelas', 'Lapangan'], start: 'Gerbang Sekolah',
      config: {},
      // Isian dasar RPG milik Misi Agripreneur; templat kosong memakai kata yang netral.
      blank: { sources: { assetsDescription: 'gambar (karakter utama 4 arah, NPC beserta potret dialog, lokasi, peta, cover) dan musik latar' }, gameplay: { mapName: 'peta' } },
    },

    'kuis-gamifikasi': {
      product: 'kuis gamifikasi escape room', self: 'Kuis ini', noun: 'game', user: 'pemain', level: 'Level', unit: 'misi', npc: 'NPC',
      locations: 'Ruang Tantangan', map: 'Nama Denah', prolog: 'Ruang Pembuka', mentor: 'Pemandu', perspective: 'Sudut Pandang',
      intro: 'Pembuka: di {tempat}, pemandu ({mentor}) menjelaskan misi dan cara keluar dari ruang terkunci.',
      each: 'Setiap misi: pemain memasuki ruang tantangan tujuan, mencari petunjuk pada objek, lalu memecahkan tantangan untuk membuka gerbang berikutnya.',
      places: 'memuat ruang/gerbang tantangan terkunci:', placesNote: 'Objek di tiap ruang dapat diklik untuk menemukan petunjuk.', move: 'navigasi antar ruang/adegan',
      spots: ['Ruang Petunjuk', 'Ruang Kode', 'Ruang Terakhir'], start: 'Pintu Masuk',
      config: {
        sources: { storyboardDetails: 'materi, soal, kode sandi, petunjuk, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (ruang tantangan, objek petunjuk, cover) dan musik latar' },
        flow: { activityTypes: ['isian kode sandi', 'mengurutkan', 'kuis pilihan ganda'] },
        gameplay: {
          perspective: 'Tampilan ruang 2D (point-and-click)', mapName: 'denah ruang',
          mechanics: 'Variasi soal: pilihan ganda, isian kode sandi, susun urutan, dan cocokkan pasangan, dengan sistem Hint, Combo Multiplier, dan Timer opsional.',
          keyboardControls: 'Tab untuk memilih objek, Enter untuk memeriksa, H untuk petunjuk',
          touchControlsDesc: 'ketuk objek untuk memeriksa dan keypad layar untuk kode sandi', interactionHint: 'Ketuk untuk memeriksa',
        },
      },
    },

    'papan-kartu': {
      product: 'game papan dan kartu', self: 'Game ini', noun: 'game', user: 'pemain', level: 'Level', unit: 'misi', npc: 'NPC',
      locations: 'Petak & Area Papan', map: 'Nama Papan', prolog: 'Tempat Mulai', mentor: 'Pemandu', perspective: 'Tampilan Papan',
      intro: 'Pembuka: di {tempat}, pemandu ({mentor}) menjelaskan aturan main dan syarat menang.',
      each: 'Setiap misi: pemain melempar dadu atau mengambil kartu, mendarat di petak, lalu menjawab tantangan untuk maju.',
      places: 'memuat:', move: 'gerak bidak di papan',
      spots: ['Petak Awal', 'Petak Tengah', 'Petak Akhir'], start: 'Garis Mulai',
      config: {
        sources: { storyboardDetails: 'materi, isi kartu tantangan, soal, pembahasan, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (papan, bidak, dadu, kartu, cover) dan musik latar' },
        flow: { prologDialogPages: 3, activityPanelTitle: 'Kartu Tantangan', backButtonLabel: '← Kembali ke Papan', activityTypes: ['kartu tantangan', 'mencocokkan', 'kuis pilihan ganda'], lockSequentialMissions: false, finalReportTitle: 'Hasil Permainan' },
        gameplay: {
          perspective: 'Papan permainan tampak atas, seluruh petak terlihat', mapName: 'papan permainan',
          mechanics: 'Bisa dimainkan sendiri atau bergiliran 2–4 kelompok di satu layar.\nPetak khusus: tantangan, bonus, jebakan, dan kartu kejutan. Tantangan diambil acak dari berkas data tanpa berulang.\nJawaban benar memberi langkah tambahan. Jawaban salah menampilkan pembahasan.\nAnimasi dadu dan bidak singkat dan bisa dilewati.',
          keyboardControls: 'Spasi untuk melempar dadu, angka 1–4 untuk memilih jawaban, Enter untuk lanjut',
          touchControlsDesc: 'ketuk dadu, kartu, dan pilihan jawaban', interactionHint: 'Ketuk dadu untuk jalan',
        },
      },
    },

    'tantangan-cepat': {
      product: 'game tantangan cepat', self: 'Game ini', noun: 'game', user: 'pemain', level: 'Level', unit: 'misi', npc: 'NPC',
      locations: 'Arena', map: 'Nama Daftar Arena', prolog: 'Tempat Mulai', mentor: 'Pemandu', perspective: 'Sudut Pandang',
      intro: 'Pembuka: di {tempat}, pemandu ({mentor}) menjelaskan cara bermain lewat satu contoh yang bisa dicoba.',
      each: 'Setiap misi: pemain memilah, menangkap, atau menyusun jawaban yang benar sebelum waktu habis.',
      places: 'memuat:', move: 'satu putaran permainan',
      spots: ['Arena Pilah', 'Arena Tangkap', 'Arena Susun'], start: 'Garis Mulai',
      config: {
        sources: { storyboardDetails: 'materi, daftar jawaban benar dan pengecoh, pembahasan, dan aturan skor', assetsDescription: 'gambar (arena, objek jawaban, keranjang, cover) dan musik latar' },
        flow: { prologDialogPages: 3, activityPanelTitle: 'Arena Tantangan', backButtonLabel: '← Kembali ke Menu', activityTypes: ['memilah ke kelompok yang benar', 'menangkap jawaban', 'menyusun urutan'], finalReportTitle: 'Papan Hasil' },
        gameplay: {
          perspective: 'Satu arena per layar', mapName: 'daftar arena',
          mechanics: 'Satu putaran berlangsung 60–90 detik. Kecepatannya naik mengikuti jumlah jawaban benar.\nJawaban benar beruntun menambah pengali skor.\nTersedia mode Santai tanpa batas waktu.\nSetelah putaran selesai, tampil daftar jawaban yang keliru beserta penjelasannya.',
          keyboardControls: 'panah kiri dan kanan untuk memilih, Spasi untuk menjawab, P untuk jeda',
          touchControlsDesc: 'seret atau ketuk objek jawaban', interactionHint: 'Seret ke tempat yang benar',
        },
      },
    },
  };
})(window.Portal = window.Portal || {});
