// Analisis berkas guru: identitas, CP, TP, ATP, KKTP, dan materi, lalu menjadi isian formulir.
// Susunan tabelnya meniru dokumen ATP, analisis CP-TP, RPP, dan silabus yang dipakai guru SMK.
const test = require('node:test');
const assert = require('node:assert/strict');
const { P } = require('./load.js');

const p = (text, extra) => ({ type: 'para', text, ...extra });
const h = (text) => ({ type: 'heading', text });
const t = (...rows) => ({ type: 'table', rows });
const doc = (name, ...blocks) => ({ name, blocks });
const texts = (a) => a.goals.map((g) => g.text);
const blank = (id) => P.clonePreset('preset-kosong-' + id);

const CP1 = 'Pada akhir fase E, murid mampu menggunakan alat ukur listrik.';
const TP11 = 'Menjelaskan fungsi multimeter dan bagian-bagiannya';
const TP12 = 'Mengukur tegangan, arus, dan hambatan memakai multimeter pada rangkaian sederhana';
const TP21 = 'Merakit rangkaian seri dan paralel sesuai gambar kerja';
const identity = [
  p('Nama Mata Pelajaran : Dasar Elektronika'), p('Fase/Kelas : E / X'), p('Nama Guru : Rina Wati, S.Pd'),
  p('Program Keahlian : Teknik Elektronika'), p('Konsentrasi Keahlian : 1.1.1. Teknik Audio Video'), p('2.1.1. Teknik Mekatronika'), p('Instansi : SMK Contoh'),
];
const atp = doc('ATP.docx', p('ALUR TUJUAN PEMBELAJARAN', { bold: true }), ...identity,
  t(['ELEMEN', 'CAPAIAN\nPEMBELAJARAN', 'TUJUAN\nPEMBELAJARAN', 'ALUR TUJUAN\nPEMBELAJARAN\n(ATP)'],
    ['1. Pengukuran', CP1, 'Murid mampu memakai alat ukur dengan benar.', '1.1 ' + TP11 + '.\n1.2 ' + TP12 + '.'],
    ['2. Perakitan', 'Murid merakit rangkaian dasar.', 'Murid mampu merakit rangkaian.', '2.1 ' + TP21 + '.']),
  t(['Mengetahui,\nKepala Sekolah\nBudi, M.Pd', 'Yogyakarta, 13 Juli 2026\nGuru pengampu\nRina Wati, S.Pd']));

test('ATP: kolom alur berisi TP operasional, lengkap dengan elemen dan CP-nya', () => {
  const a = P.analyzeFiles([atp]);
  assert.deepEqual(a.identity, { subject: 'Dasar Elektronika', phase: 'E', grade: 'SMK kelas X', author: 'Rina Wati, S.Pd', department: 'Teknik Audio Video, Teknik Mekatronika', element: '', title: '' });
  assert.deepEqual(texts(a), [TP11, TP12, TP21]);
  assert.deepEqual(a.goals.map((g) => [g.element, g.cp]), [['Pengukuran', CP1], ['Pengukuran', CP1], ['Perakitan', 'Murid merakit rangkaian dasar.']]);
  assert.deepEqual(a.sections, [], 'tanda tangan dan identitas bukan materi');
  assert.deepEqual(a.files, ['ATP.docx']);
});

const analisis = doc('Analisis.docx', t(
  ['NO', 'ELEMEN', 'CAPAIAN PEMBELAJARAN', 'TUJUAN PEMBELAJARAN', 'ALUR TUJUAN PEMBELAJARAN', 'KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN', 'JPL'],
  ['1', '1. Pengukuran', CP1, '1.1 ' + TP11, 'Tahap I\n1.1', '1.1.1 Murid menunjuk lima bagian multimeter.\n1.1.2 Murid menjelaskan arti simbol pada sakelar pilih.', '4 JP'],
  ['2', '1. Pengukuran', CP1, '1.2 ' + TP12, 'Tahap I\n1.2', '1.2.1 Murid membaca nilai tegangan dengan selisih paling banyak 5%.', '6 x 45 menit']));

test('analisis CP-TP: kolom alur yang hanya berisi kode dilewati, KKTP dan JP ikut', () => {
  const a = P.analyzeFiles([analisis]);
  assert.deepEqual(texts(a), [TP11, TP12]);
  assert.deepEqual(a.goals[0].indicators, ['Murid menunjuk lima bagian multimeter', 'Murid menjelaskan arti simbol pada sakelar pilih']);
  assert.deepEqual(a.goals.map((g) => g.hours), ['4', '6']);
});

