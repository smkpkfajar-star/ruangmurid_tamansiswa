// Isi dengan AI: permintaan yang disalin guru, dan jawaban JSON yang ditempel kembali.
const test = require('node:test');
const assert = require('node:assert/strict');
const { P } = require('./load.js');

const agri = () => P.clonePreset('preset-misi-agripreneur');
const blank = (id) => P.clonePreset('preset-kosong-' + id);
const ALL = P.aiParts.map((p) => p.id);
const answer = {
  deskripsi: 'Paragraf satu.\nParagraf dua.',
  misi: [{ judul: 'Jenis surat', tempat: 'Loket Surat', tokoh: 'Bu Rina', aktivitas: 'memilah surat', indikator: 'Membedakan surat dinas dan pribadi' }, { judul: 'Tahap 2 — Buku agenda', tempat: 'Meja Arsip', aktivitas: 'mengisi tabel' }],
  flowchart: 'Layar Judul\n  Menu Awal\n    Mulai -> Loket Surat',
  implementasi: ['Memahami: murid membaca.', 'Merefleksi: murid menulis.'],
  scene: [{ nama: 'Layar Judul', treatment: 'Murid melihat judul', visual: 'Kantor', narasi: 'Halo', sfx: 'klik', musik: 'lembut', suasana: 'kantor', normal: '', hover: '', hit: 'Ketuk Mulai', swipe: '', show: '', drag: '' }, { nama: 'Penutup', visual: 'Rapor' }],
};

test('permintaan memuat data guru, bagian yang dipilih saja, dan contoh JSON yang sah', () => {
  const c = agri();
  Object.assign(c.design, { idea: 'Pakai cerita banjir', scope: 'Kolam dan sawah' });
  Object.assign(c.curriculum, { material: '## Kolam\nAir harus jernih', cp: 'CP contoh' });
  c.flow.levels[0].goal = 'Murid mampu merawat kolam';
  const text = P.aiRequest(c, ALL);
  ['Misi Agripreneur', 'Usaha Pertanian Terpadu', 'Kolam dan sawah', 'Pakai cerita banjir', 'Air harus jernih', 'CP contoh', 'Murid mampu merawat kolam', 'Misi 2 — Rantai Pasok & Koperasi', 'Sedikitnya tiga'].forEach((s) => assert.ok(text.includes(s), s));
  assert.doesNotMatch(text, /Fath Fadhilah/, 'nama guru tidak perlu diketahui AI');
  assert.match(text, /bukan LaTeX/, 'garis miring LaTeX merusak JSON dan tidak terbaca di dokumen Word');
  assert.doesNotMatch(text, /undefined|null|\{\w+\}/);
  const shape = JSON.parse(/```json\n([\s\S]*?)```/.exec(text)[1]);
  assert.deepEqual(Object.keys(shape), ['deskripsi', 'misi', 'flowchart', 'implementasi', 'scene']);
  const few = P.aiRequest(c, ['deskripsi']);
  assert.deepEqual(Object.keys(JSON.parse(/```json\n([\s\S]*?)```/.exec(few)[1])), ['deskripsi']);
  assert.doesNotMatch(few, /treatment/);
});

test('cakupan dan tujuan yang belum ada ikut diminta, yang sudah ada tidak ditimpa', () => {
  const c = blank('simulasi-praktik');
  c.identity.title = 'Penanganan Surat';
  const shape = JSON.parse(/```json\n([\s\S]*?)```/.exec(P.aiRequest(c, ALL))[1]);
  assert.deepEqual(Object.keys(shape).slice(0, 2), ['cakupan', 'tujuan']);
  const more = Object.assign({ cakupan: 'Surat masuk', tujuan: 'Murid mampu mencatat surat' }, answer);
  const out = P.applyAi(c, more).config;
  assert.deepEqual([out.design.scope, out.flow.levels[0].goal], ['Surat masuk', 'Murid mampu mencatat surat']);
  const own = agri();
  own.design.scope = 'Milik guru';
  own.flow.levels[0].goal = 'TP guru';
  const kept = P.applyAi(own, more).config;
  assert.deepEqual([kept.design.scope, kept.flow.levels[0].goal], ['Milik guru', 'TP guru']);
});

test('jawaban dibaca meski dibungkus kalimat, pagar kode, atau cacat kecil', () => {
  const json = JSON.stringify(answer);
  [json, 'Tentu! Ini hasilnya:\n```json\n' + JSON.stringify(answer, null, 2) + '\n```\nSemoga membantu {ya}.', '```\n' + json + '\n```', json.replace(/\}$/, ',}'), json.replace('"sfx"', '\n\n"sfx"')]
    .forEach((s, i) => assert.deepEqual(P.readAiAnswer(s), answer, 'bentuk ' + i));
  assert.equal(P.readAiAnswer('{"deskripsi": "baris satu\nbaris dua\tisi"}').deskripsi, 'baris satu\nbaris dua\tisi', 'baris baru mentah di dalam teks');
  assert.equal(P.readAiAnswer('{“deskripsi”: “Isi rapi”}').deskripsi, 'Isi rapi', 'tanda kutip miring dari hasil salin');
  assert.equal(P.readAiAnswer('{"deskripsi": "Tombol "Mulai" ditekan"}').deskripsi, 'Tombol "Mulai" ditekan', 'kutip di dalam teks lupa diberi garis miring');
  assert.equal(P.readAiAnswer('[{"nama": "Layar Judul"}]').scene[0].nama, 'Layar Judul', 'langsung daftar scene');
});

