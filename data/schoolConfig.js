// Identitas sekolah. Aman diubah guru/admin.
window.Portal = window.Portal || {};

Portal.school = {
  schoolName: 'SMK Tamansiswa Jetis Yogyakarta',
  portalTitle: 'Studio Media Interaktif',
  portalTagline: 'Katalog karya pembelajaran interaktif & generator prompt siap bangun untuk guru dan siswa SMK.',
  defaultKkm: 80,
  grades: ['X', 'XI', 'XII'],
  departments: [
    { code: 'UMUM', name: 'Umum, Normada & PKWU', colorBg: '#D1FAE5', colorText: '#065F46' },
    { code: 'RPL', name: 'Rekayasa Perangkat Lunak', colorBg: '#DBEAFE', colorText: '#1E40AF' },
    { code: 'DKV', name: 'Desain Komunikasi Visual', colorBg: '#FCE7F3', colorText: '#9D174D' },
    { code: 'TITL', name: 'Teknik Instalasi Tenaga Listrik', colorBg: '#FEF3C7', colorText: '#92400E' },
    { code: 'TSM', name: 'Teknik Sepeda Motor', colorBg: '#FEE2E2', colorText: '#991B1B' },
    { code: 'TKR', name: 'Teknik Kendaraan Ringan', colorBg: '#E0E7FF', colorText: '#3730A3' },
  ],
  // Tipe media di Studio dan pilihan Genre di katalog. Kategorinya ada di data/mediaTypes.js.
  genres: [
    { id: 'materi-interaktif', category: 'konten-interaktif', label: 'Materi Interaktif', desc: 'Halaman materi bertahap dengan gambar yang bisa diketuk dan cek pemahaman di tiap bagian.' },
    { id: 'latihan-soal', category: 'konten-interaktif', label: 'Kuis & Latihan Soal', desc: 'Seri soal dari mudah ke sulit, dengan petunjuk dan pembahasan di setiap jawaban.' },
    { id: 'teka-teki', category: 'konten-interaktif', label: 'Teka-teki & Kartu Istilah', desc: 'Teka-teki silang, kartu bolak-balik, dan mencocokkan untuk menguasai konsep dan istilah.' },
    { id: 'visual-novel', category: 'konten-interaktif', label: 'Visual Novel & Studi Kasus', desc: 'Narasi dialog bercabang dengan dampak keputusan pada skor.' },
    { id: 'percobaan-virtual', category: 'lab-maya', label: 'Percobaan Virtual', desc: 'Murid mengubah variabel, menjalankan percobaan, membaca hasil ukur, lalu menarik kesimpulan.' },
    { id: 'simulasi-praktik', category: 'lab-maya', label: 'Simulasi Praktik / Lab', desc: 'Area praktik virtual dengan alat, bahan, dan langkah kerja yang bisa dicoba berulang.' },
    { id: 'rakit-bongkar', category: 'lab-maya', label: 'Rakit & Bongkar Pasang', desc: 'Murid mengenali komponen, lalu memasang dan melepasnya dengan urutan yang benar.' },
    { id: 'diagnosa', category: 'lab-maya', label: 'Diagnosa & Perbaikan', desc: 'Murid membaca gejala, memilih pemeriksaan, menemukan penyebab, lalu memperbaikinya.' },
    { id: 'rpg-2d', category: 'gim-edukasi', label: 'RPG 2D Top-Down', desc: 'Eksplorasi peta, dialog NPC, misi berurutan, dan aktivitas interaktif.' },
    { id: 'kuis-gamifikasi', category: 'gim-edukasi', label: 'Kuis Gamifikasi / Escape Room', desc: 'Ruang tantangan, pemecahan sandi, dan evaluasi formatif seru.' },
    { id: 'papan-kartu', category: 'gim-edukasi', label: 'Permainan Papan & Kartu', desc: 'Ular tangga atau kartu tantangan, dimainkan sendiri atau bergiliran antarkelompok di proyektor.' },
    { id: 'tantangan-cepat', category: 'gim-edukasi', label: 'Tantangan Cepat', desc: 'Memilah, menangkap, atau menyusun jawaban sebelum waktu habis.' },
  ],
  // Saran isian kolom Mata Pelajaran di Studio.
  subjects: [
    // Mapel umum dan muatan lokal, nama sesuai Permendikdasmen 13/2025
    'Pendidikan Agama Islam dan Budi Pekerti', 'Pendidikan Agama Kristen dan Budi Pekerti', 'Pendidikan Agama Katolik dan Budi Pekerti',
    'Pendidikan Agama Buddha dan Budi Pekerti', 'Pendidikan Agama Hindu dan Budi Pekerti', 'Pendidikan Agama Khonghucu dan Budi Pekerti',
    'Pendidikan Pancasila', 'Bahasa Indonesia', 'Pendidikan Jasmani, Olahraga, dan Kesehatan', 'Sejarah',
    'Seni Musik', 'Seni Rupa', 'Seni Teater', 'Seni Tari',
    'Matematika', 'Bahasa Inggris', 'Informatika', 'Projek Ilmu Pengetahuan Alam dan Sosial',
    'Kreativitas, Inovasi, dan Kewirausahaan', 'Koding dan Kecerdasan Artifisial', 'Bahasa Jawa', 'Ketamansiswaan', 'Bimbingan dan Konseling',
    // Kejuruan
    'Usaha Pertanian Terpadu', 'Pemrograman Web & Perangkat Lunak', 'Dasar-Dasar Desain Grafis & Tipografi',
    'Instalasi Penerangan Listrik', 'Pemeliharaan Mesin Sepeda Motor',
  ],
};