const rpp = doc('RPP.docx', p('RENCANA PELAKSANAAN PEMBELAJARAN', { bold: true }),
  t(['Nama Penyusun', ':', 'Rina Wati, S.Pd'], ['Mata Pelajaran', ':', 'Dasar Elektronika'], ['Fase/Kelas/Semester', ':', 'E / X / Ganjil'], ['Elemen/Sub Elemen', ':', 'Pengukuran'], ['Rubrik Observasi Kelas', ':', 'Lampiran 1']),
  t(['DESAIN\nPEMBELAJARAN', 'Capaian Pembelajaran:\n' + CP1],
    ['DESAIN\nPEMBELAJARAN', 'Tujuan Pembelajaran dan KKTP:\n1.1 ' + TP11 + '.\n1.2 ' + TP12 + '.\n\nKKTP:\n1.1.1 Murid menunjuk lima bagian multimeter.\n1.1.2 Murid menjelaskan arti simbol pada sakelar pilih.\n1.2.1 Murid membaca nilai tegangan dengan tepat.\nKetuntasan: tujuan tercapai bila semua kriteria terpenuhi.'],
    ['DESAIN\nPEMBELAJARAN', 'Topik Pembelajaran:\n1. Bagian Multimeter\n2. Teknik Pengukuran'],
    ['DESAIN\nPEMBELAJARAN', 'Praktik Pedagogis:\nDemonstrasi dan praktik langsung.']),
  p('LANGKAH-LANGKAH PEMBELAJARAN', { bold: true }), p('Pertemuan Pertama (4 x 45 menit):', { bold: true }), p('Topik Pembelajaran: Bagian Multimeter'), p('Tujuan Pembelajaran: 1.1 ' + TP11),
  p('Guru membuka kelas dengan doa.', { list: true }), p('Lampiran 1. Rubrik', { bold: true }), t(['Aspek', 'Skor 4'], ['Ketelitian', 'Sangat teliti']),
  p('Lampiran 2. Asesmen Awal', { bold: true }), p('Tujuan: memetakan pengetahuan awal dan pengalaman murid'), p('1. Sebutkan dua bagian multimeter!', { list: true }));

test('RPP: TP, KKTP, dan topik di dalam sel dipasangkan; langkah mengajar bukan materi', () => {
  const a = P.analyzeFiles([rpp]);
  assert.equal(a.cp, CP1);
  assert.deepEqual(texts(a), [TP11, TP12]);
  assert.deepEqual(a.goals.map((g) => g.topics), [['Bagian Multimeter'], ['Teknik Pengukuran']]);
  assert.deepEqual(a.goals.map((g) => g.indicators.length), [2, 1]);
  assert.equal(a.goals[1].indicators[0], 'Murid membaca nilai tegangan dengan tepat', 'catatan ketuntasan tidak menempel');
  assert.equal(a.identity.element, 'Pengukuran');
  assert.deepEqual(a.sections, []);
});

test('beberapa berkas digabung: TP yang sama tidak ganda, isinya saling melengkapi', () => {
  const a = P.analyzeFiles([atp, analisis, rpp]);
  assert.deepEqual(texts(a), [TP11, TP12, TP21]);
  assert.deepEqual([a.goals[0].hours, a.goals[0].topics, a.goals[0].indicators.length, a.goals[0].element], ['4', ['Bagian Multimeter'], 2, 'Pengukuran']);
  assert.deepEqual(a.files, ['ATP.docx', 'Analisis.docx', 'RPP.docx']);
});

test('silabus: tiap pekan menjadi satu tujuan, baris pemisah dilewati', () => {
  const a = P.analyzeFiles([doc('silabus.xlsx', h('Semester 1'), t(
    ['Minggu Ke-', 'Materi Pokok / Fokus Kegiatan', 'IPK (Indikator Pencapaian Kompetensi)', 'Aktivitas Siswa'],
    ['FASE A — Dasar', 'FASE A — Dasar', 'FASE A — Dasar', 'FASE A — Dasar'],
    ['1', 'HTML Semantik\nTag: header, nav, main', 'Siswa mampu menulis halaman HTML yang valid', 'Membuat halaman profil'],
    ['2', 'CSS Dasar', 'Siswa mampu menata halaman dengan Flexbox', 'Menata halaman profil']))]);
  assert.deepEqual(texts(a), ['Siswa mampu menulis halaman HTML yang valid', 'Siswa mampu menata halaman dengan Flexbox']);
  assert.deepEqual(a.goals[0].topics, ['HTML Semantik', 'Tag: header, nav, main']);
});

