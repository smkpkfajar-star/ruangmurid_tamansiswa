// SEMUA TEKS DAN SOAL ADA DI BERKAS INI.
// Guru cukup mengubah tulisan di dalam tanda kutip. Jangan menghapus koma, kurung, atau tanda kutip.
// Cara mengganti materi dijelaskan di README.txt.
window.Misi = window.Misi || {};

Misi.DATA = {
  judul: 'Misi Agripreneur',
  subjudul: 'RPG 2D Desa Minamakmur',
  mapel: 'Usaha Pertanian Terpadu · SMK Kelas X',
  namaDesa: 'Desa Minamakmur',
  panelAktivitas: 'Aktivitas Agripreneur',

  // Skor di bawah "lulus" mengurangi 1 nyawa. "bintang" adalah skor minimal untuk 1, 2, dan 3 bintang.
  aturan: { nyawa: 3, lulus: 50, bintang: [50, 70, 90], penalti: 50 },

  // Nama lokasi, papan nama, dan tokoh. Kunci di kiri (balai, kolam, ...) jangan diubah.
  lokasi: {
    balai: {
      nama: 'Balai Desa', tokoh: 'Pak Wayan', peran: 'Pendamping usaha desa',
      belum: 'Selesaikan dulu misimu, ya. Ikuti tanda bintang di peta.',
      sudah: 'Desa ini mulai berubah berkat kerja kerasmu. Teruskan!',
    },
    kolam: {
      nama: 'Kolam Nila', tokoh: 'Bu Ningsih', peran: 'Penjaga kolam',
      belum: 'Air kolam kami keruh. Temui Pak Wayan dulu di Balai Desa, lalu kembali ke sini.',
      sudah: 'Lihat, nilanya lincah lagi! Terima kasih, ya.',
    },
    sawah: {
      nama: 'Sawah Pak Darmo', tokoh: 'Pak Darmo', peran: 'Petani padi',
      belum: 'Gulma di sawah saya banyak sekali. Selesaikan dulu misimu yang sekarang, ya.',
      sudah: 'Padi tumbuh subur, ikan pun ikut besar. Panen dua kali untung!',
    },
    kandang: {
      nama: 'Kandang Ternak', tokoh: 'Bang Togar', peran: 'Peternak sapi',
      belum: 'Kotoran ternak masih menumpuk. Selesaikan dulu misimu yang sekarang, lalu bantu saya.',
      sudah: 'Kandang bersih, kompos pun laku. Mantap!',
    },
    produksi: {
      nama: 'Rumah Produksi', tokoh: 'Bu Sari', peran: 'Pengolah hasil panen',
      belum: 'Rumah produksi belum buka. Bantu dulu teman-teman di bagian produksi, ya.',
      sudah: 'Abon nilanya wangi sekali. Rapi dan bersih semuanya!',
    },
    pasar: {
      nama: 'Pasar Desa', tokoh: 'Bu Maryam', peran: 'Pedagang pasar',
      belum: 'Lapak masih sepi. Selesaikan dulu misimu yang sekarang, ya.',
      sudah: 'Pembeli ramai karena kemasannya bagus dan harganya wajar.',
    },
    klinik: {
      nama: 'Klinik Bisnis', tokoh: 'Kak Ratna', peran: 'Konsultan usaha',
      belum: 'Antrean belum dibuka. Selesaikan dulu misimu yang sekarang, ya.',
      sudah: 'Empat usaha warga sudah sehat kembali. Kerja bagus!',
    },
    koperasi: {
      nama: 'Koperasi', tokoh: 'Pak Yosef', peran: 'Pengurus koperasi',
      belum: 'Rapat anggota belum dimulai. Selesaikan dulu misimu yang sekarang, ya.',
      sudah: 'Makin banyak anggota yang bergabung. Bersama kita kuat!',
    },
    keuangan: {
      nama: 'Pojok Keuangan', tokoh: 'Kak Mei', peran: 'Pencatat keuangan',
      belum: 'Buku catatan sedang saya siapkan. Selesaikan dulu misimu yang sekarang, ya.',
      sudah: 'Catatan rapi membuat usaha mudah dinilai.',
    },
    panggung: {
      nama: 'Panggung', tokoh: 'Bang Rizal', peran: 'Pembawa acara',
      belum: 'Panggung masih ditata. Selesaikan dulu misimu yang sekarang, ya.',
      sudah: 'Penampilan yang luar biasa! Tepuk tangan untukmu.',
    },
  },

  prolog: {
    judul: 'Kenali Agripreneur',
    lokasi: 'balai',
    instruksi: 'Temui Pak Wayan di Balai Desa.',
    dialog: [
      'Selamat datang di Desa Minamakmur! Saya Pak Wayan, pendamping usaha di desa ini.',
      'Desa kami punya kolam, sawah, dan ternak. Sayangnya, semuanya masih berjalan sendiri-sendiri.',
      'Karena itu kami butuh agripreneur, yaitu wirausaha yang mengelola usaha di bidang pertanian.',
      'Seorang agripreneur jeli melihat peluang usaha. Peluang itu tampak dari sumber daya yang ada di desa.',
      'Ia juga membangun usaha terpadu. Tanaman, ternak, dan ikan saling terhubung, sehingga limbah satu bagian menjadi bahan bagi bagian lain.',
      'Hasil panen jangan berhenti di bahan mentah. Setelah diolah, nilai jualnya naik. Itulah nilai tambah.',
      'Usaha yang berkembang memadukan produksi, pengolahan, pemasaran, dan pengelolaan keuangan.',
      'Semuanya akan kamu pelajari dalam sembilan misi. Sebelum berangkat, cocokkan dulu empat istilah tadi. Siap?',
    ],
    aktivitas: {
      jenis: 'cocokkan',
      petunjuk: 'Pasangkan istilah dengan pengertiannya. Hasil prolog tidak mengurangi nyawa.',
      pasangan: [
        ['Agripreneur', 'Wirausaha yang mengelola usaha di bidang pertanian'],
        ['Peluang usaha', 'Kesempatan yang terlihat dari sumber daya di desa'],
        ['Usaha terpadu', 'Tanaman, ternak, dan ikan yang saling terhubung'],
        ['Nilai tambah', 'Kenaikan nilai jual setelah hasil panen diolah'],
      ],
    },
    hasil: 'Bekalmu sudah cukup. Desa Minamakmur menunggu agripreneur baru!',
  },

  level: [
    {
      judul: 'Produksi Terpadu',
      misi: [
        {
          judul: 'Kolam yang Sehat',
          lokasi: 'kolam',
          instruksi: 'Temui Bu Ningsih di Kolam Nila.',
          dialog: [
            'Halo! Saya Ningsih, penjaga kolam. Belakangan ini airnya keruh dan ikan nila kami lemas.',
            'Bantu saya merawat kolam ini, ya. Pelajari dulu tiga kuncinya.',
          ],
          materi: [
            { judul: 'Air bersih dan cukup oksigen', gambar: 'kolamOksigen', teks: 'Ikan bernapas dengan oksigen yang larut di dalam air. Air bersih yang mengalir atau dibantu kincir menyimpan lebih banyak oksigen. Ikan yang megap-megap di permukaan adalah tanda oksigen kurang.' },
            { judul: 'Padat tebar yang sesuai', gambar: 'padatTebar', teks: 'Padat tebar adalah jumlah ikan yang dilepas dalam kolam. Jika terlalu padat, ikan berebut oksigen dan pakan, lalu tumbuh lambat. Tebarlah benih sesuai kemampuan kolam.' },
            { judul: 'Pakan yang teratur', gambar: 'pakanTeratur', teks: 'Beri pakan pada jam yang tetap dengan jumlah yang cukup. Sisa pakan yang berlebihan mengendap di dasar dan mengotori air.' },
          ],
          aktivitas: {
            jenis: 'pilihan',
            petunjuk: 'Pilih satu jawaban yang paling tepat.',
            soal: [
              {
                tanya: 'Pagi hari, banyak ikan nila megap-megap di permukaan air. Tindakan pertama yang tepat adalah …',
                opsi: ['Menambah oksigen, misalnya menyalakan kincir', 'Menambah pakan supaya ikan cepat kuat kembali', 'Menebar benih baru sebagai pengganti ikan lemas', 'Menunggu sampai sore sambil mengamati kolam'],
                benar: 0,
                alasan: 'Megap-megap di permukaan adalah tanda oksigen kurang. Tambahan pakan atau benih justru memperberat kolam.',
              },
              {
                tanya: 'Kolam sudah terisi sesuai kemampuannya. Seorang tetangga menyarankan benih ditambah dua kali lipat. Apa akibat yang paling mungkin?',
                opsi: ['Ikan berebut oksigen dan pakan, lalu tumbuh lambat', 'Panen pasti dua kali lipat karena ikan lebih banyak', 'Air kolam lebih bersih karena sisa pakan cepat habis', 'Ikan tidak perlu diberi pakan lagi sampai panen'],
                benar: 0,
                alasan: 'Kolam yang terlalu padat kekurangan oksigen dan pakan, sehingga pertumbuhan ikan terhambat.',
              },
              {
                tanya: 'Cara memberi pakan mana yang paling baik?',
                opsi: ['Pada jam yang tetap dengan jumlah yang cukup', 'Sekaligus dalam jumlah besar seminggu sekali', 'Hanya saat ikan tampak lemas di permukaan', 'Sebanyak mungkin setiap kali melewati kolam'],
                benar: 0,
                alasan: 'Pakan yang teratur membuat ikan tumbuh baik. Pakan berlebihan tersisa dan mengotori air.',
              },
            ],
          },
          hasil: 'Kincir berputar dan air kolam kembali jernih. Ikan nila lincah lagi!',
        },
        {
          judul: 'Padi dan Ikan Satu Petak',
          lokasi: 'sawah',
          instruksi: 'Temui Pak Darmo di sawahnya.',
          dialog: [
            'Selamat pagi! Saya Darmo. Sawah saya penuh gulma, sedangkan biaya pupuk makin berat.',
            'Katanya ikan bisa dipelihara di sela padi. Mari kita pelajari manfaatnya.',
          ],
          materi: [
            { judul: 'Ikan membantu padi', gambar: 'minaPadi', teks: 'Memelihara ikan dan padi dalam satu petak disebut mina padi. Ikan berenang di sela rumpun padi sambil memakan gulma dan hama kecil. Kotorannya menjadi pupuk bagi padi.' },
            { judul: 'Padi membantu ikan', gambar: 'panenGanda', teks: 'Rumpun padi menaungi ikan dari terik matahari. Saat panen, petani mendapat padi sekaligus ikan sebagai hasil tambahan.' },
          ],
          aktivitas: {
            jenis: 'cocokkan',
            petunjuk: 'Pasangkan setiap komponen dengan manfaatnya.',
            pasangan: [
              ['Ikan di sela padi', 'Memakan gulma dan hama kecil'],
              ['Kotoran ikan', 'Menjadi pupuk bagi padi'],
              ['Rumpun padi', 'Menaungi ikan dari terik matahari'],
              ['Panen ikan', 'Memberi petani hasil tambahan'],
            ],
          },
          hasil: 'Sawah Pak Darmo menghijau, dan ikan berenang di sela padi.',
        },
        {
          judul: 'Limbah Jadi Kompos',
          lokasi: 'kandang',
          instruksi: 'Temui Bang Togar di Kandang Ternak.',
          dialog: [
            'Horas! Saya Togar, peternak di desa ini. Kotoran ternak menumpuk dan baunya mengganggu tetangga.',
            'Padahal sawah Pak Darmo butuh pupuk. Ayo kita ubah limbah ini menjadi kompos!',
          ],
          materi: [
            { judul: 'Cara membuat kompos', gambar: 'buatKompos', teks: 'Kumpulkan kotoran ternak dan sisa jerami, lalu campur merata. Tutup tumpukan dan jaga tetap lembap. Setiap minggu tumpukan dibalik supaya udara masuk. Kompos yang matang diayak, lalu ditebar ke sawah.' },
            { judul: 'Siklus yang hemat', gambar: 'siklusTerpadu', teks: 'Kompos menyuburkan sawah, dan jerami dari sawah menjadi pakan ternak. Siklus tanaman, ternak, dan ikan mengurangi biaya sekaligus limbah.' },
          ],
          aktivitas: {
            jenis: 'urutkan',
            petunjuk: 'Pilih langkah pengolahan limbah dari yang pertama sampai yang terakhir.',
            langkah: [
              'Kumpulkan kotoran ternak dan sisa jerami',
              'Campur semua bahan sampai merata',
              'Tutup tumpukan dan jaga tetap lembap',
              'Balik tumpukan setiap minggu supaya udara masuk',
              'Ayak kompos yang matang, lalu tebar ke sawah',
            ],
          },
          hasil: 'Kandang bersih, dan kompos siap menyuburkan sawah.',
        },
      ],
    },
    {
      judul: 'Pengolahan dan Pemasaran',
      misi: [
        {
          judul: 'Olah Hasil Panen',
          lokasi: 'produksi',
          instruksi: 'Temui Bu Sari di Rumah Produksi.',
          dialog: [
            'Selamat datang di Rumah Produksi! Saya Sari. Panen kita melimpah, tetapi harga jual bahan mentah rendah.',
            'Kalau diolah dengan bersih, nilai jualnya naik. Cuci tangan dulu, lalu mari mulai!',
          ],
          materi: [
            { judul: 'Olahan menaikkan nilai jual', gambar: 'nilaiTambah', teks: 'Ikan nila dapat diolah menjadi abon. Gabah digiling, lalu dijual sebagai beras kemasan. Telur bebek diasinkan menjadi telur asin. Setiap pengolahan menambah nilai jual.' },
            { judul: 'Bersih sejak awal', gambar: 'sanitasi', teks: 'Kebersihan dan sanitasi wajib dijaga. Cuci tangan, pakai celemek dan penutup kepala, gunakan alat yang bersih, dan pisahkan bahan mentah dari makanan matang.' },
          ],
          aktivitas: {
            jenis: 'kelompokkan',
            petunjuk: 'Masukkan setiap bahan ke produk olahannya.',
            wadah: ['Abon nila', 'Beras kemasan', 'Telur asin'],
            benda: [
              ['Daging nila suwir', 0], ['Bumbu rempah tumis', 0],
              ['Gabah kering', 1], ['Karung beras berlabel', 1],
              ['Telur bebek', 2], ['Adonan garam dan abu gosok', 2],
            ],
          },
          hasil: 'Cerobong mengepul dan rak penuh produk. Rumah Produksi hidup kembali!',
        },
        {
          judul: 'Siap Masuk Pasar',
          lokasi: 'pasar',
          instruksi: 'Temui Bu Maryam di Pasar Desa.',
          dialog: [
            'Mari, mari! Saya Maryam, pedagang di pasar ini. Abon nila kalian enak, tetapi belum dikenal pembeli.',
            'Supaya laku, perhatikan produk, harga, tempat, dan promosinya.',
          ],
          materi: [
            { judul: 'Empat hal dalam pemasaran', gambar: 'empatP', teks: 'Pemasaran memperhatikan empat hal: produk yang sesuai kebutuhan pembeli, harga yang wajar, tempat yang mudah dijangkau, dan promosi yang jujur.' },
            { judul: 'Kemasan dan harga', gambar: 'kemasanLabel', teks: 'Kemasan rapat melindungi isi. Labelnya memuat antara lain nama produk, bahan, berat bersih, dan tanggal kedaluwarsa. Harga yang wajar menutup biaya, memberi laba, dan sebanding dengan harga pasar.' },
          ],
          aktivitas: {
            jenis: 'pilihan',
            petunjuk: 'Bantu Bu Maryam mengambil keputusan.',
            soal: [
              {
                tanya: 'Biaya membuat satu bungkus abon Rp18.000. Abon serupa di pasar dijual Rp25.000 sampai Rp28.000. Harga jual yang wajar adalah …',
                opsi: ['Rp26.000', 'Rp15.000', 'Rp18.000', 'Rp60.000'],
                benar: 0,
                alasan: 'Harga Rp26.000 menutup biaya, memberi laba Rp8.000, dan sebanding dengan harga pasar.',
              },
              {
                tanya: 'Kemasan abon mana yang paling membantu penjualan?',
                opsi: ['Plastik tebal tertutup rapat dengan label lengkap', 'Plastik tipis tanpa label supaya harganya murah', 'Kertas koran bekas yang digulung lalu diikat', 'Wadah terbuka supaya aromanya tercium pembeli'],
                benar: 0,
                alasan: 'Kemasan rapat menjaga mutu, dan label yang lengkap membuat pembeli percaya.',
              },
              {
                tanya: 'Pasar paling ramai pada hari Minggu. Promosi mana yang paling tepat?',
                opsi: ['Menyediakan contoh untuk dicicipi dan memajang harga', 'Menulis bahwa abon ini menyembuhkan semua penyakit', 'Menjelekkan dagangan penjual lain di depan pembeli', 'Menutup lapak hari itu supaya pembeli penasaran'],
                benar: 0,
                alasan: 'Promosi yang baik memperkenalkan produk dengan jujur. Klaim palsu merugikan pembeli.',
              },
            ],
          },
          hasil: 'Pasar Desa ramai! Abon nila kini punya pelanggan tetap.',
        },
        {
          judul: 'Dokter Usaha',
          lokasi: 'klinik',
          instruksi: 'Temui Kak Ratna di Klinik Bisnis.',
          dialog: [
            'Halo, saya Ratna, konsultan di Klinik Bisnis. Di sini yang diperiksa bukan orang, melainkan usahanya.',
            'Empat usaha warga sedang bermasalah. Bantu saya mencari solusinya.',
          ],
          materi: [
            { judul: 'Kenali sumber masalah', gambar: 'tigaKendala', teks: 'Masalah usaha biasanya berasal dari tiga kendala: produksi, pemasaran, dan keuangan. Kenali dulu sumbernya sebelum memilih solusi.' },
            { judul: 'Solusi sederhana dan terukur', gambar: 'solusiTerukur', teks: 'Solusi yang baik mudah dilakukan dan hasilnya bisa diukur. “Titip jual di tiga warung selama dua minggu” lebih jelas daripada “lebih rajin berjualan”.' },
          ],
          aktivitas: {
            jenis: 'cocokkan',
            petunjuk: 'Pasangkan setiap masalah dengan solusi yang paling tepat.',
            pasangan: [
              ['Produksi: ikan sering mati saat kemarau', 'Periksa air setiap pagi dan nyalakan kincir'],
              ['Pengemasan: bungkus abon sering bocor', 'Ganti plastik lebih tebal, lalu uji sepuluh bungkus'],
              ['Pemasaran: abon hanya dikenal tetangga', 'Titip jual di tiga warung selama dua minggu'],
              ['Keuangan: uang usaha tercampur uang belanja', 'Pisahkan kas usaha dan catat setiap transaksi'],
            ],
          },
          hasil: 'Empat usaha warga sehat kembali. Klinik Bisnis makin dipercaya.',
        },
      ],
    },
    {
      judul: 'Kelembagaan dan Keuangan',
      misi: [
        {
          judul: 'Kuat Bersama Koperasi',
          lokasi: 'koperasi',
          instruksi: 'Temui Pak Yosef di Koperasi.',
          dialog: [
            'Selamat datang! Saya Yosef, pengurus Koperasi Minamakmur.',
            'Petani kecil sering kesulitan kalau berjalan sendiri. Di koperasi, kami berjalan bersama.',
          ],
          materi: [
            { judul: 'Tiga peran koperasi', gambar: 'peranKoperasi', teks: 'Koperasi membantu petani lewat tiga cara: menghimpun modal bersama, membeli sarana bersama, dan memasarkan hasil bersama.' },
            { judul: 'Mengapa lebih kuat?', gambar: 'beliBersama', teks: 'Pupuk dan pakan yang dibeli bersama dalam jumlah besar biasanya lebih murah. Panen yang dikumpulkan bersama lebih mudah memenuhi pesanan besar. Manfaatnya kembali kepada anggota.' },
          ],
          aktivitas: {
            jenis: 'benarSalah',
            petunjuk: 'Tentukan apakah pernyataan ini benar atau salah.',
            pernyataan: [
              { teks: 'Modal koperasi dihimpun bersama dari para anggota.', benar: true, alasan: 'Dengan modal bersama, petani tidak menanggung beban sendirian.' },
              { teks: 'Supaya lebih murah, setiap anggota sebaiknya membeli pupuk sendiri-sendiri.', benar: false, alasan: 'Pembelian bersama dalam jumlah besar biasanya membuat harga lebih murah.' },
              { teks: 'Koperasi dapat memasarkan hasil panen anggotanya bersama-sama.', benar: true, alasan: 'Pemasaran bersama memudahkan petani memenuhi pesanan besar.' },
              { teks: 'Manfaat koperasi hanya untuk pengurusnya.', benar: false, alasan: 'Koperasi dibentuk untuk kepentingan seluruh anggotanya.' },
            ],
          },
          hasil: 'Anggota koperasi bertambah. Pupuk dan pakan kini dibeli bersama.',
        },
        {
          judul: 'Hitung Labanya',
          lokasi: 'keuangan',
          instruksi: 'Temui Kak Mei di Pojok Keuangan.',
          dialog: [
            'Hai, saya Mei. Semua uang masuk dan uang keluar usaha desa dicatat di sini.',
            'Bulan ini penjualan ramai. Namun, apakah usahanya benar-benar untung? Mari kita hitung.',
          ],
          materi: [
            { judul: 'Catat biaya dan pendapatan', gambar: 'bukuCatatan', teks: 'Biaya adalah uang yang dikeluarkan untuk menjalankan usaha, misalnya benih, pakan, dan kemasan. Pendapatan adalah uang yang diterima dari penjualan.' },
            { judul: 'Laba = pendapatan − biaya', gambar: 'rumusLaba', teks: 'Contoh: pendapatan Rp500.000 dan biaya Rp350.000, maka labanya Rp150.000. Jika biaya lebih besar daripada pendapatan, usaha itu rugi.' },
          ],
          aktivitas: {
            jenis: 'hitung',
            petunjuk: 'Lengkapi catatan usaha bulan ini.',
            biaya: [['Benih nila', 200000], ['Pakan ikan', 500000], ['Kemasan abon', 100000]],
            pendapatan: [['Nila segar', 700000], ['Abon nila', 600000]],
          },
          hasil: 'Catatan keuangan rapi. Warga tahu usahanya benar-benar untung.',
        },
        {
          judul: 'Panggung Agripreneur',
          lokasi: 'panggung',
          instruksi: 'Temui Bang Rizal di Panggung.',
          dialog: [
            'Selamat datang di panggung! Saya Rizal, pembawa acara hari ini. Warga sudah menunggu.',
            'Saatnya kamu menyampaikan rencana usaha terpadu. Susun dulu bagiannya supaya mudah dipahami.',
          ],
          materi: [
            { judul: 'Empat bagian rencana usaha', gambar: 'empatBagian', teks: 'Rencana usaha disampaikan berurutan: mulai dari gambaran usaha, lalu produksi dan pengolahan, kemudian pasar, dan ditutup dengan keuangan.' },
            { judul: 'Mengapa berurutan?', gambar: 'presentasi', teks: 'Pendengar perlu tahu dulu apa usahanya dan bagaimana produknya dibuat. Setelah itu barulah jelas siapa pembelinya dan berapa labanya.' },
          ],
          aktivitas: {
            jenis: 'urutkan',
            petunjuk: 'Susun bagian presentasi dari pembuka sampai penutup.',
            langkah: [
              'Gambaran usaha: padi, nila, dan ternak dikelola terpadu',
              'Produksi dan pengolahan: nila diolah menjadi abon',
              'Pasar: abon dijual di pasar desa dan warung',
              'Keuangan: biaya, pendapatan, dan laba setiap bulan',
            ],
          },
          hasil: 'Tepuk tangan meriah! Warga siap menjalankan rencanamu.',
        },
      ],
    },
  ],

  laporan: {
    judul: 'Laporan Akhir Petualangan',
    kalimat: 'Desa Minamakmur kini maju dan mandiri berkat perjuanganmu!',
    ajakan: 'Ajak teman sekelas bermain, lalu bandingkan skor kalian. Misi mana yang paling menantang?',
  },

  kredit: [
    ['Storyboard', 'Fath Fadhilah Wardiwira, contoh storyboard pelatihan media interaktif SMK'],
    ['Program, gambar, dan musik', 'Dibuat dengan bantuan AI (Claude)'],
    ['Font', 'Nunito dan Baloo 2, SIL Open Font License'],
    ['Sumber materi', 'Storyboard di atas; Ditjen PKH Kementan (kompos); PerBPOM 31/2018 (label pangan); UU 25/1992 (koperasi)'],
  ],
  catatan: 'Tokoh, nama tempat, angka, dan skema permainan ini fiktif serta hanya pendukung pembelajaran.',
};
