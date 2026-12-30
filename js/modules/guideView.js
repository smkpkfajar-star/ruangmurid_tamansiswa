(function (P) {
  var el = P.dom.el;
  var STEPS = [
    ['Pilih Preset & Kustomisasi di Studio Prompt', 'Pilih tipe media, misalnya Laboratorium Maya atau Gim Edukasi, lalu klik Mulai Baru. Isi judul, mapel, cakupan materi, dan satu tujuan pembelajaran, kemudian klik Isi Semua. Pilihan dengan AI membuka ChatGPT, Gemini, atau Claude: tempel permintaannya di sana, salin seluruh jawabannya, lalu tempel di dialog yang sama. Punya CP, TP, ATP, atau bahan ajar? Impor berkasnya, centang satu tujuan, lalu klik Jadikan prompt. Templat Word-nya tersedia di sana. Setelah itu periksa langkah B sampai F: deskripsi, flowchart, implementasi, storyboard, dan prompt.'],
    ['Unduh Kerangka storyboard.md', 'Lengkapi materi pembelajaran, dialog NPC, soal aktivitas, dan kunci jawaban pada file kerangka yang sudah otomatis disiapkan. Tujuan dan materi dari berkas impor sudah ikut di dalamnya. Di langkah Unduh tersedia juga dokumen Word: rancangan bahan ajar, storyboard sesuai templat pelatihan, dan atribut media. Klik Simpan proyek supaya pekerjaan ini bisa dibuka lagi di komputer lain.'],
    ['Siapkan Folder assets/', 'Kumpulkan gambar karakter, potret NPC, peta, cover, dan audio latar di dalam folder lokal. Catat sumber setiap gambar dan musik, karena daftarnya diminta di dokumen Atribut media.'],
    ['Bangun Karya Bertahap dengan AI', 'Tempel hasil prompt dari Studio bersama storyboard.md dan daftar aset ke AI coding assistant. Lampirkan juga dokumen rancangannya. Ikuti 5 tahap pengerjaan agar hasilnya stabil dan teruji.'],
    ['Uji & Publikasikan ke Portal', 'Uji di HP dan laptop, kemas paket folder atau unggah ke hosting, buat gambar sampul dengan prompt di mode Thumbnail, lalu daftarkan entri karyanya di katalog sekolah.'],
  ];

  P.guideView = {
    init: function () {
      var list = P.dom.byId('guide-steps');
      list.append.apply(list, STEPS.map(function (s, i) {
        return el('li', { class: 'guide-step' },
          el('span', { class: 'guide-no', 'aria-hidden': 'true' }, String(i + 1)),
          el('div', {}, el('h2', {}, s[0]), el('p', { class: 'muted' }, s[1])));
      }));
    },
  };
})(window.Portal = window.Portal || {});