test('TP yang ditulis "Murid mampu:" lalu daftar huruf menjadi kalimat utuh', () => {
  const a = P.analyzeFiles([doc('tp.txt', p('Tujuan Pembelajaran'), p('Murid mampu:'), p('a. menjelaskan hukum Ohm', { list: true }), p('b. menghitung hambatan pengganti.', { list: true }), p('Asesmen'), p('Tes tertulis'))]);
  assert.deepEqual(texts(a), ['Murid mampu menjelaskan hukum Ohm', 'Murid mampu menghitung hambatan pengganti']);
  const plain = P.analyzeFiles([doc('tp.txt', p('Tujuan Pembelajaran'), p('1. Murid mampu:'), p('menjelaskan hukum Ohm'), p('menghitung hambatan pengganti'))]);
  assert.deepEqual(texts(plain), texts(a), 'daftarnya boleh tanpa nomor');
  const grouped = P.analyzeFiles([doc('tp.txt', p('Tujuan Pembelajaran'), p('Murid mampu:'), p('Pengetahuan:'), p('a. menjelaskan hukum Ohm', { list: true }), p('Keterampilan:'), p('b. menghitung hambatan pengganti.', { list: true }))]);
  assert.deepEqual(texts(grouped), texts(a), 'daftarnya boleh berkelompok');
});

test('judul "Tujuan" saja dipakai jika dokumennya tidak menulis TP di tempat lain', () => {
  const a = P.analyzeFiles([doc('LKPD.docx', h('Tujuan'), p('Mengukur arus dengan multimeter', { list: true }), h('Alat dan Bahan'), p('Multimeter'))]);
  assert.deepEqual(texts(a), ['Mengukur arus dengan multimeter']);
  assert.deepEqual(a.sections.map((s) => s.title), ['Alat dan Bahan']);
});

test('dokumen CP berbentuk uraian: CP umum dan CP tiap elemen terbaca, latar belakangnya bukan materi', () => {
  const a = P.analyzeFiles([doc('CP.docx', p('Fase/Kelas : F / XI'), p('No: 01/XI/2026'), p('Elemen : Pengukuran'),
    h('A. Rasional'), p('Mata pelajaran ini penting.'), h('B. Karakteristik'), p('Berpusat pada murid.'),
    h('C. Capaian Pembelajaran'), h('Fase F (Kelas XI SMK)'), p('Pada akhir Fase F murid mampu mengukur besaran listrik.'),
    h('3.1. Alat Ukur'), p('Memakai multimeter.'), h('3.2. Rangkaian'), p('Merakit rangkaian.'), p('Mengetahui,'), p('Kepala Sekolah'))]);
  assert.equal(a.cp, 'Pada akhir Fase F murid mampu mengukur besaran listrik.');
  assert.deepEqual(a.goals.map((g) => [g.element, g.cp]), [['Alat Ukur', 'Memakai multimeter.'], ['Rangkaian', 'Merakit rangkaian.']]);
  assert.deepEqual(a.sections, []);
  assert.equal(a.identity.element, 'Pengukuran');
});

test('dokumen CP tanpa TP tetap bisa dipilih per elemen', () => {
  const a = P.analyzeFiles([doc('CP.pdf', t(['Elemen', 'Capaian Pembelajaran'], ['Bilangan', 'Murid memahami bilangan berpangkat.'], ['Geometri', 'Murid memakai trigonometri.']))]);
  assert.deepEqual(a.goals.map((g) => [g.text, g.element, g.cp]), [['', 'Bilangan', 'Murid memahami bilangan berpangkat.'], ['', 'Geometri', 'Murid memakai trigonometri.']]);
});

test('tabel yang berlanjut tanpa kepala tabel di halaman berikutnya tetap terbaca', () => {
  const a = P.analyzeFiles([doc('ATP.pdf', t(['Elemen', 'Tujuan Pembelajaran', 'JP'], ['Bilangan', TP11, '2']), t(['Geometri', TP21, '4']))]);
  assert.deepEqual(a.goals.map((g) => [g.text, g.element, g.hours]), [[TP11, 'Bilangan', '2'], [TP21, 'Geometri', '4']]);
});