test('jawaban dari ChatGPT dan Gemini tetap terbaca dalam bentuk yang lazim keluar', () => {
  const pretty = JSON.stringify(answer, null, 2);
  const fence = (s) => '```json\n' + s + '\n```';
  const each = (wrap) => Object.keys(answer).map((k) => wrap(k, JSON.stringify({ [k]: answer[k] }, null, 2))).join('\n\n');
  const forms = {
    'spasi khusus dari halaman web': pretty.replace(/^ +/gm, (s) => '\u00a0'.repeat(s.length)),
    'karakter tak terlihat': '\ufeff' + pretty.replace(/\n {2}"/g, '\n\u200b  "'),
    'disorot dengan tetikus': 'json\nSalin kode\n' + pretty,
    'kurung kurawal di kalimat pembuka': 'Saya isi semua kunci {deskripsi, misi, scene} [lengkap].\n' + pretty,
    'komentar': pretty.replace('"misi": [', '// daftar misi\n  "misi": ['),
    'satu blok kode per bagian': each((k, s) => '**' + k + '**\n' + fence(s)),
    'satu bagian per blok tanpa pagar': each((k, s) => k + '\njson\n' + s),
    'satu blok kode per scene': fence(JSON.stringify(Object.assign({}, answer, { scene: undefined }))) + answer.scene.map((s) => '\nScene\n' + fence(JSON.stringify(s))).join(''),
    'dibungkus satu kunci lagi': fence(JSON.stringify({ rancangan: answer })),
    'nama kunci berhuruf besar': pretty.replace(/^( +)"([a-z])([a-z]+)":/gm, (all, gap, a, b) => gap + '"' + a.toUpperCase() + b + '":'),
    'koma antarbagian hilang': pretty.replace(/,\n {2}"flowchart"/, '\n  "flowchart"'),
    'seluruh halaman AI ikut tersalin': 'Anda berkata:\n' + P.aiRequest(agri(), ALL) + '\nChatGPT berkata:\n' + pretty + '\nTanyakan apa saja',
  };
  Object.keys(forms).forEach((name) => assert.deepEqual(P.readAiAnswer(forms[name]), answer, name));
});

test('kutip dan garis miring yang lupa ditulis benar tidak merusak jawaban', () => {
  const read = (s) => P.readAiAnswer(s).scene[0];
  assert.deepEqual(read('{"scene": [{"nama": "Prolog", "narasi": "Pak Wayan: "Halo! Siap?", lalu ia tersenyum.", "hit": "Ketuk "Mulai""}]}'), { nama: 'Prolog', narasi: 'Pak Wayan: "Halo! Siap?", lalu ia tersenyum.', hit: 'Ketuk "Mulai"' });
  assert.equal(read('{"scene": [{"visual": "kolam\\_nila \\- luas 5 m\\u00b2"}]}').visual, 'kolam_nila - luas 5 m²');
  assert.equal(P.readAiAnswer('{"deskripsi": "Rumus \\( V = I \\cdot R \\)"}').deskripsi, 'Rumus ( V = I cdot R )');
});

test('jawaban yang terpotong tetap dipakai sampai bagian yang utuh, dan diberi tanda', () => {
  const pretty = JSON.stringify(answer, null, 2);
  const cut = P.readAiAnswer('```json\n' + pretty.slice(0, pretty.indexOf('Rapor') + 2));
  assert.equal(cut.terpotong, true);
  assert.deepEqual([cut.deskripsi, cut.misi, cut.flowchart, cut.scene], [answer.deskripsi, answer.misi, answer.flowchart, [answer.scene[0], { nama: 'Penutup' }]]);
  assert.equal(P.readAiAnswer(pretty).terpotong, undefined);
});

test('jawaban yang tidak bisa dipakai ditolak dengan pesan yang jelas, tanpa istilah teknis yang membingungkan', () => {
  assert.throws(() => P.readAiAnswer('  '), /Tempel jawaban/);
  assert.throws(() => P.readAiAnswer(P.aiRequest(agri(), ALL)), /permintaan/);
  ['Maaf, saya tidak bisa membantu.', '{"deskripsi": "terpot', '{"halo": 1}', '{ya} [PERIKSA: tahun]'].forEach((s) => assert.throws(() => P.readAiAnswer(s), /tidak ditemukan.*Salin seluruh jawaban AI/, s));
  assert.throws(() => P.applyAi(agri(), { scene: [], deskripsi: ' ' }), /tidak ditemukan/);
});

test('jawaban mengisi rancangan dan misi, isian lain tetap', () => {
  const c = agri();
  const before = JSON.stringify(c);
  const { config, filled } = P.applyAi(c, answer);
  assert.equal(JSON.stringify(c), before, 'isian asal tidak diubah');
  assert.deepEqual(filled, ['deskripsi', '2 misi', 'flowchart', 'implementasi', '2 scene']);
  assert.equal(config.design.description, answer.deskripsi);
  assert.equal(config.design.outline, answer.flowchart);
  assert.equal(config.design.implementation, 'Memahami: murid membaca.\nMerefleksi: murid menulis.');
  assert.deepEqual(config.flow.levels[0].missions.map((m) => [m.missionNumber, m.title, m.location, m.npc, m.activityType, m.goal]), [
    [1, 'Misi 1 — Jenis surat', 'Loket Surat', 'Bu Rina', 'memilah surat', 'Membedakan surat dinas dan pribadi'],
    [2, 'Misi 2 — Buku agenda', 'Meja Arsip', 'Pak Wayan', 'mengisi tabel', ''],
  ]);
  ['Loket Surat', 'Meja Arsip', 'Kolam Nila'].forEach((s) => assert.ok(config.gameplay.locations.includes(s), s));
  ['memilah surat', 'mengisi tabel'].forEach((s) => assert.ok(config.flow.activityTypes.includes(s), s));
  assert.equal(config.design.scenes[0].hit, 'Ketuk Mulai');
  assert.equal(config.design.scenes[0].ambience, 'kantor');
  assert.equal(config.identity.title, c.identity.title);
  assert.deepEqual(P.sanitizeConfig(JSON.parse(JSON.stringify(config))), config, 'hasilnya langsung bisa disimpan');
  assert.deepEqual(P.compilePrompt(config).missingFields, []);
});

test('tempat bawaan tipe diganti tempat dari AI, dan misi dibagi menurut levelnya', () => {
  const c = P.fillBlanks(Object.assign(blank('simulasi-praktik'), {}));
  c.flow.levels.push({ levelNumber: 2, levelTitle: 'Level 2', goal: '', missions: [] });
  const out = P.applyAi(c, { misi: [{ judul: 'A', tempat: 'Loket' }, { level: 2, judul: 'B', tempat: 'Gudang' }, { level: 9, judul: 'C', tempat: 'Gudang' }] }).config;
  assert.deepEqual(out.gameplay.locations, ['Papan Prosedur', 'Loket', 'Gudang']);
  assert.deepEqual(out.flow.levels.map((l) => l.missions.map((m) => m.title)), [['Misi 1 — A'], ['Misi 1 — B', 'Misi 2 — C']]);
  assert.ok(out.flow.levels[0].missions[0].activityType);
});

test('isian contoh "..." yang ikut terkirim dianggap kosong', () => {
  const { config, filled } = P.applyAi(agri(), { deskripsi: '...', scene: [{ nama: 'Layar Judul', swipe: '…', drag: '-', hit: 'Ketuk Mulai' }] });
  assert.deepEqual(filled, ['1 scene']);
  assert.deepEqual([config.design.scenes[0].swipe, config.design.scenes[0].drag, config.design.scenes[0].hit], ['', '', 'Ketuk Mulai']);
});

test('gambar scene tetap ada setelah AI menulis ulang teksnya', () => {
  const c = agri();
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  P.setSceneImage(c, 1, png, 'Canva');
  const scenes = P.applyAi(c, answer).config.design.scenes;
  assert.deepEqual([scenes[0].image, scenes[1].image, scenes[1].imageSource, scenes[1].title], ['', png, 'Canva', 'Penutup']);
});

test('satu scene saja: hanya scene itu yang berubah', () => {
  const c = agri();
  const text = P.aiRequest(c, ['scene'], 2);
  assert.match(text, /Scene 3/);
  assert.deepEqual(Object.keys(JSON.parse(/```json\n([\s\S]*?)```/.exec(text)[1])), ['scene']);
  const before = P.designOf(c).scenes;
  const { config, filled } = P.applyAi(c, { scene: [{ visual: 'Kolam dari atas' }] }, 2);
  assert.deepEqual(filled, ['Scene 3']);
  assert.equal(config.design.scenes[2].visual, 'Kolam dari atas');
  assert.equal(config.design.scenes[2].title, before[2].title, 'bagian yang tidak dijawab AI tetap');
  assert.deepEqual(config.design.scenes.filter((s, i) => i !== 2), before.filter((s, i) => i !== 2));
});

test('prompt gambar scene menyebut isi scene, gaya, dan ukuran, tanpa nama pembuat', () => {
  const c = agri();
  c.design.imageStyle = 'Kartun ceria';
  const text = P.compileScenePrompt(c, 3);
  ['Misi 2 — Rantai Pasok & Koperasi', 'Latar Koperasi, ditemani Bu Sari', 'Kartun ceria', '16:9', 'game RPG 2D'].forEach((s) => assert.ok(text.includes(s), s));
  assert.doesNotMatch(text, /undefined|Fath/);
});
