// Rancangan bahan ajar (langkah A-E): teks otomatis, bagan alur, pemeriksaan, dan pengisi kolom kosong.
const test = require('node:test');
const assert = require('node:assert/strict');
const { P } = require('./load.js');

const agri = () => P.clonePreset('preset-misi-agripreneur');
const blank = (id) => P.clonePreset('preset-kosong-' + id);
const noLeak = (text) => assert.doesNotMatch(text, /\{\w*\}|\bundefined\b|\bnull\b|\bNaN\b|\[object/);
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const paths = (node) => [node.label].concat(node.children.flatMap(paths));

test('setiap preset dan tipe langsung punya rancangan lengkap tanpa mengisi apa pun', () => {
  P.presets.forEach((p) => {
    const c = P.clonePreset(p.id);
    const d = P.designOf(c);
    noLeak(JSON.stringify(d));
    assert.ok(words(d.description) >= 50, p.id + ': deskripsi ' + words(d.description) + ' kata');
    assert.ok(words(d.implementation) >= 80, p.id);
    assert.ok(P.flow.count(P.flow.parse(d.outline)) >= 8, p.id);
    assert.ok(d.scenes.length >= 4, p.id);
    d.scenes.forEach((s) => ['title', 'treatment', 'visual', 'narration', 'hit'].forEach((k) => assert.ok(s[k], p.id + ' ' + s.title + ': ' + k)));
    assert.deepEqual(c, P.clonePreset(p.id), 'isian asal tidak ikut berubah');
  });
});

test('deskripsi, alur, dan storyboard mengikuti judul, misi, dan tokoh di formulir', () => {
  const c = agri();
  const d = P.designOf(c);
  assert.match(d.description, /"Misi Agripreneur — RPG 2D Desa Minamakmur" adalah game RPG 2D/);
  assert.equal(d.scope, 'Pengenalan Ekosistem Desa, Rantai Pasok & Koperasi, dan Rencana Usaha Terpadu');
  assert.equal(d.audience, 'Murid SMK kelas X');
  assert.deepEqual(d.scenes.map((s) => s.title), ['Layar Judul', 'Prolog di Balai Desa', 'Misi 1 — Pengenalan Ekosistem Desa', 'Misi 2 — Rantai Pasok & Koperasi', 'Misi 3 — Rencana Usaha Terpadu', 'Laporan Akhir Petualangan']);
  assert.match(d.scenes[1].narration, /^Pak Wayan: /);
  assert.match(d.scenes[3].visual, /Koperasi.*Bu Sari/);
  assert.match(d.scenes[3].drag, /[Ss]eret/, 'mencocokkan memakai seret');
  assert.ok(d.outline.includes('Misi 2 — Rantai Pasok & Koperasi -> Mencocokkan'));
  c.flow.levels[0].missions[1].title = 'Misi 2 — Pasar Desa';
  assert.equal(P.designOf(c).scenes[3].title, 'Misi 2 — Pasar Desa', 'ikut berubah selama belum disunting guru');
});

test('kalimat otomatis rapi: huruf besar topik utuh, tempat dan tokoh misi disebut', () => {
  const s = P.designOf(agri()).scenes;
  assert.match(s[1].narration, /belajar tentang Pengenalan Ekosistem Desa\./);
  assert.equal(s[3].treatment, 'Murid berjalan ke Koperasi, berbicara dengan Bu Sari, membaca materi, lalu mengerjakan aktivitas.');
  assert.match(s[3].visual, /berisi materi singkat dan aktivitas mencocokkan\./);
  const c = blank('simulasi-praktik');
  c.design.scope = 'jenis surat, buku agenda';
  c.identity.grade = 'SMK kelas X Teknik Sepeda Motor';
  const d = P.designOf(P.fillBlanks(c));
  assert.match(d.scenes[1].narration, /belajar tentang jenis surat\./);
  assert.match(d.scenes[4].narration, /menjelaskan aturan uji akhir secara singkat/);
  assert.match(d.description, /bagi murid SMK kelas X Teknik Sepeda Motor\./);
});

test('interaksi awal mengenali bentuk kata kerja yang dipakai guru', () => {
  const scene = (activity) => { const c = agri(); c.flow.levels[0].missions[0].activityType = activity; return P.designOf(c).scenes[2]; };
  ['memilah sampah', 'menyusun kalimat', 'memasang busi', 'mengelompokkan data', 'Mengurutkan langkah', 'menjodohkan', 'merakit PC', 'puzzle gambar'].forEach((a) => assert.match(scene(a).drag, /^Seret kartu/, a));
  assert.match(scene('menangkap jawaban').drag, /menangkap/);
  assert.match(scene('memilih pemeriksaan').hit, /diperiksa/);
  assert.match(scene('mengatur variabel').drag, /slider/);
  assert.match(scene('kuis pilihan ganda').hit, /Ketuk satu jawaban/);
  assert.equal(scene('kuis pilihan ganda').drag, '');
});

test('lab maya dan konten interaktif tidak menyebut game atau pemain', () => {
  P.school.genres.filter((g) => g.category !== 'gim-edukasi').forEach((g) => {
    const d = P.designOf(blank(g.id));
    assert.doesNotMatch(JSON.stringify([d.description, d.outline, d.implementation, d.scenes]), /\bgame\b|pemain|nyawa/i, g.id);
  });
});

test('teks yang ditulis guru dipakai apa adanya, bagian lain tetap otomatis', () => {
  const c = agri();
  c.design.description = 'Deskripsi saya sendiri.';
  const d = P.designOf(c);
  assert.equal(d.description, 'Deskripsi saya sendiri.');
  assert.equal(d.auto.description, false);
  assert.equal(d.auto.outline, true);
  c.design.description = '   ';
  assert.equal(P.designOf(c).auto.description, true, 'kolom yang dikosongkan kembali otomatis');
});

test('rancangan tersimpan utuh di draft, data asing dibersihkan', () => {
  const c = agri();
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  Object.assign(c.design, { scope: 'Kolam', extras: [{ label: 'Satuan Pendidikan', value: 'SMK' }], schedule: [{ activity: 'Uji', weeks: [1, 3] }], scenes: [Object.assign({}, P.designOf(c).scenes[0], { image: png, imageSource: 'Buatan sendiri' })] });
  assert.deepEqual(P.sanitizeConfig(JSON.parse(JSON.stringify(c))), c);
  const bad = JSON.parse(JSON.stringify(c));
  bad.design.scenes[0].image = 'https://contoh.id/pelacak.png';
  bad.design.scenes[0].asing = 1;
  bad.design.scenes.push('bukan scene', { title: 5, image: 'data:image/svg+xml;base64,PHN2Zz4=' });
  bad.design.schedule.push({ activity: 'x', weeks: [2, '3', -1, 'a', 2, 99999] }, { activity: 'y' });
  const s = P.sanitizeConfig(bad).design;
  assert.deepEqual([s.scenes.length, s.scenes[0].image, s.scenes[0].asing, s.scenes[1].title, s.scenes[1].image], [2, '', undefined, '5', '']);
  assert.deepEqual(s.schedule.slice(1), [{ activity: 'x', weeks: [2, 3] }, { activity: 'y', weeks: [] }]);
  delete bad.design;
  assert.deepEqual(P.sanitizeConfig(bad).design, blank('rpg-2d').design, 'draft lama belum punya rancangan');
});

test('gambar scene tidak membekukan teks otomatis; teks yang disunting membekukannya', () => {
  const c = agri();
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  P.setSceneImage(c, 2, png, 'Buatan sendiri');
  assert.deepEqual(P.sanitizeConfig(JSON.parse(JSON.stringify(c))).design, c.design);
  let d = P.designOf(c);
  assert.equal(d.auto.scenes, true);
  assert.deepEqual([d.scenes.length, d.scenes[2].image, d.scenes[2].imageSource, d.scenes[1].image], [6, png, 'Buatan sendiri', '']);
  c.flow.levels[0].missions[0].title = 'Misi 1 — Pasar Desa';
  assert.equal(P.designOf(c).scenes[2].title, 'Misi 1 — Pasar Desa');
  c.design.scenes = P.designOf(c).scenes;
  c.design.scenes[2].visual = 'Visual guru';
  c.flow.levels[0].missions[0].title = 'Misi 1 — Berubah lagi';
  d = P.designOf(c);
  assert.deepEqual([d.auto.scenes, d.scenes[2].title, d.scenes[2].image], [false, 'Misi 1 — Pasar Desa', png]);
  P.setSceneImage(c, 2, '', '');
  assert.deepEqual([P.designOf(c).scenes[2].visual, P.designOf(c).scenes[2].image], ['Visual guru', '']);
  // Kembali ke teks otomatis: gambarnya tetap di tempatnya.
  P.setSceneImage(c, 0, png, 'Canva');
  P.resetScenes(c);
  d = P.designOf(c);
  assert.deepEqual([d.auto.scenes, d.scenes[0].image, d.scenes[2].title], [true, png, 'Misi 1 — Berubah lagi']);
});

test('tanda [PERIKSA] dari AI disorot di dokumen dan masuk daftar periksa', () => {
  const c = agri();
  assert.ok(!P.checkDesign(c).some((x) => /PERIKSA/.test(x.text)), 'tanpa tanda, barisnya tidak muncul');
  c.design.description = 'Suhu ideal [PERIKSA: 28 derajat] untuk nila.\nBaris lain [PERIKSA: sumber].';
  const item = P.checkDesign(c).find((x) => /PERIKSA/.test(x.text));
  assert.deepEqual([item.ok, item.step, /\b2\b/.test(item.text)], [false, 'deskripsi', true]);
  assert.ok(P.docHtml(P.designDoc(c, 'rancangan').find((s) => s.id === 'B').blocks).includes('<mark>[PERIKSA: 28 derajat]</mark>'));
  c.design.description = '';
  c.design.scenes = P.designOf(c).scenes;
  c.design.scenes[3].hit = '[PERIKSA: kunci jawaban]';
  assert.equal(P.checkDesign(c).find((x) => /PERIKSA/.test(x.text)).step, 'storyboard');
});

test('cakupan yang berubah bisa menyusun ulang misi, tujuan dan tempatnya tetap', () => {
  const c = P.fillBlanks((() => { const x = blank('simulasi-praktik'); x.design.scope = 'jenis surat, buku agenda'; return x; })());
  c.flow.levels[0].goal = 'Murid mampu mencatat surat';
  assert.equal(P.scopeDiffers(c), false);
  c.design.scope = 'jenis surat, buku agenda, dan kearsipan';
  assert.equal(P.scopeDiffers(c), true);
  const out = P.missionsFromScope(c);
  assert.deepEqual(out.flow.levels[0].missions.map((m) => m.title), ['Misi 1 — Jenis surat', 'Misi 2 — Buku agenda', 'Misi 3 — Kearsipan', 'Misi 4 — Uji Akhir dan Refleksi']);
  assert.equal(out.flow.levels[0].goal, 'Murid mampu mencatat surat');
  assert.equal(P.scopeDiffers(out), false);
  assert.equal(c.flow.levels[0].missions.length, 3, 'isian asal tidak diubah');
  c.design.scope = '';
  assert.equal(P.scopeDiffers(c), false, 'cakupan otomatis selalu cocok');
});

test('setiap contoh sudah lengkap, hanya gambar scene yang belum ada', () => {
  P.presets.filter((p) => !/^preset-kosong-/.test(p.id)).forEach((p) => {
    const left = P.checkDesign(P.clonePreset(p.id)).filter((x) => !x.ok).map((x) => x.text);
    assert.deepEqual(left, [`Gambar tiap scene (0 dari ${P.designOf(p.config).scenes.length})`], p.id);
    assert.match(p.config.flow.levels[0].goal, /^Murid mampu [^.]{30,130}\.$/, p.id);
  });
});

test('jumlah minggu selalu wajar', () => {
  const weeks = (v) => { const c = agri(); c.design.weeks = v; return P.designOf(c).weeks; };
  assert.deepEqual(['', '0', 'abc', '4', '4.6', '500', '-3'].map(weeks), [8, 8, 8, 4, 5, P.maxWeeks, 1]);
});

test('cakupan materi dipecah menjadi topik, juga yang ditulis di dalam kurung', () => {
  const topics = (scope) => { const c = blank('simulasi-praktik'); c.design.scope = scope; return P.topicsOf(c); };
  assert.deepEqual(topics('Penanganan surat (jenis dan fungsi surat, agenda, serta arsip)'), ['Jenis dan fungsi surat', 'Agenda', 'Arsip']);
  assert.deepEqual(topics('Jenis surat\n- Buku agenda\n2. Kearsipan'), ['Jenis surat', 'Buku agenda', 'Kearsipan']);
  assert.deepEqual(topics('Hukum Ohm dan daya listrik'), ['Hukum Ohm dan daya listrik']);
  assert.deepEqual(topics(''), []);
});

test('Isi Semua dengan Templat: formulir kosong menjadi prompt lengkap dari langkah A saja', () => {
  P.school.genres.forEach((g) => {
    const c = blank(g.id);
    Object.assign(c.identity, { title: 'Penanganan Surat Masuk', subject: 'Dasar-Dasar MPLB', grade: 'SMK kelas X' });
    c.hud.credits.author = 'Bu Rina';
    c.design.scope = 'jenis surat, buku agenda, dan kearsipan';
    assert.ok(P.compilePrompt(c).missingFields.length > 0, g.id);
    const out = P.fillBlanks(c);
    assert.deepEqual(P.compilePrompt(out).missingFields, [], g.id);
    assert.equal(out.identity.title, 'Penanganan Surat Masuk');
    const titles = out.flow.levels[0].missions.map((m) => m.title);
    assert.match(titles[0], /1 — Jenis surat$/, g.id);
    assert.equal(titles.length, 4, g.id);
    assert.ok(P.designOf(out).scenes.length >= 7, g.id);
    assert.deepEqual(P.fillBlanks(out), out, 'mengisi dua kali tidak mengubah apa pun');
  });
});

test('Isi Semua dengan Templat hanya mengisi yang kosong', () => {
  const c = agri();
  c.flow.prologMentor = '';
  c.flow.levels[0].missions[1].npc = '';
  c.identity.aspectRatio = '';
  const out = P.fillBlanks(c);
  assert.equal(out.flow.prologMentor, P.starterMentor);
  assert.equal(out.flow.levels[0].missions[1].npc, P.starterMentor);
  assert.equal(out.identity.aspectRatio, 'landscape 16:9');
  assert.equal(out.flow.levels[0].missions[0].npc, 'Pak Darmo');
  assert.equal(P.fillBlanks(Object.assign(agri(), {})).identity.title, agri().identity.title);
});

test('jadwal mengikuti jumlah minggu', () => {
  const c = agri();
  assert.equal(Math.max(...P.designOf(c).schedule.flatMap((r) => r.weeks)), 8);
  c.design.weeks = 4;
  const rows = P.designOf(c).schedule;
  assert.ok(rows.every((r) => r.weeks.length && r.weeks.every((w) => w >= 1 && w <= 4)));
  assert.equal(new Set(rows.flatMap((r) => r.weeks)).size, 4, 'tidak ada minggu menganggur');
});

test('bagan alur: baris menjorok menjadi cabang, tanda panah menjadi tautan', () => {
  const root = P.flow.parse('Beranda\n  Menu\n    Panduan -> Cara main\n\n\tMateri\n      Terlalu dalam\nPenutup');
  assert.deepEqual(paths(root), ['Beranda', 'Menu', 'Panduan', 'Materi', 'Terlalu dalam', 'Penutup']);
  assert.equal(root.children[0].children[0].link, 'Cara main');
  assert.deepEqual(root.children.map((n) => n.label), ['Menu', 'Materi', 'Penutup']);
  assert.equal(P.flow.parse('  \n '), null);
  assert.equal(P.flow.count(root), 6);
  const note = P.flow.describe(root);
  assert.match(note, /Beranda/);
  assert.match(note, /1\. Menu: Panduan \(menuju Cara main\)\./);
});

test('bagan alur: gambar SVG memuat semua kotak tanpa tumpang tindih dan aman dari tag', () => {
  const measure = (s) => s.length * 7;
  const pic = P.flow.svg('Awal <b>\n  A & B -> Tujuan\n  C\n    D dengan nama kotak yang sangat panjang sekali sampai harus dilipat', { measure });
  assert.ok(pic.width > 0 && pic.height > 0);
  assert.ok(pic.svg.includes('Awal &lt;b&gt;') && pic.svg.includes('A &amp; B'));
  assert.doesNotMatch(pic.svg, /<b>|NaN|undefined/);
  const boxes = [...pic.svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].slice(1).map((m) => m.slice(1).map(Number));
  assert.equal(boxes.length, 5, 'empat kotak dan satu tautan');
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert.ok(a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1], JSON.stringify([a, b]))));
  boxes.forEach((a) => assert.ok(a[0] >= 0 && a[1] >= 0 && a[0] + a[2] <= pic.width && a[1] + a[3] <= pic.height));
  assert.equal(P.flow.svg('', { measure }), null);
});