const bahan = doc('Bahan Ajar Hukum Ohm.docx', h('BAB I HUKUM OHM'), p('Tujuan Pembelajaran', { bold: true }), p('Menghitung arus dengan hukum Ohm', { list: true }),
  h('Arus, Tegangan, dan Hambatan'), p('Arus adalah aliran muatan.'), p('Satuannya ampere.', { list: true }), t(['Besaran', 'Satuan'], ['Arus', 'Ampere']),
  h('Bunyi Hukum Ohm'), p('V = I x R'), h('Daftar Pustaka'), p('Buku Siswa'));

test('bahan ajar: judul bagian menjadi daftar materi, tabel dan butirnya ikut, daftar pustaka tidak', () => {
  const a = P.analyzeFiles([bahan]);
  assert.deepEqual(a.sections.map((s) => s.title), ['Arus, Tegangan, dan Hambatan', 'Bunyi Hukum Ohm']);
  assert.equal(a.sections[0].text, 'Arus adalah aliran muatan.\n- Satuannya ampere.\nBesaran | Satuan\nArus | Ampere');
  assert.deepEqual(texts(a), ['Menghitung arus dengan hukum Ohm']);
  assert.equal(a.identity.title, 'Hukum Ohm');
});

test('modul ajar: hanya bagian materi yang diambil dari dokumen rencana mengajar', () => {
  const a = P.analyzeFiles([doc('Modul.docx', ...identity, p('B. TUJUAN PEMBELAJARAN', { bold: true }), p(TP11), p('C. KEGIATAN PEMBELAJARAN', { bold: true }), p('Pendahuluan', { bold: true }), p('Guru menyapa murid.'),
    p('D. Asesmen', { bold: true }), p('Tes tertulis.'), p('Lampiran 2. Bahan Bacaan', { bold: true }), p('Mengenal Multimeter', { bold: true }), p('Multimeter mengukur tegangan, arus, dan hambatan.'), p('Glosarium', { bold: true }), p('Ohm: satuan hambatan.'))]);
  assert.deepEqual(a.sections.map((s) => [s.title, s.text]), [['Mengenal Multimeter', 'Multimeter mengukur tegangan, arus, dan hambatan.'], ['Glosarium', 'Ohm: satuan hambatan.']]);
});

// Susunan modul ajar yang paling banyak beredar: INFORMASI UMUM, KOMPONEN INTI, LAMPIRAN.
const b = (text) => p(text, { bold: true });
const li = (text) => p(text, { list: true });
const umum = [['Penyusun', 'M. Arif Hidayat, S.Pd.'], ['Instansi', 'SMK Contoh'], ['Mata Pelajaran', 'Bahasa Indonesia'], ['Fase / Kelas', 'E / X'], ['Elemen', 'Menyimak'], ['Capaian Pembelajaran', 'Murid mampu mengevaluasi gagasan dari teks yang disimak.'], ['Alokasi Waktu', '2 x 45 menit'], ['Kata Kunci', 'fakta, opini']];
const inti = (...tp) => [b('B. KOMPETENSI AWAL'), p('Murid sudah mengenal teks deskripsi.'), b('KOMPONEN INTI'), b('A. TUJUAN KEGIATAN PEMBELAJARAN'), ...tp, b('B. PEMAHAMAN BERMAKNA'), p('Laporan ditulis dari data.'),
  b('D. KEGIATAN PEMBELAJARAN'), b('PERTEMUAN KE-1'), b('Kegiatan Inti (70 Menit)'), li('Murid menyimak teks.'), b('LAMPIRAN 2'), b('BAHAN BACAAN GURU & PESERTA DIDIK'), b('Pengertian Teks'), p('Teks laporan memuat penjabaran umum.')];

test('modul ajar yang lazim beredar: identitas bertabel atau bertitik dua sama hasilnya', () => {
  const tp = [p('Setelah mengikuti pembelajaran, peserta didik mampu:'), li('Mengidentifikasi fakta dalam teks laporan.'), li('Membedakan kalimat definisi dan deskripsi.')];
  [[t(...umum.map(([k, v]) => [k, ':', v]))], umum.map(([k, v]) => p(k + ' : ' + v))].forEach((identitas) => {
    const a = P.analyzeFiles([doc('Modul.docx', b('INFORMASI UMUM'), b('A. IDENTITAS MODUL'), ...identitas, ...inti(...tp))]);
    assert.deepEqual(texts(a), ['Peserta didik mampu mengidentifikasi fakta dalam teks laporan', 'Peserta didik mampu membedakan kalimat definisi dan deskripsi']);
    assert.deepEqual([a.identity.author, a.identity.subject, a.identity.element, a.cp], ['M. Arif Hidayat, S.Pd.', 'Bahasa Indonesia', 'Menyimak', umum[5][1]]);
    assert.deepEqual(a.sections.map((s) => s.title), ['Pengertian Teks']);
  });
});

