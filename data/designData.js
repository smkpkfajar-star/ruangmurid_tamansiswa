// Pilihan dan kalimat templat untuk rancangan bahan ajar (Studio langkah A-E). Aman diubah guru/admin.
// Kata di dalam {kurung kurawal} diisi otomatis; jangan diganti namanya.
(function (P) {
  P.designData = {
    models: ['Problem-Based Learning', 'Project-Based Learning', 'Discovery Learning', 'Inquiry Learning', 'Game-Based Learning', 'Flipped Classroom', 'Teaching Factory', 'Pembelajaran Kooperatif'],
    // Model awal dan tindak lanjut tiap kategori media.
    categories: {
      'konten-interaktif': { model: 'Discovery Learning', next: 'tugas pengayaan' },
      'lab-maya': { model: 'Project-Based Learning', next: 'praktik langsung dengan alat sebenarnya' },
      'gim-edukasi': { model: 'Game-Based Learning', next: 'tugas pengayaan' },
    },

    // Urutan kerja mengikuti alur pelatihan: storyboard, aset, bangun dengan AI, uji, kemas. Jumlah minggu lain disesuaikan otomatis.
    weeks: 8,
    schedule: [
      { activity: 'Menyusun storyboard dan memeriksa kebenaran materi', weeks: [1] },
      { activity: 'Menyiapkan gambar, ikon, dan suara beserta sumbernya', weeks: [2] },
      { activity: 'Membangun versi dasar bersama AI: layar judul, alur, dan {unit} pertama', weeks: [3] },
      { activity: 'Melengkapi semua {unit}, umpan balik, dan skor', weeks: [4, 5] },
      { activity: 'Menguji semua tombol dan alur di laptop dan ponsel', weeks: [6] },
      { activity: 'Uji coba pada kelompok kecil murid dan mencatat masukannya', weeks: [7] },
      { activity: 'Memperbaiki, mengemas .zip (paling besar 25 MB), dan mengunggah', weeks: [8] },
    ],

    imageStyles: ['Ilustrasi datar yang bersih', 'Semi-realistis 3D', 'Isometrik 3D lembut', 'Kartun ceria', 'Seni piksel', 'Sketsa tata letak hitam putih'],
    imageSources: ['Buatan AI (ChatGPT)', 'Buatan AI (Gemini)', 'Buatan sendiri', 'Canva', 'Wikimedia Commons'],

    // Ukuran kertas: twip untuk Word, css untuk cetak.
    papers: {
      A4: { label: 'A4', width: 11906, height: 16838, css: 'A4' },
      F4: { label: 'F4 / Folio', width: 12189, height: 18709, css: '215mm 330mm' },
      Letter: { label: 'Letter', width: 12240, height: 15840, css: 'letter' },
    },

    // Tujuan tombol menu di bagan alur; baris pertama yang cocok dengan nama tombol dipakai.
    menu: [
      { match: /lanjut/i, target: 'Posisi terakhir' },
      { match: /mulai|main/i, target: '{pembuka}' },
      { match: /panduan|petunjuk|cara|bantuan/i, target: 'Petunjuk pemakaian' },
      { match: /atur|suara|musik/i, target: 'Musik dan efek suara' },
      { match: /info|kredit|tentang/i, target: 'Info materi dan sumber' },
    ],

    // Bagian yang bisa ditulis AI. ask = permintaannya; sample = contoh bentuk JSON-nya.
    aiParts: [
      { id: 'deskripsi', label: 'Deskripsi umum', ask: 'dua atau tiga paragraf, 80 sampai 150 kata. Jelaskan media ini apa, untuk siapa, apa yang dikerjakan murid, dan umpan balik yang diterimanya.', sample: '...' },
      { id: 'misi', label: 'Daftar misi, tempat, dan aktivitas', ask: 'tiga sampai lima {unit} yang urut dari mudah ke sulit. Setiap {unit} punya judul pendek, tempat, {npc}, jenis aktivitas, dan satu indikator yang bisa diukur. {Unit} terakhir berupa uji akhir dan refleksi.', sample: [{ level: 1, judul: '...', tempat: '...', tokoh: '...', aktivitas: '...', indikator: '...' }] },
      { id: 'flowchart', label: 'Flowchart', ask: 'alur layar, satu baris satu layar. Baris yang menjorok dua spasi adalah cabang dari baris di atasnya, dan tanda -> menunjukkan layar tujuan. Mulai dari Layar Judul, lalu Menu Awal, semua {unit}, dan {laporan}.', sample: 'Layar Judul\n  Menu Awal\n    Mulai -> ...' },
      { id: 'implementasi', label: 'Rencana implementasi', ask: 'cara guru memakai media ini di kelas dengan model {model} dan target skor {target}. Satu paragraf untuk tiap tahap, diawali "Pemantik dan tujuan:", "Memahami:", "Mengaplikasi:", dan "Merefleksi:".', sample: 'Pemantik dan tujuan: ...\nMemahami: ...\nMengaplikasi: ...\nMerefleksi: ...' },
      { id: 'scene', label: 'Storyboard semua scene', ask: 'Layar Judul, {pembuka}, satu scene untuk tiap {unit}, lalu {laporan}. treatment = yang dilakukan murid. visual = yang terlihat dan letaknya di layar 16:9. narasi = kalimat tokoh atau teks di layar, ditulis lengkap. sfx, musik, suasana = suaranya. normal, hover, hit, swipe, show, drag = perubahan layar saat diam, ditunjuk, diketuk, digeser, muncul, dan diseret, termasuk umpan balik benar dan salah.', sample: [{ nama: '...', treatment: '...', visual: '...', narasi: '...', sfx: '...', musik: '...', suasana: '...', normal: '...', hover: '...', hit: '...', swipe: '...', show: '...', drag: '...' }] },
    ],
    // Ikut diminta hanya jika guru belum mengisinya.
    aiMissing: {
      cakupan: { id: 'cakupan', ask: 'tiga sampai lima topik materi yang sesuai judul dan mata pelajaran, dipisah koma.', sample: '...' },
      tujuan: { id: 'tujuan', ask: 'satu tujuan pembelajaran yang bisa diukur, diawali "Murid mampu".', sample: 'Murid mampu ...' },
    },
    aiRules: [
      'Bahasa Indonesia baku yang sederhana, kalimat pendek, dan sapaan "kamu" untuk murid.',
      'Isi harus benar menurut materi saya. Jangan mengarang angka, merek, peraturan, atau kutipan. Jika ragu, tulis [PERIKSA: ...] di tempat itu.',
      'Setiap jawaban murid mendapat umpan balik: benar atau salah, beserta alasannya.',
      'Rumus dan simbol ditulis sebagai teks biasa, misalnya V = I × R atau 5 m², bukan LaTeX.',
      'Semua interaksi bisa dipakai dengan sentuhan di ponsel. Jangan ada informasi yang hanya muncul saat kursor diarahkan.',
    ],

    description: {
      open: '{judul} adalah {produk}{mapel} bagi {sasaran}.',
      scope: 'Materinya mencakup {cakupan}.',
      goal: 'Tujuan belajarnya: {tujuan}',
      each: 'Pada setiap {unit}, {langkah}',
      lives: 'Jawaban yang keliru mengurangi nyawa dan langsung dijelaskan, sehingga murid tahu apa yang perlu diperbaiki.',
      retry: 'Jawaban atau langkah yang keliru langsung dijelaskan, lalu murid boleh mencoba lagi.',
      close: 'Di akhir, {laporan} menampilkan skor dan bintang setiap {unit}, disertai pertanyaan refleksi. Media berjalan di browser laptop maupun ponsel tanpa internet, dengan tampilan {rasio}.',
    },

    // Tahap Memahami, Mengaplikasi, dan Merefleksi: paparan Pembelajaran Mendalam (03_Materi), slide 7.
    implementation: [
      '{judul} dipakai dengan model {model}{mapel}. Kegiatannya mengikuti alur pengalaman belajar dalam Pembelajaran Mendalam.',
      'Pemantik dan tujuan: guru membuka pelajaran dengan satu masalah dari dunia kerja atau kehidupan sehari-hari tentang {topik}, lalu menyebutkan tujuan belajarnya.',
      'Memahami: murid membuka media di komputer sekolah, laptop, atau ponsel tanpa internet, lalu mempelajari materi singkat di setiap {unit}.',
      'Mengaplikasi: murid mengerjakan {jumlah} {unit} sendiri atau berpasangan. Jawaban yang keliru langsung dijelaskan, sehingga murid bisa memperbaikinya. Guru mendampingi dan meminta setiap murid mencapai skor paling sedikit {target}.',
      'Merefleksi: murid membaca {laporan}, lalu menjawab satu pertanyaan refleksi. Guru memakai hasilnya untuk menentukan tindak lanjut: mengulang {unit} yang belum tuntas, atau {lanjutan} bagi yang sudah mencapai target.',
    ],

    scenes: {
      title: {
        title: 'Layar Judul',
        treatment: 'Murid membaca judul dan tujuan belajar, lalu memilih {tombol}.',
        visual: 'Latar {tempat}. Judul "{nama}" tampil besar di sisi kiri{tokoh}. Tombol tersusun di bawah judul.',
        narration: 'Teks di layar: "{nama}"',
        sfx: 'Klik lembut saat tombol ditekan', music: 'Musik latar tenang, mulai setelah sentuhan pertama', ambience: '',
        normal: 'Tombol {mulai} berdenyut pelan', hover: 'Tombol yang ditunjuk sedikit lebih terang', hit: '{mulai} membuka Scene 2. Tombol lain membuka panelnya masing-masing.', swipe: '', show: '', drag: '',
      },
      opening: {
        title: '{bagian} di {tempat}',
        treatment: '{pengantar}',
        visual: 'Latar {tempat}. {mentor} berada di sisi kiri, kotak dialog di bawah dengan penanda halaman "1 / {halaman}".',
        narration: '{mentor}: "Halo! Hari ini kita belajar tentang {topik}."',
        sfx: 'Bunyi ketik pelan saat teks muncul', music: 'Musik latar berlanjut, lebih pelan selama dialog', ambience: '',
        normal: '', hover: '', hit: 'Ketuk kotak dialog untuk lanjut. Di halaman terakhir ada pilihan {pilihan}.', swipe: '', show: 'Teks muncul huruf demi huruf', drag: '',
      },
      mission: {
        title: '{misi}',
        treatment: '{langkah}{indikator}',
        visual: 'Latar {tempat}, ditemani {tokohMisi}. Panel "{panel}" berisi materi singkat dan aktivitas {aktivitas}. Di atas ada penanda {unit} {nomor} dari {jumlah}.',
        narration: '{tokohMisi} menjelaskan {topik} secara singkat, lalu memberi petunjuk: "{petunjuk}"',
        sfx: 'Bunyi berbeda untuk benar dan salah, lalu nada selesai', music: 'Musik latar lebih pelan selama mengerjakan', ambience: '',
        normal: 'Benda yang bisa dipakai diberi tanda jelas', hover: 'Benda yang ditunjuk sedikit membesar', hit: '', swipe: '', show: 'Materi tampil lebih dulu, lalu aktivitasnya', drag: '',
      },
      report: {
        title: '{laporan}',
        treatment: 'Murid melihat skor dan bintang setiap {unit}, membaca saran perbaikan, lalu menjawab satu pertanyaan refleksi.',
        visual: 'Tabel berisi nomor, {unit}, bintang, dan skor, dengan total skor di bawahnya. Kolom refleksi dan tombol Mulai Ulang ada di bagian bawah.',
        narration: 'Teks di layar: "Bagian mana yang paling menantang, dan apa yang akan kamu lakukan berbeda lain kali?"',
        sfx: 'Nada ceria saat hasil muncul', music: 'Musik latar penutup', ambience: '',
        normal: '', hover: 'Tombol yang ditunjuk sedikit lebih terang', hit: 'Ketuk nama {unit} untuk mengulangnya. Mulai Ulang kembali ke Scene 1.', swipe: '', show: 'Bintang muncul satu per satu', drag: '',
      },
    },

    // Interaksi awal tiap jenis aktivitas; baris pertama yang cocok dengan nama aktivitasnya dipakai.
    // Pola mencakup bentuk berimbuhan: tangkap dan menangkap, pilah dan memilah.
    interactions: [
      { match: /[tn]angkap/i, drag: 'Geser wadah untuk menangkap jawaban yang benar', hit: 'Ketuk tombol Jeda untuk berhenti sejenak' },
      { match: /uji|[pm]eriksa|gejala/i, hit: 'Ketuk bagian yang ingin diperiksa. Hasil pemeriksaannya langsung tampil di panel.' },
      { match: /jelajah|mengenali/i, hit: 'Ketuk titik atau komponen pada gambar untuk membuka nama dan penjelasannya' },
      { match: /mengukur/i, drag: 'Seret ujung alat ukur ke titik periksa. Angka ukurnya langsung tampil.', hit: 'Ketuk Catat untuk memasukkan hasil ke tabel' },
      { match: /variabel|parameter|slider|mengatur/i, drag: 'Geser slider. Angka, gambar, dan grafik berubah saat itu juga.', hit: 'Ketuk Jalankan untuk melihat hasilnya' },
      { match: /memilih alat/i, drag: 'Seret alat yang tepat ke area kerja. Alat yang keliru kembali ke rak beserta alasannya.', hit: 'Ketuk alat untuk membaca fungsinya' },
      { match: /cocok|jodoh|urut|elompok|[pm]ilah|[sy]usun|[pm]asang|rakit|label|puzzle/i, drag: 'Seret kartu atau benda ke tempatnya. Yang tepat langsung terkunci; yang keliru kembali beserta alasannya.', hit: 'Ketuk Periksa untuk melihat hasil dan penjelasannya' },
      { match: /balik/i, hit: 'Ketuk kartu untuk membaliknya', swipe: 'Geser ke samping untuk kartu berikutnya' },
      { match: /kartu/i, hit: 'Ketuk kartu untuk membukanya, lalu jawab tantangannya. Pembahasan tampil setelah menjawab.' },
      { match: /sandi|kode|isian|mengisi|silang|tabel|hitung/i, hit: 'Ketuk kolom, isi jawabannya, lalu ketuk Periksa. Hasil dan pembahasannya langsung tampil.' },
      { match: /keputusan|strategi/i, hit: 'Ketuk satu keputusan. Cerita berlanjut sesuai pilihannya, lalu dampaknya dijelaskan.' },
      { match: /./, hit: 'Ketuk satu jawaban, lalu ketuk Periksa. Benar atau salah tampil beserta alasannya.' },
    ],
  };
})(window.Portal = window.Portal || {});
