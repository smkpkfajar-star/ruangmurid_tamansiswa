// Preset Studio Generator Prompt. Dasarnya Misi Agripreneur, lalu bagian per tipe (mediaTypes.js), lalu isi preset yang berbeda.
(function (P) {
  function m(no, title, location, npc, activityType) {
    return { missionNumber: no, title: 'Misi ' + no + ' — ' + title, location: location, npc: npc, activityType: activityType, goal: '' };
  }
  function level(goal, missions) {
    return [{ levelNumber: 1, levelTitle: 'Level 1', goal: goal, missions: missions }];
  }

  var SEMUA = 'Semua jurusan';
  var EKSPRESI = P.mediaTypes['visual-novel'].config.gameplay.mechanics.split('\n')[0];

  var base = {
    meta: { presetId: 'preset-misi-agripreneur', presetName: 'RPG 2D — Misi Agripreneur', genre: 'rpg-2d', version: '1.0' },
    identity: {
      title: 'Misi Agripreneur — RPG 2D Desa Minamakmur',
      theme: '',
      subject: 'Usaha Pertanian Terpadu',
      department: 'SMK (Agribisnis / PKWU)',
      grade: 'SMK kelas X',
      description: '',
      architectureType: 'web single page application (HTML, CSS, JavaScript murni, tanpa framework dan tanpa server)',
      aspectRatio: 'landscape 16:9',
      logicalWidth: 1280,
      logicalHeight: 720,
      visualStyle: 'Gaya visual ceria bertema pertanian desa Indonesia. Panel dan modal bergaya kartu membulat, font mudah dibaca, bahasa Indonesia sederhana.',
    },
    // Diisi guru atau hasil impor berkas. TP ada di tiap level, indikator di tiap misi.
    curriculum: { phase: '', element: '', cp: '', files: '', material: '' },
    sources: {
      storyboardFile: 'storyboard.md',
      storyboardDetails: 'materi, dialog NPC, urutan misi, aktivitas, kunci jawaban, dan aturan skor',
      strictStoryboardRule: true,
      assetsFolder: 'assets/',
      assetsDescription: 'gambar (karakter utama 4 arah, NPC beserta potret dialog, bangunan, peta, cover/judul) dan musik latar "Koi Pond Morning"',
      askBeforeCoding: true,
    },
    projectStructure: {
      singleFolder: true,
      coreFiles: 'index.html, style.css, game.js (boleh dipecah per modul), assets/images/, assets/audio/, README.txt',
      offlineNoCdn: true,
      separateDataFile: 'data.js',
    },
    flow: {
      titleScreenButtons: ['Mulai', 'Lanjutkan (muncul jika ada progres tersimpan)', 'Panduan', 'Pengaturan'],
      prologLocation: 'Balai Desa',
      prologMentor: 'Pak Wayan',
      prologDialogPages: 8,
      prologEndChoices: ['Nanti', 'Mulai Aktivitas'],
      activityPanelTitle: 'Aktivitas Agripreneur',
      backButtonLabel: '← Kembali ke Desa',
      activityTypes: ['kuis pilihan ganda', 'mencocokkan', 'mengurutkan'],
      lockSequentialMissions: true,
      finalReportTitle: 'Laporan Akhir Petualangan',
      finalReportCallout: 'Sertakan teks ajakan bermain dengan teman sekelas untuk membandingkan skor, serta tombol "Reset & Mulai Ulang".',
      levels: level('Murid mampu merencanakan usaha pertanian terpadu dari potensi desa dan rantai pasoknya.', [
        m(1, 'Pengenalan Ekosistem Desa', 'Kolam Nila', 'Pak Darmo', 'kuis pilihan ganda'),
        m(2, 'Rantai Pasok & Koperasi', 'Koperasi', 'Bu Sari', 'mencocokkan'),
        m(3, 'Rencana Usaha Terpadu', 'Klinik Bisnis', 'Pak Wayan', 'mengurutkan'),
      ]),
    },
    gameplay: {
      perspective: 'Tampilan atas (top-down)',
      mapName: 'peta desa',
      locations: ['Kolam Nila', 'Sawah Pak Darmo', 'Kandang Ternak', 'Balai Desa', 'Pasar Desa', 'Koperasi', 'Pojok Keuangan', 'Rumah Produksi', 'Klinik Bisnis', 'Panggung'],
      mechanics: '',
      keyboardControls: 'WASD atau tombol panah untuk berjalan, E untuk bicara dengan NPC terdekat, M untuk membuka peta',
      touchControls: true,
      touchControlsDesc: 'joystick virtual di kiri bawah dan tombol "Sentuh/Bicara" yang muncul saat dekat NPC',
      collisionAndCamera: true,
      interactionHint: 'Tekan E',
      directionCompass: true,
      compassName: 'Panduan Arah',
      notificationPopup: 'Pemberitahuan',
    },
    hud: {
      showLivesAndScore: true,
      showActiveMissionBanner: true,
      showMapModal: true,
      showHowToPlayModal: true,
      credits: {
        author: 'Fath Fadhilah Wardiwira',
        visualCredit: 'ChatGPT',
        musicCredit: 'Generate AI Google Gemini - Koi Pond Morning',
        disclaimer: 'skema permainan dan nama tempat fiktif serta hanya pendukung pembelajaran',
      },
      showRestartInInfo: true,
      showAudioSettingsModal: true,
    },
    scoringAndAudio: {
      useLives: true,
      initialLives: 3,
      wrongAnswerPenalty: 'Jawaban salah atau gagal mengurangi nyawa sesuai aturan storyboard',
      starCriteria: 'berdasarkan perolehan skor dan ketepatan jawaban pada storyboard',
      checkpointOnZeroLives: true,
      lastMissionFailPenalty: 50,
      lastMissionLifeLoss: 1,
      useLocalStorage: true,
      bgMusicLoop: true,
      autoplayOnFirstInteraction: true,
      webAudioFallback: true,
    },
    technicalFlags: {
      includeWorkflow5Steps: true,
      includeCrossDeviceStandard: true,
      preventScrollZoom: true,
      maxDpr: 2,
      portraitHintMessage: 'Putar perangkat ke mode landscape untuk pengalaman terbaik',
      includeFullscreenApi: true,
      usePointerEvents: true,
      minTouchSizePx: 48,
      testResolutions: ['360×640 (ponsel kecil, portrait dan landscape)', '390×844', '768×1024 (tablet)', '1366×768 (laptop)', '1920×1080', '2560×1080 (layar ultrawide)'],
    },
    // Kosong berarti disusun otomatis dari judul, lokasi, dan mapel.
    thumbnail: { title: '', scene: '', colors: '' },
    // Rancangan bahan ajar, langkah A-E. Kosong berarti disusun otomatis oleh js/modules/design.js.
    design: {
      scope: '', audience: '', idea: '', extras: [], description: '', outline: '', outlineNote: '', flowTheme: 'warna',
      model: '', target: '', implementation: '', weeks: '', schedule: [], imageStyle: '', scenes: [], format: 'rancangan', paper: 'A4', fileCode: '',
    },
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // Objek digabung per kunci; array dan nilai lain ditimpa utuh.
  function merge(target, over) {
    Object.keys(over).forEach(function (k) {
      var v = over[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) merge(target[k] || (target[k] = {}), v);
      else target[k] = v;
    });
    return target;
  }

  function preset(id, name, genre, over) {
    var config = merge(merge(clone(base), P.mediaTypes[genre].config), over);
    config.meta = { presetId: id, presetName: name, genre: genre, version: '1.0' };
    return { id: id, name: name, genre: genre, config: config };
  }

  function subject(title, mapel, department, grade, style, author) {
    return {
      identity: { title: title, subject: mapel, department: department, grade: grade, visualStyle: style },
      hud: { credits: { author: author, visualCredit: '', musicCredit: '', disclaimer: 'seluruh tokoh dan kasus fiktif serta hanya pendukung pembelajaran' } },
    };
  }

  // Nama kelompok di daftar pilihan Studio.
  function group(name, list) {
    list.forEach(function (p) { p.group = name; });
    return list;
  }

  // Templat tanpa materi, untuk mapel apa pun. Kolom kosongnya ditandai sebagai kolom wajib di Studio.
  function blank(type) {
    var t = P.mediaTypes[type.id];
    var gim = type.category === 'gim-edukasi';
    var over = merge({
      identity: { title: '', subject: '', department: '', grade: '', visualStyle: 'Gaya visual ceria dan bersih, font mudah dibaca, bahasa Indonesia sederhana.' },
      flow: {
        prologLocation: '', prologMentor: '', activityPanelTitle: 'Aktivitas', backButtonLabel: '← Kembali', finalReportTitle: 'Laporan Akhir',
        levels: [{ levelNumber: 1, levelTitle: t.level + ' 1', goal: '', missions: [{ missionNumber: 1, title: '', location: '', npc: '', activityType: '', goal: '' }] }],
      },
      gameplay: { locations: [] },
      hud: { credits: { author: '', visualCredit: '', musicCredit: '', disclaimer: '' } },
    }, gim ? {} : {
      projectStructure: { coreFiles: 'index.html, style.css, app.js (boleh dipecah per modul), assets/images/, assets/audio/, README.txt' },
      flow: { prologDialogPages: 3, finalReportCallout: 'Sertakan satu pertanyaan refleksi tentang hal yang baru dipahami, serta tombol "Mulai Ulang".' },
      scoringAndAudio: { useLives: false },
    });
    return preset('preset-kosong-' + type.id, 'Kosong — ' + type.label, type.id, merge(merge(over, clone(t.config)), t.blank || {}));
  }

  // Preset pertama tiap tipe dipakai mengisi kolom yang hilang pada draft lama, jadi kelompok Kejuruan tetap di atas.
  P.presets = [].concat(
    group('Kejuruan', [
      preset('preset-misi-agripreneur', 'RPG 2D — Misi Agripreneur', 'rpg-2d', {
        thumbnail: { scene: 'siswa SMK berdiri di tepi kolam nila, sawah dan balai desa terlihat di belakangnya', colors: 'hijau sawah dan biru kolam' },
      }),

      preset('preset-rpl-git', 'RPG 2D — GitBranch Rescue (RPL)', 'rpg-2d', merge(
        subject('GitBranch Rescue — Misi Kolaborasi Tim RPL', 'Pemrograman Web & Perangkat Lunak', 'RPL', 'SMK kelas XI',
          'Gaya visual kantor developer modern, warna kontras, bahasa Indonesia sederhana dengan istilah Git asli.', 'Tim Produktif RPL'),
        {
          thumbnail: { scene: 'siswa SMK memegang laptop, di belakangnya diagram cabang kode bercahaya di kantor developer', colors: 'biru dan ungu' },
          sources: { assetsDescription: 'gambar (karakter developer 4 arah, NPC beserta potret dialog, ruangan, peta kantor, cover) dan musik latar' },
          flow: {
            prologLocation: 'Ruang Lead Developer', prologMentor: 'Kak Rani', activityPanelTitle: 'Terminal Tim', backButtonLabel: '← Kembali ke Kantor',
            levels: level('Murid mampu berkolaborasi dalam proyek kode memakai branch, pull request, dan penyelesaian merge conflict.', [
              m(1, 'Membuat Branch Fitur', 'Meja Developer', 'Dimas', 'mengurutkan'),
              m(2, 'Mengajukan Pull Request', 'Ruang Review', 'Sinta', 'kuis pilihan ganda'),
              m(3, 'Menyelesaikan Merge Conflict', 'Ruang Server', 'Kak Rani', 'mencocokkan'),
            ]),
          },
          gameplay: { mapName: 'peta kantor developer', locations: ['Ruang Lead Developer', 'Meja Developer', 'Ruang Review', 'Ruang Server', 'Papan Sprint'] },
        })),

      preset('preset-dkv-brief', 'Visual Novel — Klien Brief Studio (DKV)', 'visual-novel', merge(
        subject('Klien Brief Studio — Simulasi Desainer DKV', 'Dasar-Dasar Desain Grafis & Tipografi', 'DKV', 'SMK kelas X',
          'Gaya ilustrasi studio kreatif, ekspresi karakter jelas, tipografi rapi, bahasa Indonesia sederhana.', 'Tim Produktif DKV'),
        {
          thumbnail: { scene: 'siswa desainer menunjukkan dua pilihan poster tanpa tulisan kepada klien di studio desain', colors: 'merah muda dan krem' },
          sources: { assetsDescription: 'gambar (latar adegan, karakter dengan beberapa ekspresi, contoh desain, cover) dan musik latar' },
          flow: {
            prologLocation: 'Studio Desain', prologMentor: 'Mbak Ayu', activityPanelTitle: 'Meja Desain', backButtonLabel: '← Kembali ke Studio',
            finalReportTitle: 'Rapor Desainer',
            levels: level('Murid mampu menerjemahkan kebutuhan klien menjadi keputusan desain dan menjelaskan alasannya.', [
              m(1, 'Wawancara Klien UMKM', 'Kedai Klien', 'Bu Ratna', 'pilihan keputusan bercabang'),
              m(2, 'Hierarki Tipografi & Palet', 'Studio Desain', 'Mbak Ayu', 'mencocokkan'),
              m(3, 'Presentasi Keputusan Desain', 'Ruang Presentasi', 'Bu Ratna', 'pilihan keputusan bercabang'),
            ]),
          },
          gameplay: {
            locations: ['Studio Desain', 'Kedai Klien', 'Ruang Presentasi'],
            mechanics: EKSPRESI + '\nPilihan keputusan bercabang memengaruhi indikator hubungan dan skor profesionalisme.',
          },
        })),

      preset('preset-titl-panel', 'Simulasi — Lab Panel 1 Fasa (TITL)', 'simulasi-praktik', merge(
        subject('Lab Panel 1 Fasa — Simulasi Instalasi Aman K3', 'Instalasi Penerangan Listrik', 'TITL', 'SMK kelas XI',
          'Gaya bengkel listrik yang bersih, simbol komponen sesuai PUIL, rambu K3 jelas, bahasa Indonesia teknis sederhana.', 'Tim Produktif TITL'),
        {
          thumbnail: { scene: 'siswa SMK memakai helm, kacamata pelindung, dan sarung tangan isolasi di samping panel listrik tertutup, lampu indikatornya menyala', colors: 'kuning dan abu-abu tua' },
          sources: { storyboardDetails: 'materi, urutan pemasangan, skema rangkaian, kondisi korsleting, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (MCB, sakelar tukar, fiting lampu, kabel, alat ukur, meja kerja, cover) dan musik latar' },
          flow: {
            prologLocation: 'Ruang Pengarahan K3', prologMentor: 'Pak Budi', activityPanelTitle: 'Meja Rakit', backButtonLabel: '← Kembali ke Bengkel',
            activityTypes: ['merakit rangkaian', 'mengukur dengan multimeter', 'mengurutkan'],
            finalReportTitle: 'Laporan Praktik',
            levels: level('Murid mampu merangkai dan menguji instalasi penerangan satu fasa sesuai prosedur K3.', [
              m(1, 'Kenali Komponen & APD', 'Rak Komponen', 'Pak Budi', 'mengurutkan'),
              m(2, 'Rangkai Sakelar Tukar', 'Meja Rakit', 'Mas Andi', 'merakit rangkaian'),
              m(3, 'Uji Kontinuitas & Uji Daya', 'Panel Uji', 'Pak Budi', 'mengukur dengan multimeter'),
            ]),
          },
          gameplay: {
            perspective: 'Tampilan depan meja kerja 2D', mapName: 'area bengkel',
            locations: ['Rak Komponen', 'Meja Rakit', 'Panel Uji', 'Ruang Pengarahan K3'],
            mechanics: 'Interaksi: drag-and-drop komponen, klik komponen, sakelar/slider parameter, dan panel inspeksi/alat ukur (multimeter, terminal log, indikator keselamatan K3).\nPeringatan K3 / Error Praktik muncul jika urutan pemasangan salah, disertai penyebab dan langkah yang benar.',
            keyboardControls: 'Tab untuk memilih komponen, Enter untuk memasang, R untuk memutar, Esc untuk batal',
            touchControlsDesc: 'seret dan lepas komponen, ketuk sakelar untuk menguji', interactionHint: 'Seret komponen ke terminal',
          },
        })),

      preset('preset-otomotif-injeksi', 'Kuis Escape Room — Diagnosa Injeksi (TSM)', 'kuis-gamifikasi', merge(
        subject('Bengkel Diagnosa Injeksi — Escape Room Otomotif', 'Pemeliharaan Mesin Sepeda Motor', 'TSM', 'SMK kelas XII',
          'Gaya bengkel motor malam hari, lampu indikator menyala, angka kode besar dan mudah dibaca, bahasa Indonesia sederhana.', 'Tim Produktif Otomotif'),
        {
          thumbnail: { scene: 'siswa SMK memeriksa sepeda motor injeksi di bengkel malam hari, lampu indikator mesin menyala dan pintu bengkel bergembok kode', colors: 'merah dan jingga' },
          sources: { storyboardDetails: 'materi, tabel kode kedipan MIL, soal, kode sandi, petunjuk, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (ruang bengkel, motor, lampu MIL, komponen injeksi, cover) dan musik latar' },
          flow: {
            prologLocation: 'Pintu Bengkel', prologMentor: 'Bang Joko', activityPanelTitle: 'Panel Diagnosa', backButtonLabel: '← Kembali ke Bengkel',
            finalReportTitle: 'Laporan Servis',
            levels: level('Murid mampu mendiagnosis gangguan sistem injeksi dari kode MIL dan menentukan urutan servisnya.', [
              m(1, 'Baca Kedipan MIL', 'Ruang Diagnosa', 'Bang Joko', 'isian kode sandi'),
              m(2, 'Periksa Komponen Injeksi', 'Meja Komponen', 'Mbak Dewi', 'kuis pilihan ganda'),
              m(3, 'Urutkan Langkah Servis', 'Area Servis', 'Bang Joko', 'mengurutkan'),
            ]),
          },
          gameplay: {
            mapName: 'denah bengkel',
            locations: ['Pintu Bengkel', 'Ruang Diagnosa', 'Meja Komponen', 'Area Servis'],
          },
        })),
    ]),

    group('Normatif & Adaptif', [
      preset('preset-agama-amanah', 'Pendidikan Agama — Amanah di Meja Kasir (Visual Novel)', 'visual-novel', merge(
        subject('Amanah di Meja Kasir — Studi Kasus Kejujuran', 'Pendidikan Agama dan Budi Pekerti', SEMUA, 'SMK kelas X',
          'Gaya ilustrasi koperasi sekolah yang hangat, ekspresi karakter jelas, bahasa Indonesia santun.', 'Tim Guru Pendidikan Agama'),
        {
          identity: { description: 'Kasusnya berlaku untuk semua agama. Kutipan kitab suci hanya dari storyboard. Jangan menggambarkan nabi atau tokoh suci.' },
          thumbnail: { scene: 'dua siswa SMK di meja kasir koperasi, salah satunya mengembalikan uang lebih kepada pembeli yang tersenyum', colors: 'hijau lembut dan krem' },
          flow: {
            prologLocation: 'Koperasi Sekolah', prologMentor: 'Bu Endah', activityPanelTitle: 'Buku Refleksi', backButtonLabel: '← Kembali ke Koperasi', finalReportTitle: 'Catatan Refleksi',
            finalReportCallout: 'Sertakan satu pertanyaan refleksi untuk didiskusikan di kelas, serta tombol "Reset & Mulai Ulang".',
            levels: level('Murid mampu mengambil keputusan yang jujur dan amanah di tempat kerja serta mengaitkannya dengan ajaran agamanya.', [
              m(1, 'Kembalian yang Berlebih', 'Meja Kasir', 'Dita', 'pilihan keputusan bercabang'),
              m(2, 'Ajakan Mengubah Catatan Stok', 'Gudang', 'Rio', 'pilihan keputusan bercabang'),
              m(3, 'Menghubungkan Kasus dengan Ajaran Agama', 'Ruang Refleksi', 'Bu Endah', 'mencocokkan'),
            ]),
          },
          gameplay: { locations: ['Koperasi Sekolah', 'Meja Kasir', 'Gudang', 'Ruang Refleksi'], mechanics: EKSPRESI + '\nPilihan keputusan bercabang memengaruhi kepercayaan tokoh lain dan skor sikap.' },
        })),

      preset('preset-pancasila-musyawarah', 'Pendidikan Pancasila — Musyawarah Kampung (Visual Novel)', 'visual-novel', merge(
        subject('Musyawarah Kampung — Hak dan Kewajiban Warga', 'Pendidikan Pancasila', SEMUA, 'SMK kelas XI',
          'Gaya ilustrasi kampung Indonesia yang ramah, warga beragam latar, bahasa Indonesia sederhana.', 'Tim Guru Pendidikan Pancasila'),
        {
          identity: { description: 'Siswa menganalisis kasus pelanggaran hak dan pengingkaran kewajiban warga, lalu merumuskan solusinya.' },
          thumbnail: { scene: 'warga beragam usia dan latar duduk melingkar bermusyawarah di balai kampung, seorang siswa SMK mencatat', colors: 'merah bata dan krem' },
          flow: {
            prologLocation: 'Pos Ronda', prologMentor: 'Pak Slamet', activityPanelTitle: 'Meja Musyawarah', backButtonLabel: '← Kembali ke Kampung', finalReportTitle: 'Hasil Musyawarah',
            levels: level('Murid mampu menyelesaikan masalah warga lewat musyawarah dengan menyeimbangkan hak dan kewajiban.', [
              m(1, 'Mendengar Keluhan Warga', 'Warung Kampung', 'Bu Tini', 'pilihan keputusan bercabang'),
              m(2, 'Memilah Hak dan Kewajiban', 'Pos Ronda', 'Pak Slamet', 'mencocokkan'),
              m(3, 'Menyepakati Solusi yang Adil', 'Balai Warga', 'Pak Slamet', 'pilihan keputusan bercabang'),
            ]),
          },
          gameplay: { locations: ['Pos Ronda', 'Warung Kampung', 'Balai Warga'], mechanics: EKSPRESI + '\nPilihan keputusan bercabang memengaruhi tingkat mufakat warga dan skor sikap demokratis.' },
        })),

      preset('preset-bindo-cek-fakta', 'Bahasa Indonesia — Wartawan Sekolah (RPG 2D)', 'rpg-2d', merge(
        subject('Wartawan Sekolah — Misi Cek Fakta', 'Bahasa Indonesia', SEMUA, 'SMK kelas X',
          'Gaya visual lingkungan sekolah yang ceria, papan berita jelas, bahasa Indonesia baku yang ringan.', 'Tim Guru Bahasa Indonesia'),
        {
          identity: { description: 'Siswa menilai kredibilitas teks dengan sumber lain, lalu menyusun teks laporan.' },
          thumbnail: { scene: 'siswa wartawan memegang kaca pembesar dan buku catatan di depan mading sekolah yang kertasnya polos', colors: 'biru cerah dan kuning' },
          sources: { assetsDescription: 'gambar (wartawan sekolah 4 arah, NPC beserta potret dialog, ruangan, peta sekolah, cover) dan musik latar' },
          flow: {
            prologLocation: 'Ruang Redaksi', prologMentor: 'Kak Naya', activityPanelTitle: 'Meja Redaksi', backButtonLabel: '← Kembali ke Sekolah', finalReportTitle: 'Laporan Redaksi',
            levels: level('Murid mampu menilai kebenaran informasi dan menyusunnya menjadi teks laporan yang runtut.', [
              m(1, 'Membedakan Fakta dan Opini', 'Kantin', 'Bu Yati', 'kuis pilihan ganda'),
              m(2, 'Menguji Kredibilitas Sumber', 'Perpustakaan', 'Pak Adi', 'mencocokkan'),
              m(3, 'Menyusun Teks Laporan', 'Ruang Redaksi', 'Kak Naya', 'mengurutkan'),
            ]),
          },
          gameplay: { mapName: 'peta sekolah', locations: ['Ruang Redaksi', 'Kantin', 'Perpustakaan', 'Mading Sekolah', 'Lapangan'] },
        })),

      preset('preset-sejarah-proklamasi', 'Sejarah — Jejak Proklamasi (RPG 2D)', 'rpg-2d', merge(
        subject('Jejak Proklamasi — Penjelajah Arsip 1945', 'Sejarah', SEMUA, 'SMK kelas XI',
          'Gaya visual Indonesia tahun 1940-an berwarna sepia hangat, bangunan mengikuti foto arsip, bahasa Indonesia sederhana.', 'Tim Guru Sejarah'),
        {
          identity: { description: 'Tokoh sejarah hanya muncul lewat arsip dan kutipan bersumber, bukan sebagai NPC dengan dialog karangan.' },
          thumbnail: { scene: 'siswa SMK membuka kotak arsip tua, di belakangnya siluet rumah bersejarah dan bendera Merah Putih (merah di atas, putih di bawah)', colors: 'sepia dan merah tua' },
          sources: { assetsDescription: 'gambar (penjelajah arsip 4 arah, NPC pemandu beserta potret dialog, bangunan bersejarah, peta, cover) dan musik latar' },
          flow: {
            prologLocation: 'Ruang Arsip', prologMentor: 'Bu Laras', activityPanelTitle: 'Meja Arsip', backButtonLabel: '← Kembali ke Peta', finalReportTitle: 'Laporan Penjelajah Arsip',
            levels: level('Murid mampu menjelaskan urutan dan makna peristiwa di sekitar Proklamasi Kemerdekaan Indonesia.', [
              m(1, 'Peristiwa Rengasdengklok', 'Rengasdengklok', 'Mas Harun', 'kuis pilihan ganda'),
              m(2, 'Perumusan Naskah Proklamasi', 'Rumah Laksamana Maeda', 'Mbak Sekar', 'mencocokkan'),
              m(3, 'Detik-Detik Proklamasi', 'Pegangsaan Timur 56', 'Bu Laras', 'mengurutkan'),
            ]),
          },
          gameplay: { mapName: 'peta jejak sejarah', locations: ['Ruang Arsip', 'Rengasdengklok', 'Rumah Laksamana Maeda', 'Pegangsaan Timur 56'] },
          hud: { credits: { disclaimer: 'tokoh pemandu fiktif, sedangkan peristiwa, tempat, dan tanggal mengikuti sumber pada storyboard' } },
        })),

      preset('preset-pjok-pertolongan-pertama', 'PJOK — Pos P3K Lapangan (Simulasi)', 'simulasi-praktik', merge(
        subject('Pos P3K Lapangan — Simulasi Pertolongan Pertama', 'Pendidikan Jasmani, Olahraga, dan Kesehatan', SEMUA, 'SMK kelas X',
          'Gaya lapangan sekolah yang cerah, alat P3K besar dan jelas, tanpa gambar luka yang mengerikan, bahasa Indonesia sederhana.', 'Tim Guru PJOK'),
        {
          identity: { description: 'Langkah pertolongan hanya mengikuti storyboard yang sudah diperiksa guru.' },
          thumbnail: { scene: 'siswa SMK membalut pergelangan kaki temannya di tepi lapangan, di sampingnya kotak P3K putih berlambang palang hijau', colors: 'hijau lapangan dan putih' },
          sources: { storyboardDetails: 'materi, kondisi korban, alat P3K, urutan pertolongan pertama, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (lapangan, korban cedera ringan, isi kotak P3K, kartu langkah, cover) dan musik latar' },
          flow: {
            prologLocation: 'Tepi Lapangan', prologMentor: 'Pak Wahyu', activityPanelTitle: 'Meja P3K', backButtonLabel: '← Kembali ke Lapangan', finalReportTitle: 'Laporan Petugas P3K',
            activityTypes: ['mengurutkan', 'memilih alat', 'kuis pilihan ganda'],
            levels: level('Murid mampu memberi pertolongan pertama pada cedera ringan dengan urutan yang aman.', [
              m(1, 'Mengamankan Lokasi dan Menilai Kondisi', 'Tepi Lapangan', 'Pak Wahyu', 'mengurutkan'),
              m(2, 'Menangani Luka Lecet dan Keseleo', 'Pos P3K', 'Tika', 'memilih alat'),
              m(3, 'Kapan Harus Memanggil Bantuan', 'Meja Lapor', 'Pak Wahyu', 'kuis pilihan ganda'),
            ]),
          },
          gameplay: {
            perspective: 'Tampilan samping lapangan 2D', mapName: 'area lapangan', locations: ['Tepi Lapangan', 'Pos P3K', 'Meja Lapor'],
            mechanics: 'Interaksi: seret alat P3K ke korban, klik kartu langkah, dan baca panel kondisi korban.\nPeringatan keselamatan muncul jika langkahnya berbahaya atau urutannya salah, disertai penyebab dan langkah yang benar.',
          },
        })),

      preset('preset-seni-galeri', 'Seni dan Budaya — Galeri Terkunci (Escape Room)', 'kuis-gamifikasi', merge(
        subject('Galeri Terkunci — Escape Room Unsur Rupa', 'Seni dan Budaya (Seni Rupa)', SEMUA, 'SMK kelas X',
          'Gaya galeri seni yang elegan, karya rupa Nusantara sebagai teka-teki, bahasa Indonesia sederhana.', 'Tim Guru Seni dan Budaya'),
        {
          identity: { description: 'Siswa mengenali unsur rupa dan prinsip desain pada karya di sekitarnya.' },
          thumbnail: { scene: 'siswa SMK menyorotkan senter ke kain batik dan roda warna di galeri malam hari, pintu bergembok di belakangnya', colors: 'ungu tua dan emas' },
          sources: { assetsDescription: 'gambar (ruang galeri, karya rupa buatan sendiri atau berlisensi bebas, cover) dan musik latar' },
          flow: {
            prologLocation: 'Lobi Galeri', prologMentor: 'Mbak Kirana', activityPanelTitle: 'Meja Kurator', backButtonLabel: '← Kembali ke Galeri', finalReportTitle: 'Catatan Kurator',
            activityTypes: ['isian kode sandi', 'mencocokkan', 'kuis pilihan ganda'],
            levels: level('Murid mampu menganalisis unsur dan prinsip seni rupa pada sebuah karya.', [
              m(1, 'Garis, Bidang, dan Tekstur', 'Ruang Garis', 'Mbak Kirana', 'mencocokkan'),
              m(2, 'Kode Roda Warna', 'Ruang Warna', 'Pak Bima', 'isian kode sandi'),
              m(3, 'Prinsip Desain pada Motif Batik', 'Ruang Batik', 'Mbak Kirana', 'kuis pilihan ganda'),
            ]),
          },
          gameplay: { mapName: 'denah galeri', locations: ['Lobi Galeri', 'Ruang Garis', 'Ruang Warna', 'Ruang Batik'] },
        })),

      preset('preset-matematika-menara', 'Matematika — Kode Menara (Escape Room)', 'kuis-gamifikasi', merge(
        subject('Kode Menara — Escape Room Trigonometri', 'Matematika', SEMUA, 'SMK kelas X',
          'Gaya lokasi proyek yang cerah, segitiga bantu dan angka besar mudah dibaca, bahasa Indonesia sederhana.', 'Tim Guru Matematika'),
        {
          identity: { description: 'Soal perbandingan trigonometri memakai situasi kerja sesuai program keahlian siswa.' },
          thumbnail: { scene: 'siswa SMK berhelm proyek mengukur sudut ke puncak menara, garis segitiga siku-siku transparan menghubungkan keduanya', colors: 'biru langit dan jingga' },
          sources: { assetsDescription: 'gambar (lokasi proyek, menara, alat ukur sudut, segitiga bantu, cover) dan musik latar' },
          flow: {
            prologLocation: 'Gerbang Proyek', prologMentor: 'Bu Nisa', activityPanelTitle: 'Meja Hitung', backButtonLabel: '← Kembali ke Proyek', finalReportTitle: 'Laporan Survei',
            activityTypes: ['isian kode sandi', 'mencocokkan', 'kuis pilihan ganda'],
            levels: level('Murid mampu menerapkan perbandingan trigonometri untuk menentukan tinggi dan sudut benda nyata.', [
              m(1, 'Sisi Depan, Samping, dan Miring', 'Pos Ukur', 'Bu Nisa', 'mencocokkan'),
              m(2, 'Menghitung Tinggi Menara', 'Kaki Menara', 'Mas Galih', 'isian kode sandi'),
              m(3, 'Memilih Sudut Tangga yang Aman', 'Gudang Alat', 'Bu Nisa', 'kuis pilihan ganda'),
            ]),
          },
          gameplay: { mapName: 'denah proyek', locations: ['Gerbang Proyek', 'Pos Ukur', 'Kaki Menara', 'Gudang Alat'] },
        })),

      preset('preset-inggris-first-day', 'Bahasa Inggris — First Day at Work (Visual Novel)', 'visual-novel', merge(
        subject('First Day at Work — English for Service', 'Bahasa Inggris', SEMUA, 'SMK kelas X',
          'Gaya kantor layanan yang modern, ekspresi karakter jelas. Dialog cerita berbahasa Inggris tingkat dasar; petunjuk dan umpan balik berbahasa Indonesia.', 'Tim Guru Bahasa Inggris'),
        {
          identity: { description: 'Situasi kerja dan kosakatanya disesuaikan dengan program keahlian siswa.' },
          thumbnail: { scene: 'siswa SMK magang menyambut tamu di meja resepsionis kantor modern, dua gelembung percakapan kosong di antara mereka', colors: 'biru tua dan putih' },
          flow: {
            prologLocation: 'Front Desk', prologMentor: 'Ms. Clara', activityPanelTitle: 'Meja Percakapan', backButtonLabel: '← Kembali ke Kantor', finalReportTitle: 'Laporan Percakapan',
            levels: level('Murid mampu menyapa tamu, mencatat pesan telepon, dan menyampaikan pendapat dalam bahasa Inggris yang sopan.', [
              m(1, 'Greeting a Guest', 'Front Desk', 'Mr. Daniel', 'pilihan keputusan bercabang'),
              m(2, 'Taking a Phone Message', 'Help Desk', 'Ms. Clara', 'mencocokkan'),
              m(3, 'Giving and Defending an Opinion', 'Meeting Room', 'Ms. Clara', 'pilihan keputusan bercabang'),
            ]),
          },
          gameplay: {
            locations: ['Front Desk', 'Help Desk', 'Meeting Room'],
            mechanics: EKSPRESI + '\nPilihan kalimat memengaruhi kepuasan tamu dan skor kesantunan berbahasa Inggris.\nKata kunci dapat diketuk untuk melihat arti dan contoh kalimat dari berkas data.',
          },
        })),

      preset('preset-informatika-akun', 'Informatika — Akun Terkunci (Escape Room)', 'kuis-gamifikasi', merge(
        subject('Akun Terkunci — Escape Room Keamanan Digital', 'Informatika', SEMUA, 'SMK kelas X',
          'Gaya ruang komputer bernuansa neon, ikon gembok dan layar besar, bahasa Indonesia sederhana dengan istilah teknis seperlunya.', 'Tim Guru Informatika'),
        {
          identity: { description: 'Contoh kasus memakai aplikasi di program keahlian siswa. Jangan pernah meminta kata sandi atau data pribadi asli siswa.' },
          thumbnail: { scene: 'siswa SMK di depan layar besar bergambar gembok dan kunci, beberapa ikon surat mencurigakan mengelilinginya', colors: 'biru tua dan hijau neon' },
          sources: { assetsDescription: 'gambar (lab komputer, layar login tiruan, ikon pesan, gembok, cover) dan musik latar' },
          flow: {
            prologLocation: 'Lab Komputer', prologMentor: 'Kak Bagas', activityPanelTitle: 'Terminal Keamanan', backButtonLabel: '← Kembali ke Lab', finalReportTitle: 'Laporan Keamanan Akun',
            levels: level('Murid mampu melindungi akun digitalnya dengan kata sandi kuat, autentikasi dua langkah, dan kewaspadaan terhadap phishing.', [
              m(1, 'Ciri Kata Sandi yang Kuat', 'Ruang Login', 'Kak Bagas', 'isian kode sandi'),
              m(2, 'Mengenali Pesan Phishing', 'Kotak Masuk', 'Rara', 'kuis pilihan ganda'),
              m(3, 'Memasang Autentikasi Dua Langkah', 'Ruang Server', 'Kak Bagas', 'mengurutkan'),
            ]),
          },
          gameplay: { mapName: 'denah lab', locations: ['Lab Komputer', 'Ruang Login', 'Kotak Masuk', 'Ruang Server'] },
        })),

      preset('preset-ipas-energi', 'Projek IPAS — Audit Energi Rumah (Simulasi)', 'simulasi-praktik', merge(
        subject('Audit Energi Rumah — Lab Projek IPAS', 'Projek Ilmu Pengetahuan Alam dan Sosial', SEMUA, 'SMK kelas X',
          'Gaya rumah Indonesia dengan potongan ruang, alat ukur dan grafik sederhana yang jelas, bahasa Indonesia sederhana.', 'Tim Guru Projek IPAS'),
        {
          identity: { description: 'Siswa menyelidiki perubahan energi dan biaya listrik, lalu mempertahankan kesimpulannya dengan data.' },
          thumbnail: { scene: 'siswa SMK memegang papan catatan di depan potongan rumah dengan lampu, kipas, dan kulkas menyala, panah energi mengalir dari meteran listrik ke alat-alat itu', colors: 'kuning hangat dan hijau' },
          sources: { storyboardDetails: 'materi, daya dan lama pemakaian alat, tarif listrik, kunci perhitungan, dan aturan skor', assetsDescription: 'gambar (ruang rumah, peralatan listrik, kWh meter, tabel data, cover) dan musik latar' },
          flow: {
            prologLocation: 'Ruang Tamu', prologMentor: 'Bu Hesti', activityPanelTitle: 'Lembar Penyelidikan', backButtonLabel: '← Kembali ke Rumah', finalReportTitle: 'Laporan Penyelidikan',
            activityTypes: ['mencocokkan', 'mengisi tabel data', 'mengurutkan'],
            levels: level('Murid mampu menghitung pemakaian energi listrik di rumah dan menyusun rencana penghematannya.', [
              m(1, 'Mengamati Perubahan Energi', 'Dapur', 'Bu Hesti', 'mencocokkan'),
              m(2, 'Menghitung Pemakaian Listrik', 'Meteran Listrik', 'Pak Agus', 'mengisi tabel data'),
              m(3, 'Menyusun Rencana Hemat Energi', 'Meja Data', 'Bu Hesti', 'mengurutkan'),
            ]),
          },
          gameplay: {
            perspective: 'Tampilan potongan rumah 2D', mapName: 'denah rumah', locations: ['Ruang Tamu', 'Dapur', 'Meteran Listrik', 'Meja Data'],
            mechanics: 'Interaksi: klik alat listrik untuk melihat dayanya, atur lama pemakaian dengan slider, lalu baca kWh meter dan grafik biaya.\nPeringatan muncul jika data tidak masuk akal atau satuannya salah, disertai penyebab dan cara memperbaikinya.',
          },
        })),
    ]),

    group('Mapel lain', [
      preset('preset-kik-kios', 'Kewirausahaan (KIK) — Kios Perdana (Simulasi)', 'simulasi-praktik', merge(
        subject('Kios Perdana — Simulasi Usaha Siswa', 'Kreativitas, Inovasi, dan Kewirausahaan', SEMUA, 'SMK kelas XI',
          'Gaya bazar sekolah yang ceria, produk dan angka harga jelas, bahasa Indonesia sederhana.', 'Tim Guru Kewirausahaan'),
        {
          identity: { description: 'Produk atau jasanya disesuaikan dengan program keahlian siswa.' },
          thumbnail: { scene: 'dua siswa SMK menjaga kios bazar dengan produk tertata rapi, salah satunya melayani pelanggan sambil memegang kalkulator', colors: 'jingga dan toska' },
          sources: { storyboardDetails: 'materi, profil pelanggan, daftar biaya, harga jual, kejadian pasar, kunci perhitungan, dan aturan skor', assetsDescription: 'gambar (kios, produk, bahan, pelanggan, cover) dan musik latar' },
          flow: {
            prologLocation: 'Bazar Sekolah', prologMentor: 'Bu Ratih', activityPanelTitle: 'Buku Usaha', backButtonLabel: '← Kembali ke Kios', finalReportTitle: 'Laporan Usaha',
            activityTypes: ['mencocokkan', 'mengisi tabel data', 'memilih strategi'],
            levels: level('Murid mampu merancang usaha kecil dari kebutuhan pelanggan sampai penetapan harga jual.', [
              m(1, 'Memahami Kebutuhan Pelanggan', 'Meja Survei', 'Bu Ratih', 'mencocokkan'),
              m(2, 'Menghitung Biaya dan Harga Jual', 'Meja Hitung', 'Doni', 'mengisi tabel data'),
              m(3, 'Menjual dan Mengevaluasi', 'Etalase', 'Bu Ratih', 'memilih strategi'),
            ]),
          },
          gameplay: {
            perspective: 'Tampilan depan kios 2D', mapName: 'denah bazar', locations: ['Bazar Sekolah', 'Meja Survei', 'Meja Hitung', 'Etalase'],
            mechanics: 'Interaksi: seret bahan dan produk, atur harga dengan slider, lalu baca papan biaya, stok, dan laba.\nUmpan balik tampil jika harga di bawah biaya atau stok habis, disertai penyebab dan saran perbaikan.',
          },
        })),

      preset('preset-kka-pemilah', 'Koding & KA — Melatih Mesin Pemilah (Simulasi)', 'simulasi-praktik', merge(
        subject('Melatih Mesin Pemilah — Simulasi Kecerdasan Artifisial', 'Koding dan Kecerdasan Artifisial', SEMUA, 'SMK kelas X',
          'Gaya laboratorium robot yang ramah, kartu data berwarna, bahasa Indonesia sederhana dan istilah KA dijelaskan.', 'Tim Guru Koding dan KA'),
        {
          identity: { description: 'Objek yang dipilah disesuaikan dengan program keahlian siswa. Proses belajar mesin disimulasikan di dalam game, tanpa layanan AI dari internet.' },
          thumbnail: { scene: 'siswa SMK memasukkan kartu gambar ke mesin pemilah bersabuk berjalan, lampu indikator hijau menyala', colors: 'toska dan ungu' },
          sources: { storyboardDetails: 'materi, contoh data dan labelnya, hasil uji model, kasus bias, kunci jawaban, dan aturan skor', assetsDescription: 'gambar (mesin pemilah, kartu data, sabuk berjalan, indikator akurasi, cover) dan musik latar' },
          flow: {
            prologLocation: 'Ruang Kendali', prologMentor: 'Kak Intan', activityPanelTitle: 'Meja Latih', backButtonLabel: '← Kembali ke Lab', finalReportTitle: 'Laporan Uji Model',
            activityTypes: ['mengelompokkan data', 'mengatur parameter', 'kuis pilihan ganda'],
            levels: level('Murid mampu melatih model klasifikasi sederhana, menguji hasilnya, dan menjelaskan dampak bias data.', [
              m(1, 'Memberi Label Data Latih', 'Meja Label', 'Kak Intan', 'mengelompokkan data'),
              m(2, 'Melatih dan Menguji Model', 'Mesin Latih', 'Yoga', 'mengatur parameter'),
              m(3, 'Menemukan Bias dan Dampaknya', 'Ruang Uji', 'Kak Intan', 'kuis pilihan ganda'),
            ]),
          },
          gameplay: {
            perspective: 'Tampilan depan mesin 2D', mapName: 'denah lab', locations: ['Ruang Kendali', 'Meja Label', 'Mesin Latih', 'Ruang Uji'],
            mechanics: 'Interaksi: seret kartu data ke kelompoknya, atur jumlah data latih dengan slider, lalu baca indikator akurasi.\nUmpan balik tampil jika data latih berat sebelah atau salah label, disertai akibatnya pada hasil uji.',
          },
        })),

      preset('preset-jawa-unggah-ungguh', 'Bahasa Jawa — Sowan Simbah (Visual Novel)', 'visual-novel', merge(
        subject('Sowan Simbah — Latihan Unggah-Ungguh Basa', 'Bahasa Jawa', SEMUA, 'SMK kelas X',
          'Gaya rumah Jawa yang hangat, busana dan perabot sesuai adat setempat. Dialog cerita berbahasa Jawa sesuai storyboard; petunjuk berbahasa Indonesia.', 'Tim Guru Bahasa Jawa'),
        {
          identity: { description: 'Ragam ngoko dan krama hanya mengikuti storyboard yang sudah diperiksa guru.' },
          thumbnail: { scene: 'siswa SMK menunduk sopan menyapa simbah di teras rumah joglo pada sore hari', colors: 'cokelat kayu dan hijau daun' },
          flow: {
            prologLocation: 'Teras Sekolah', prologMentor: 'Bu Wulan', activityPanelTitle: 'Papan Unggah-Ungguh', backButtonLabel: '← Kembali ke Cerita', finalReportTitle: 'Rapor Unggah-Ungguh',
            levels: level('Murid mampu memilih ragam basa Jawa yang tepat sesuai dengan lawan bicaranya.', [
              m(1, 'Berbincang dengan Teman Sebaya', 'Teras Sekolah', 'Damar', 'pilihan keputusan bercabang'),
              m(2, 'Berbicara dengan Guru', 'Ruang Guru', 'Bu Wulan', 'mencocokkan'),
              m(3, 'Bertamu ke Rumah Simbah', 'Rumah Simbah', 'Simbah', 'pilihan keputusan bercabang'),
            ]),
          },
          gameplay: { locations: ['Teras Sekolah', 'Ruang Guru', 'Rumah Simbah'], mechanics: EKSPRESI + '\nPilihan ragam bahasa memengaruhi raut wajah lawan bicara dan skor unggah-ungguh.' },
        })),

      preset('preset-bk-karier', 'Bimbingan dan Konseling — Setelah Lulus (Visual Novel)', 'visual-novel', merge(
        subject('Setelah Lulus — Bekerja, Melanjutkan, atau Wirausaha', 'Bimbingan dan Konseling', SEMUA, 'SMK kelas XII',
          'Gaya ilustrasi sekolah yang tenang, ekspresi karakter jelas, bahasa Indonesia yang tidak menghakimi.', 'Tim Guru BK'),
        {
          identity: { description: 'Tidak ada pilihan karier yang salah. Umpan balik membantu siswa mengenali minat dan konsekuensi tiap pilihan.' },
          thumbnail: { scene: 'siswa SMK berdiri di persimpangan tiga jalan menuju kantor, kampus, dan kios usaha', colors: 'biru muda dan jingga senja' },
          flow: {
            prologLocation: 'Ruang BK', prologMentor: 'Bu Anggi', activityPanelTitle: 'Jurnal Karier', backButtonLabel: '← Kembali ke Cerita', finalReportTitle: 'Rencana Karierku',
            finalReportCallout: 'Sertakan ajakan mendiskusikan rencana ini dengan guru BK atau orang tua, serta tombol "Reset & Mulai Ulang".',
            levels: level('Murid mampu menentukan rencana setelah lulus berdasarkan minat, kekuatan diri, dan pilihan yang tersedia.', [
              m(1, 'Mengenali Minat dan Kekuatan Diri', 'Ruang BK', 'Bu Anggi', 'mencocokkan'),
              m(2, 'Membandingkan Tiga Jalan', 'Bursa Kerja', 'Kak Reza', 'kuis pilihan ganda'),
              m(3, 'Menyusun Langkah Berikutnya', 'Rumah', 'Ibu', 'pilihan keputusan bercabang'),
            ]),
          },
          gameplay: { locations: ['Ruang BK', 'Bursa Kerja', 'Rumah'], mechanics: EKSPRESI + '\nPilihan bercabang memperlihatkan konsekuensi tiap rencana tanpa menghakimi.' },
          scoringAndAudio: {
            wrongAnswerPenalty: 'Pilihan cerita tidak mengurangi nyawa. Nyawa hanya berkurang jika jawaban kuis informasi salah',
            starCriteria: 'berdasarkan kelengkapan refleksi dan ketepatan jawaban kuis', lastMissionFailPenalty: 0, lastMissionLifeLoss: 0,
          },
        })),
    ]),

    group('Templat kosong', P.school.genres.map(blank))
  );

  P.clonePreset = function (id) {
    var found = P.presets.filter(function (p) { return p.id === id; })[0];
    return found ? clone(found.config) : null;
  };
})(window.Portal = window.Portal || {});