test('modul ajar: TP yang dikelompokkan per pertemuan terbaca semua, CP yang hanya menyebut fase diabaikan', () => {
  const a = P.analyzeFiles([doc('Modul.docx', b('A. IDENTITAS MODUL'), p('Capaian Pembelajaran : Fase E'), ...inti(b('Pertemuan 1'), li('Mengidentifikasi fakta dalam teks laporan.'), b('Pertemuan ke-2'), p('Setelah pertemuan ini, murid dapat:'), li('Menulis teks laporan hasil observasi.')))]);
  assert.deepEqual(texts(a), ['Mengidentifikasi fakta dalam teks laporan', 'Murid dapat menulis teks laporan hasil observasi']);
  assert.equal(a.cp, '');
});

test('teks tanpa judul menjadi satu bagian bernama berkasnya', () => {
  const a = P.analyzeFiles([doc('surat_dinas-kelas X.txt', p('Surat dinas adalah surat resmi.'), p('Tujuan pembelajaran ini penting bagi murid.'))]);
  assert.deepEqual(a.sections, [{ title: 'surat dinas kelas X', text: 'Surat dinas adalah surat resmi.\nTujuan pembelajaran ini penting bagi murid.' }]);
  assert.deepEqual(a.goals, []);
});

test('bagian yang judulnya hanya nomor memakai baris pertamanya sebagai judul', () => {
  const a = P.analyzeFiles([doc('Bahan.docx', h('BAB I'), p('Alat Ukur Listrik'), p('Multimeter dan tang ampere.'), h('Materi II:'), p('Keselamatan kerja'))]);
  assert.deepEqual(a.sections.map((s) => s.title), ['Alat Ukur Listrik', 'Keselamatan kerja']);
});

test('materi yang judulnya sama dengan materi pokok TP dicentang sendirian', () => {
  const a = P.analyzeFiles([rpp, doc('Bahan.docx', h('Bagian Multimeter'), p('Sakelar pilih dan probe.'), h('Teknik Pengukuran'), p('Tegangan diukur paralel.'))]);
  assert.deepEqual([0, 1].map((i) => P.suggestSections(a, [i])), [[0], [1]]);
  assert.deepEqual(P.suggestSections(a, [0, 1]), [0, 1]);
});

test('materi yang dicentang awal: semua bila muat, yang paling cocok dengan TP bila terlalu panjang', () => {
  const long = (s) => (s + '. ').repeat(Math.ceil(5000 / s.length));
  const a = P.analyzeFiles([atp, doc('Materi.docx', h('Sejarah Listrik'), p(long('Tokoh penemu listrik')), h('Bagian Multimeter'), p(long('Sakelar pilih pada multimeter')), h('Mengukur Tegangan'), p(long('Tegangan diukur paralel')), h('Penutup'), p('Terima kasih'))]);
  assert.deepEqual(P.suggestSections(a, [1]), [1, 2]);
  assert.deepEqual(P.suggestSections(P.analyzeFiles([bahan]), [0]), [0, 1]);
});

