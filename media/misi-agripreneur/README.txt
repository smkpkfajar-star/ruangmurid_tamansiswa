MISI AGRIPRENEUR
RPG 2D Desa Minamakmur. Media interaktif Usaha Pertanian Terpadu untuk SMK kelas X.


MEMAINKAN

- Klik dua kali index.html. Tidak perlu internet dan tidak perlu dipasang.
- Komputer: WASD atau panah untuk berjalan, E untuk bicara, M untuk peta.
- HP: putar layar mendatar, geser joystick di kiri, sentuh tombol Bicara di kanan.
- Isi permainan: 1 prolog dan 9 misi dalam 3 level. Progres tersimpan di browser yang dipakai.


MENGGANTI MATERI DAN SOAL

Semua teks ada di data.js. Buka dengan Notepad, ubah tulisan di dalam tanda kutip, simpan,
lalu muat ulang index.html. Buat salinan data.js sebelum mulai.

Jika ada koma atau tanda kutip yang terhapus, layar awal menampilkan bagian yang perlu diperbaiki.
Setelah menambah atau menghapus misi, pilih Pengaturan > Info Materi dan Kredit > Mulai Ulang Game.

Setiap misi berisi judul, lokasi, instruksi, dialog, materi, aktivitas, dan hasil. Panjang yang pas:

  satu teks dialog     paling banyak 200 huruf
  satu halaman materi  sekitar 45 kata
  satu soal            sekitar 25 kata
  satu opsi jawaban    sekitar 10 kata


JENIS AKTIVITAS

Satu misi memakai satu aktivitas. Salin salah satu contoh, lalu ubah isinya. Urutan jawaban
diacak otomatis, jadi jawaban yang benar boleh selalu ditulis pertama.

1. Pilihan ganda (2 sampai 5 opsi). "benar" adalah nomor opsi, dihitung mulai dari 0.

   aktivitas: {
     jenis: 'pilihan',
     petunjuk: 'Pilih satu jawaban yang paling tepat.',
     soal: [
       { tanya: 'Pertanyaan?', opsi: ['Jawaban benar', 'Salah', 'Salah', 'Salah'], benar: 0, alasan: 'Penjelasan.' },
     ],
   },

2. Benar atau salah.

   aktivitas: {
     jenis: 'benarSalah',
     petunjuk: 'Tentukan apakah pernyataan ini benar atau salah.',
     pernyataan: [
       { teks: 'Pernyataan.', benar: true, alasan: 'Penjelasan.' },
     ],
   },

3. Mencocokkan (2 sampai 5 pasangan).

   aktivitas: {
     jenis: 'cocokkan',
     petunjuk: 'Pasangkan istilah dengan pengertiannya.',
     pasangan: [
       ['Istilah', 'Pengertiannya'],
       ['Istilah lain', 'Pengertian lain'],
     ],
   },

4. Mengurutkan (2 sampai 6 langkah). Tulis dengan urutan yang benar.

   aktivitas: {
     jenis: 'urutkan',
     petunjuk: 'Pilih langkah dari yang pertama sampai yang terakhir.',
     langkah: ['Langkah pertama', 'Langkah kedua', 'Langkah ketiga'],
   },

5. Mengelompokkan (2 sampai 4 wadah). Angka adalah nomor wadah, dihitung mulai dari 0.

   aktivitas: {
     jenis: 'kelompokkan',
     petunjuk: 'Masukkan setiap bahan ke produk olahannya.',
     wadah: ['Wadah A', 'Wadah B'],
     benda: [['Masuk ke A', 0], ['Masuk ke B', 1]],
   },

6. Menghitung laba (1 sampai 5 baris biaya dan pendapatan). Tulis angka tanpa titik.

   aktivitas: {
     jenis: 'hitung',
     petunjuk: 'Lengkapi catatan usaha bulan ini.',
     biaya: [['Benih nila', 200000], ['Pakan ikan', 500000]],
     pendapatan: [['Nila segar', 900000]],
   },


GAMBAR MATERI

Pada baris "gambar", pilih salah satu:

- Nama gambar bawaan: kolamOksigen, padatTebar, pakanTeratur, minaPadi, panenGanda, buatKompos,
  siklusTerpadu, nilaiTambah, sanitasi, empatP, kemasanLabel, tigaKendala, solusiTerukur,
  peranKoperasi, beliBersama, bukuCatatan, rumusLaba, empatBagian, presentasi.
- Foto sendiri: simpan di folder assets, lalu tulis misalnya 'assets/kolam.jpg'.
- Tanpa gambar: hapus barisnya.


MEMBAGIKAN

Pilih semua isi folder ini (index.html harus langsung terlihat saat ZIP dibuka), lalu jadikan ZIP.
Bisa juga diunggah sebagai folder ke hosting biasa.


ISI FOLDER

  data.js        semua teks, soal, nama tokoh, dan aturan skor
  rules.js       skor, bintang, nyawa, penalti, pemeriksa data.js
  activities.js  enam jenis aktivitas
  game.js        layar, kontrol, dialog, dan penyimpanan
  world.js       peta desa dan tabrakan
  art.js         gambar tokoh, bangunan, dan tanaman
  scenes.js      gambar materi dan layar judul
  audio.js       musik dan efek suara
  style.css      tampilan tombol dan panel


KREDIT DAN IZIN

- Cerita, tokoh, dan alur misi mengikuti storyboard karya Fath Fadhilah Wardiwira.
  Minta izin beliau sebelum menerbitkan game ini, atau ganti isinya dengan karya sendiri.
- Program, gambar, musik, dialog, dan soal dibuat dengan bantuan AI (Claude).
  Periksa materi dan kunci jawaban sebelum dipakai di kelas.
- Font Nunito dan Baloo 2 memakai SIL Open Font License (assets/fonts/LICENSE.txt).