test('pemeriksaan: menunjuk yang kurang, termasuk syarat tiga interaksi Ruang Murid', () => {
  const c = agri();
  const open = () => P.checkDesign(c).filter((x) => !x.ok).map((x) => x.text).join('\n');
  assert.match(open(), /gambar/i, 'contoh belum punya gambar scene');
  assert.doesNotMatch(open(), /Judul|interaksi/);
  c.identity.title = '';
  c.design.scenes = P.designOf(c).scenes.slice(0, 2).map((s) => Object.assign(s, { hit: '', drag: '', swipe: '' }));
  assert.match(open(), /Judul/);
  assert.match(open(), /interaksi/i);
  P.checkDesign(c).forEach((x) => assert.ok(x.step && x.text));
});

test('prompt memuat rancangan yang sama dengan dokumennya', () => {
  const c = agri();
  c.design.description = 'Deskripsi saya sendiri.';
  c.design.scenes = P.designOf(c).scenes;
  c.design.scenes[2].visual = 'Kolam nila dari atas, air jernih.';
  const text = P.compilePrompt(c).text;
  assert.ok(text.includes('RANCANGAN BAHAN AJAR'));
  ['Deskripsi saya sendiri.', 'Scene 3: Misi 1 — Pengenalan Ekosistem Desa', 'Kolam nila dari atas, air jernih.', 'Misi 2 — Rantai Pasok & Koperasi -> Mencocokkan'].forEach((s) => assert.ok(text.includes(s), s));
  assert.doesNotMatch(text, /mockup/, 'tidak menjanjikan gambar yang tidak ada');
  c.design.scenes[0].image = 'data:image/png;base64,iVBORw0KGgo=';
  const withImage = P.compilePrompt(c).text;
  assert.match(withImage, /mockup/);
  assert.doesNotMatch(withImage, /base64/, 'gambar tidak ikut masuk ke teks prompt');
  assert.ok(P.compileStoryboardTemplate(c).includes('| Scene | Visual | Audio | Interaktif |'), 'storyboard.md memakai empat kolom templat pelatihan');
});

test('baris suara dan interaksi di prompt tersambung rapi, tanpa titik sebelum titik koma', () => {
  P.presets.forEach((p) => {
    const c = P.clonePreset(p.id);
    [P.compilePrompt(c).text, P.compileStoryboardTemplate(c)].forEach((out) => assert.doesNotMatch(out, /[.];/, p.id));
  });
});