test('mengubah hasil analisis menjadi formulir yang wajibnya sudah terisi', () => {
  P.school.genres.forEach((type) => {
    const a = P.analyzeFiles([atp, analisis, bahan]);
    const c = P.configFromFiles(blank(type.id), a, [0], [0, 1]);
    const r = P.compilePrompt(c);
    assert.deepEqual(r.missingFields, [], type.id);
    assert.equal(JSON.stringify(P.sanitizeConfig(c)), JSON.stringify(c), type.id);
    const level = c.flow.levels[0];
    assert.equal(level.goal, TP11 + ' (4 JP)');
    assert.equal(level.missions.length, 3, 'dua KKTP ditambah satu uji akhir');
    assert.equal(level.missions[0].goal, 'Murid menunjuk lima bagian multimeter');
    assert.match(level.missions[0].title, /^\S+( soal)? 1 — Menunjuk lima bagian multimeter$/);
    level.missions.forEach((m) => {
      assert.ok(c.flow.activityTypes.includes(m.activityType) && c.gameplay.locations.includes(m.location), type.id);
      assert.ok(m.title.length <= 70, m.title);
    });
    assert.ok(c.identity.title.length <= 55, c.identity.title);
    assert.deepEqual([c.curriculum.phase, c.curriculum.element, c.curriculum.cp], ['E', 'Pengukuran', CP1]);
    assert.equal(c.curriculum.files, 'ATP.docx, Analisis.docx, Bahan Ajar Hukum Ohm.docx');
    assert.ok(c.curriculum.material.startsWith('## Arus, Tegangan, dan Hambatan\nArus adalah'));
    [TP11, 'Murid menunjuk lima bagian multimeter', 'V = I x R', CP1].forEach((s) => assert.ok(r.text.includes(s), s));
  });
});

test('jumlah misi: 3 sampai 5, dan tidak ada KKTP yang hilang', () => {
  const missions = (indicators, topics) => P.configFromFiles(blank('rpg-2d'), P.analyzeFiles([doc('a.docx', t(['Tujuan Pembelajaran', 'KKTP', 'Materi'], [TP12, indicators.join('\n'), topics.join('\n')]))]), [0], []).flow.levels[0].missions;
  const seven = Array.from({ length: 7 }, (_, i) => 'Kriteria nomor ' + (i + 1));
  assert.equal(missions(seven, []).length, 5);
  seven.forEach((k) => assert.ok(missions(seven, []).some((m) => m.goal.includes(k)), k));
  assert.deepEqual(missions([], ['Tegangan', 'Arus']).map((m) => m.title), ['Misi 1 — Tegangan', 'Misi 2 — Arus', 'Misi 3 — Uji Akhir dan Refleksi']);
  assert.deepEqual(missions([], []).map((m) => m.title), ['Misi 1 — Memahami', 'Misi 2 — Menerapkan', 'Misi 3 — Uji Akhir dan Refleksi'].map((s, i) => (i < 2 ? s + ' Tegangan, Arus, dan Hambatan' : s)));
});

test('judul misi dipotong di batas kalimat, tanpa kata sambung yang menggantung', () => {
  const kktp = ['Murid mampu membedakan garis, bentuk dasar, dan volume pada minimal tiga objek dengan tepat', 'Murid mampu membuat sketsa struktur sederhana yang menunjukkan bentuk dan proporsi objek'];
  const c = P.configFromFiles(blank('rpg-2d'), P.analyzeFiles([doc('a.docx', t(['Tujuan Pembelajaran', 'KKTP'], [TP12, kktp.join('\n')]))]), [0], []);
  assert.deepEqual(c.flow.levels[0].missions.map((m) => m.title), ['Misi 1 — Membedakan garis, bentuk dasar, dan volume', 'Misi 2 — Membuat sketsa struktur sederhana', 'Misi 3 — Uji Akhir dan Refleksi']);
});

test('beberapa TP menjadi beberapa level menurut alurnya', () => {
  const c = P.configFromFiles(blank('percobaan-virtual'), P.analyzeFiles([atp]), [0, 2], []);
  assert.deepEqual(c.flow.levels.map((l) => [l.levelTitle, l.goal]), [['Kegiatan 1', TP11], ['Kegiatan 2', TP21]]);
  assert.deepEqual([c.curriculum.element, c.curriculum.cp], ['Pengukuran; Perakitan', CP1 + '\nMurid merakit rangkaian dasar.']);
});

test('impor tidak membawa isi contoh, tetapi pengaturan milik guru tetap', () => {
  const a = P.analyzeFiles([atp]);
  const fromDemo = P.configFromFiles(P.clonePreset('preset-misi-agripreneur'), a, [0], []);
  assert.doesNotMatch(P.compilePrompt(fromDemo).text, /Minamakmur|Kolam Nila|agribisnis/i);
  const mine = blank('rpg-2d');
  mine.identity.visualStyle = 'Gaya komik hitam putih.';
  mine.gameplay.locations = ['Aula', 'Taman'];
  mine.identity.title = 'Judul lama';
  const c = P.configFromFiles(mine, a, [0], []);
  assert.equal(c.identity.visualStyle, 'Gaya komik hitam putih.');
  assert.deepEqual(c.gameplay.locations, ['Aula', 'Taman']);
  assert.notEqual(c.identity.title, 'Judul lama', 'judul mengikuti TP yang dipilih');
  assert.equal(mine.identity.title, 'Judul lama', 'isian asal tidak ikut berubah');
});

