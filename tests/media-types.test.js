// Kategori dan tipe media: kata-kata prompt, syarat kategori, sistem nyawa, dan pergantian tipe.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { P, root } = require('./load.js');

const types = P.school.genres;
const blank = (id) => P.clonePreset('preset-kosong-' + id);
const category = (id) => P.mediaCategories.find((k) => k.id === types.find((t) => t.id === id).category);
const noLeak = (text) => assert.doesNotMatch(text, /\{\w*\}|\bundefined\b|\bnull\b|\bNaN\b|\[object/);
const text = (c) => P.compilePrompt(c).text;

test('tiap kategori punya tipe, dan tiap tipe punya kata prompt serta templat kosong', () => {
  assert.deepEqual(P.mediaCategories.map((k) => k.label), ['Konten Interaktif', 'Laboratorium Maya', 'Gim Edukasi']);
  P.mediaCategories.forEach((k) => assert.ok(types.filter((t) => t.category === k.id).length >= 3, k.id));
  types.forEach((t) => {
    assert.ok(category(t.id) && t.label && t.desc, t.id);
    assert.ok(P.mediaTypes[t.id], t.id);
    assert.equal(blank(t.id).meta.genre, t.id);
  });
});

test('prompt tiap tipe menyebut wujud medianya dan syarat kategorinya', () => {
  types.forEach((t) => {
    const out = text(blank(t.id));
    noLeak(out);
    assert.ok(out.startsWith('Bangun ' + P.mediaTypes[t.id].product + ' '), t.id);
    assert.ok(out.includes('SYARAT ' + category(t.id).label.toUpperCase()), t.id);
    category(t.id).rules.forEach((rule) => assert.ok(out.includes('- ' + rule), t.id + ': ' + rule));
    noLeak(P.compileStoryboardTemplate(blank(t.id)));
    noLeak(P.compileThumbnailPrompt(blank(t.id)));
  });
  const openings = types.map((t) => text(blank(t.id)).split(' berbasis ')[0]);
  assert.equal(new Set(openings).size, types.length, 'tiap tipe punya pembuka sendiri');
});

test('lab maya dan konten interaktif tidak disebut game dan tidak memakai nyawa', () => {
  types.filter((t) => t.category !== 'gim-edukasi').forEach((t) => {
    const c = blank(t.id);
    assert.equal(c.scoringAndAudio.useLives, false, t.id);
    [text(c), P.compileStoryboardTemplate(c)].forEach((out) => assert.doesNotMatch(out, /\bgame\b|nyawa|checkpoint|❤️/i, t.id));
    assert.match(text(c), /ATURAN SKOR DAN UMPAN BALIK/);
  });
  types.filter((t) => t.category === 'gim-edukasi').forEach((t) => {
    assert.equal(blank(t.id).scoringAndAudio.useLives, true, t.id);
    assert.match(text(blank(t.id)), /ATURAN SKOR, NYAWA, DAN CHECKPOINT/);
  });
});

test('istilah level dan misi mengikuti tipe, di prompt, formulir, dan storyboard', () => {
  const c = blank('percobaan-virtual');
  const label = P.formTabs.flatMap((t) => t.fields).filter((f) => f.path === 'flow.levels').map((f) => P.fieldLabel(f, c.meta.genre))[0];
  assert.equal(label, 'Kegiatan & Tahap');
  assert.ok(P.compilePrompt(c).missingFields.some((m) => m.label === 'Judul Tahap (Kegiatan 1, tahap ke-1)'));
  assert.match(text(c), /Aktivitas tahap \(/);
  assert.match(P.compileStoryboardTemplate(c), /### Kegiatan 1 — Tahap 1: \[Judul Tahap\]/);
  assert.match(P.compileStoryboardTemplate(P.clonePreset('preset-misi-agripreneur')), /### Level 1 — Misi 1 — Pengenalan Ekosistem Desa/);
});

test('mematikan sistem nyawa pada gim menghapus aturan dan kolom wajib nyawa', () => {
  const c = P.clonePreset('preset-misi-agripreneur');
  c.scoringAndAudio.useLives = false;
  c.scoringAndAudio.initialLives = '';
  c.scoringAndAudio.wrongAnswerPenalty = '';
  const r = P.compilePrompt(c);
  assert.deepEqual(r.missingFields, []);
  assert.doesNotMatch(r.text, /nyawa (awal|habis)|❤️|penalti/i);
});

test('mengganti tipe: isian guru tetap, bagian khas tipe berganti', () => {
  const c = P.clonePreset('preset-misi-agripreneur');
  c.identity.title = 'Kolam Sehat';
  c.hud.credits.author = 'Bu Rina';
  c.gameplay.interactionHint = 'Tekan spasi';
  const out = P.changeType(c, 'percobaan-virtual');
  const target = blank('percobaan-virtual');
  assert.equal(out.meta.genre, 'percobaan-virtual');
  assert.equal(out.identity.title, 'Kolam Sehat');
  assert.equal(out.hud.credits.author, 'Bu Rina');
  assert.equal(out.gameplay.interactionHint, 'Tekan spasi', 'yang diubah guru tidak ditimpa');
  ['perspective', 'mechanics', 'keyboardControls', 'touchControlsDesc'].forEach((k) => assert.equal(out.gameplay[k], target.gameplay[k], k));
  assert.equal(out.scoringAndAudio.useLives, false);
  assert.deepEqual(out.gameplay.locations, c.gameplay.locations);
  const missions = out.flow.levels.flatMap((l) => l.missions);
  assert.deepEqual(missions.map((m) => m.title), ['Tahap 1 — Pengenalan Ekosistem Desa', 'Tahap 2 — Rantai Pasok & Koperasi', 'Tahap 3 — Rencana Usaha Terpadu']);
  assert.equal(out.flow.levels[0].levelTitle, 'Kegiatan 1');
  missions.forEach((m) => assert.ok(target.flow.activityTypes.includes(m.activityType), m.activityType));
  assert.equal(c.meta.genre, 'rpg-2d', 'isian asal tidak ikut berubah');
  assert.doesNotMatch(text(out), /\bgame\b|top-down|joystick/i);
});

test('mengganti tipe lalu kembali tidak merusak isian', () => {
  types.forEach((t) => {
    const c = P.changeType(P.changeType(P.clonePreset('preset-bindo-cek-fakta'), t.id), 'rpg-2d');
    assert.equal(c.identity.title, 'Wartawan Sekolah — Misi Cek Fakta', t.id);
    assert.deepEqual(P.compilePrompt(c).missingFields, [], t.id);
    assert.equal(JSON.stringify(P.sanitizeConfig(c)), JSON.stringify(c), t.id);
    assert.deepEqual(c.flow.levels[0].missions.map((m) => m.title.split(' — ')[0]), ['Misi 1', 'Misi 2', 'Misi 3'], t.id);
  });
});

test('kurikulum: blok tujuan dan materi hanya muncul bila diisi', () => {
  const c = P.clonePreset('preset-matematika-menara');
  c.flow.levels[0].goal = '';
  assert.doesNotMatch(text(c), /TUJUAN DAN MATERI/);
  c.curriculum.phase = 'E';
  c.curriculum.element = 'Geometri';
  c.curriculum.cp = 'Murid menyelesaikan masalah segitiga siku-siku.\nMurid memakai perbandingan trigonometri.';
  c.curriculum.material = 'Sinus adalah perbandingan sisi depan dan sisi miring.';
  c.curriculum.files = 'ATP Matematika.docx';
  c.flow.levels[0].goal = 'Murid menghitung tinggi benda dengan trigonometri';
  c.flow.levels[0].missions[0].goal = 'Murid menyebutkan sisi depan, samping, dan miring';
  const r = P.compilePrompt(c);
  assert.equal(r.sectionsCount, 14);
  ['TUJUAN DAN MATERI', 'Fase E, elemen Geometri', 'segitiga siku-siku. Murid memakai perbandingan', 'Level 1: Murid menghitung tinggi benda dengan trigonometri.',
    'Sinus adalah perbandingan sisi depan dan sisi miring.', 'ATP Matematika.docx', 'Tujuan: Murid menyebutkan sisi depan, samping, dan miring.',
  ].forEach((s) => assert.ok(r.text.includes(s), s));
  const md = P.compileStoryboardTemplate(c);
  assert.ok(md.includes('- **Tujuan:** Murid menyebutkan sisi depan, samping, dan miring'));
  assert.ok(md.includes('- **Tujuan:** Murid menghitung tinggi benda dengan trigonometri'), 'misi tanpa tujuan memakai TP levelnya');
  assert.ok(md.includes('Sinus adalah perbandingan sisi depan dan sisi miring.'));
  noLeak(r.text);
  noLeak(md);
  assert.equal(JSON.stringify(P.sanitizeConfig(JSON.parse(JSON.stringify(c)))), JSON.stringify(c), 'tersimpan utuh di draft');
});

test('kurikulum: materi tanpa TP meminta AI mengusulkan tujuan lebih dulu', () => {
  const c = blank('materi-interaktif');
  c.curriculum.material = 'Bagian-bagian surat dinas.';
  assert.match(text(c), /Tujuan pembelajaran belum saya tulis\. Usulkan satu tujuan/);
});

test('kalimat tiap langkah menyebut pelakunya, supaya utuh juga di dalam dokumen', () => {
  P.school.genres.forEach((g) => assert.match(P.mediaTypes[g.id].each, /^Setiap [^:]+: (murid|pemain) /, g.id));
});

test('skrip situs tidak memakai lookbehind: Safari sebelum 16.4 menolak seluruh berkasnya', () => {
  ['js', 'js/modules', 'js/utils', 'data'].forEach((dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.js'))
    .forEach((f) => assert.doesNotMatch(fs.readFileSync(path.join(root, dir, f), 'utf8'), /\(\?<[=!]/, dir + '/' + f)));
});
