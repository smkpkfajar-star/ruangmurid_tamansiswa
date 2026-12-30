KOMPONEN MOTOR 3D
Simulasi 3D sepeda motor. Media interaktif Dasar-Dasar Teknik Otomotif untuk SMK Teknik Sepeda Motor kelas X.


MEMAINKAN

- Klik dua kali index.html. Tidak perlu internet dan tidak perlu dipasang.
- Geser untuk memutar motor. Cubit layar atau putar roda mouse untuk memperbesar.
- Kenali: buka laci, pilih komponen, lalu baca fungsi, letak, dan perawatannya.
  Geser tombol Urai untuk melepas semua komponen sekaligus.
- Rakit: ambil 16 bagian dari baki, lalu tunjuk tempat pemasangannya di motor.
  Bagian yang belum waktunya dipasang ditolak, beserta alasannya.
- Uji: 10 soal acak tentang letak, fungsi, dan masalah pada motor. Nilai lulus 80.
- Papan ketik: Tab untuk pindah tombol, panah untuk memutar motor, + dan - untuk mengatur jarak.
- Progres tersimpan di browser yang dipakai.

Di perangkat yang tidak mendukung 3D, materi dan soal tetap terbuka dengan gambar. Mode Rakit disembunyikan.


MENGGANTI MATERI DAN SOAL

Semua teks ada di data.js. Buka dengan Notepad, ubah tulisan di dalam tanda kutip, simpan,
lalu muat ulang index.html. Buat salinan data.js sebelum mulai.

Jika ada koma atau tanda kutip yang terhapus, layar awal menampilkan bagian yang perlu diperbaiki.

1. Nilai lulus dan jumlah soal: baris "lulus" dan "soal" di bagian atas.

2. Materi: bagian "komponen". Baris "fungsi" juga dipakai sebagai soal, jadi jangan menyebut
   nama komponennya di situ. Soal letak dan soal fungsi dibuat otomatis dari bagian ini.

3. Urutan perakitan: bagian "rakit". "butuh" berisi bagian yang harus terpasang lebih dulu dan alasannya.

   { id: 'setang', nama: 'Setang', butuh: { garpu: 'Setang dibaut di bagian atas garpu.' } },

4. Soal masalah: bagian "kasus". Boleh ditambah. "jawab" adalah nomor pilihan yang benar, dihitung
   mulai dari 0. Urutan pilihan diacak otomatis, jadi jawaban yang benar boleh selalu ditulis pertama.

   { tanya: 'Pertanyaan?', pilihan: ['Jawaban benar', 'Salah', 'Salah', 'Salah'], jawab: 0, alasan: 'Penjelasan.', komponen: 'busi' },

Panjang yang pas:

  fungsi, letak, rawat  paling banyak 110 huruf
  satu soal             paling banyak 120 huruf
  satu pilihan          paling banyak 40 huruf

Bentuk motor dan daftar 33 komponennya dibuat lewat kode di model.js. Menambah komponen baru
perlu mengubah model.js dan rules.js juga.


MOTOR YANG DIPAKAI

"TSM 150" adalah motor rekaan: mesin tegak berkarburator, kopling tangan, rantai, rem cakram depan,
dan rem tromol belakang. Letak komponen dan urutan perakitan motor lain bisa berbeda.
Buku servis motor yang dikerjakan tetap menjadi acuan.


MEMBAGIKAN

Pilih semua isi folder ini (index.html harus langsung terlihat saat ZIP dibuka), lalu jadikan ZIP.
Bisa juga diunggah sebagai folder ke hosting biasa.


ISI FOLDER

  data.js    semua teks, urutan perakitan, dan soal
  rules.js   letak penanda, syarat perakitan, penyusun soal, pemeriksa data.js
  model.js   bentuk 3D setiap komponen
  scene.js   cahaya, kamera, dan cara motor ditampilkan
  app.js     layar Kenali, Rakit, dan Uji, suara, dan penyimpanan
  style.css  tampilan laci, baki, dan tombol
  assets     font dan gambar komponen (dibuat dari model 3D yang sama)
  lib        three.js, pustaka untuk menampilkan 3D


KREDIT DAN IZIN

- Model 3D, program, gambar, suara, materi, dan soal dibuat dengan bantuan AI (Claude).
  Guru TSM perlu memeriksa materi, urutan perakitan, dan kunci jawaban sebelum dipakai di kelas.
- three.js r188 memakai lisensi MIT (lib/LICENSE.txt).
- Font Barlow dan Barlow Condensed memakai SIL Open Font License (assets/fonts/LICENSE.txt).