test('ganti tipe sesudah impor memindahkan misi ke tempat bawaan tipe baru', () => {
  const c = P.changeType(P.configFromFiles(blank('rpg-2d'), P.analyzeFiles([atp]), [0], []), 'percobaan-virtual');
  assert.deepEqual(c.gameplay.locations, ['Papan Petunjuk', 'Rak Alat', 'Meja Percobaan', 'Meja Data']);
  assert.equal(c.flow.prologLocation, 'Papan Petunjuk');
  assert.deepEqual(c.flow.levels[0].missions.map((m) => m.location), ['Rak Alat', 'Meja Percobaan', 'Meja Data']);
  assert.deepEqual(P.compilePrompt(c).missingFields, []);
});

test('ganti tipe berkali-kali sesudah impor selalu memakai tempat bawaan tipe terakhir, tanpa kembar', () => {
  let c = P.configFromFiles(blank('percobaan-virtual'), P.analyzeFiles([atp]), [0], []);
  P.school.genres.forEach(({ id }) => {
    c = P.changeType(c, id);
    assert.deepEqual(c.gameplay.locations, [P.mediaTypes[id].start].concat(P.mediaTypes[id].spots), id);
    assert.equal(new Set(c.gameplay.locations).size, 4, id);
  });
});

test('hanya materi: misi memakai judul bagian, TP dibiarkan kosong untuk diusulkan AI', () => {
  const c = P.configFromFiles(blank('materi-interaktif'), P.analyzeFiles([doc('Surat.pptx', h('Pengertian Surat'), p('Alat komunikasi tertulis.'), h('Jenis Surat'), p('Pribadi, dinas, niaga.'))]), [], [0, 1]);
  assert.deepEqual(c.flow.levels[0].missions.map((m) => m.title), ['Bagian 1 — Pengertian Surat', 'Bagian 2 — Jenis Surat', 'Bagian 3 — Uji Akhir dan Refleksi']);
  assert.equal(c.flow.levels[0].goal, '');
  assert.match(P.compilePrompt(c).text, /Tujuan pembelajaran belum saya tulis/);
});

test('judul mapel Bahasa Inggris: kata tugas tetap huruf kecil', () => {
  const a = P.analyzeFiles([doc('atp.docx', { type: 'table', rows: [['Tujuan Pembelajaran', 'Materi'], ['Menanyakan arah dalam bahasa Inggris', 'Asking for and giving directions to the station']] })]);
  assert.equal(P.configFromFiles(P.clonePreset('preset-kosong-rpg-2d'), a, [0], []).identity.title, 'Asking for and Giving Directions to the Station');
});

test('nama guru disalin utuh: inisial di depan dan titik gelar tidak hilang', () => {
  const author = (value) => P.analyzeFiles([doc('rpp.docx', p('Nama Guru : ' + value), p('Tujuan Pembelajaran', { bold: true }), p('Murid mampu mengukur tegangan.'))]).identity.author;
  assert.deepEqual([author('A. Rahman, S.Pd.'), author('Rina  Wati, M.Kom'), author('..........')], ['A. Rahman, S.Pd.', 'Rina Wati, M.Kom', '']);
});

test('mapel yang disingkat disalin utuh', () => {
  const subject = (value) => P.analyzeFiles([doc('atp.docx', p('Mata Pelajaran : ' + value), p('Tujuan Pembelajaran', { bold: true }), p('Murid mampu menyimak percakapan.'))]).identity.subject;
  assert.deepEqual(['B. Inggris', 'P. Pancasila', 'Matematika.', '......'].map(subject), ['B. Inggris', 'P. Pancasila', 'Matematika', '']);
});

test('judul bagian materi berada di bawah bab Bahan Materi di storyboard', () => {
  const a = P.analyzeFiles([doc('Surat.pptx', h('Pengertian Surat'), p('Alat komunikasi tertulis.'))]);
  const md = P.compileStoryboardTemplate(P.configFromFiles(blank('materi-interaktif'), a, [], [0]));
  assert.match(md, /\n## 6\. Bahan Materi\nSumber: Surat\.pptx\n\n### Pengertian Surat\nAlat komunikasi tertulis\.\n$/);
});
