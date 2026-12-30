// Jalankan: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { P, root } = require('./load.js');

const agri = () => P.clonePreset('preset-misi-agripreneur');
const compile = (c) => P.compilePrompt(c);
const contoh = P.presets.filter((p) => p.group !== 'Templat kosong');
const kosong = P.presets.filter((p) => p.group === 'Templat kosong');
const noLeak = (text) => assert.doesNotMatch(text, /\{\{|\bundefined\b|\bnull\b|\bNaN\b|\[object/);

test('preset Misi Agripreneur: 11 blok standar ditambah tujuan, rancangan, dan syarat kategori, tanpa kolom kosong', () => {
  const r = compile(agri());
  assert.deepEqual(r.missingFields, []);
  assert.equal(r.sectionsCount, 14);
  noLeak(r.text);
  [
    'Bangun game RPG 2D berbasis web single page application', 'SUMBER YANG SAYA SEDIAKAN', 'STRUKTUR PROYEK',
    'LAYAR DAN ALUR', 'PERMAINAN DAN KONTROL', '\nHUD\n', 'ATURAN SKOR, NYAWA, DAN CHECKPOINT', '\nAUDIO\n',
    'DESAIN DAN KUALITAS', 'CARA KERJA', 'TAMPILAN LINTAS PERANGKAT DAN BROWSER',
    'min(lebarTersedia / 1280, tinggiTersedia / 720)', '3/3 → 2/3', '2560×1080 (layar ultrawide)',
    'untuk siswa SMK kelas X.', 'SYARAT GIM EDUKASI',
  ].forEach((s) => assert.ok(r.text.includes(s), s));
});

test('semua preset tersusun bersih, tiap genre memakai istilahnya', () => {
  contoh.forEach((p) => {
    const c = P.clonePreset(p.id);
    const r = compile(c);
    assert.deepEqual(r.missingFields, [], p.id);
    noLeak(r.text);
    noLeak(P.compileStoryboardTemplate(c));
    assert.ok(c.gameplay.locations.includes(c.flow.prologLocation), p.id + ': lokasi prolog');
    c.flow.levels.flatMap((l) => l.missions).forEach((m) => {
      assert.ok(c.gameplay.locations.includes(m.location), p.id + ': ' + m.location);
      assert.ok(c.flow.activityTypes.includes(m.activityType), p.id + ': ' + m.activityType);
    });
  });
  assert.equal(new Set(P.presets.map((p) => p.id)).size, P.presets.length, 'id preset unik');
  assert.match(compile(P.clonePreset('preset-titl-panel')).text, /simulasi praktik[\s\S]*Peringatan K3/);
  assert.match(compile(P.clonePreset('preset-dkv-brief')).text, /visual novel[\s\S]*bercabang/);
  assert.match(compile(P.clonePreset('preset-otomotif-injeksi')).text, /escape room[\s\S]*Combo Multiplier/);
});

test('kolom wajib kosong: penanda [ISI] dan petunjuk lokasi input', () => {
  const c = agri();
  c.identity.title = '  ';
  c.flow.levels[0].missions[1].npc = '';
  c.gameplay.locations = [];
  const r = compile(c);
  const ids = r.missingFields.map((m) => m.fieldId);
  assert.deepEqual(ids, ['input-identity-title', 'input-flow-levels-0-missions-1-npc', 'input-gameplay-locations']);
  assert.equal(r.missingFields[0].tabIndex, 0);
  assert.ok(r.text.includes('berjudul "[ISI: JUDUL KARYA]"'));
  noLeak(r.text);
});

test('toggle menghapus blok dan baris terkait', () => {
  const c = agri();
  c.technicalFlags.includeWorkflow5Steps = false;
  c.technicalFlags.includeCrossDeviceStandard = false;
  c.gameplay.touchControls = false;
  c.scoringAndAudio.webAudioFallback = false;
  const r = compile(c);
  assert.equal(r.sectionsCount, 12);
  assert.doesNotMatch(r.text, /CARA KERJA|LINTAS PERANGKAT|Sentuhan:|Web Audio/);
});

test('kredit opsional dan penalti kosong dirapikan', () => {
  const c = agri();
  Object.assign(c.hud.credits, { visualCredit: '', musicCredit: '', disclaimer: '' });
  c.scoringAndAudio.lastMissionFailPenalty = 0;
  const r = compile(c);
  assert.ok(r.text.includes('Modal "Info Materi": Dibuat oleh Fath Fadhilah Wardiwira. Tambahkan'));
  assert.doesNotMatch(r.text, /Gambar oleh|Musik oleh|Gagal di Misi Terakhir/);
});

test('lokasi dan misi baru tercermin di prompt dan storyboard', () => {
  const c = agri();
  c.gameplay.locations.push('Lumbung Padi');
  c.flow.levels.push({ levelNumber: 2, levelTitle: 'Level 2', missions: [{ missionNumber: 1, title: 'Panen | Raya', location: 'Lumbung Padi', npc: 'Bu Tani', activityType: 'mengurutkan' }] });
  assert.ok(compile(c).text.includes('Panggung, dan Lumbung Padi'));
  assert.ok(compile(c).text.includes('Level 2 berisi:'));
  const md = P.compileStoryboardTemplate(c);
  assert.equal(md.match(/^\| \d+ \/ 8 \|/gm).length, 8);
  assert.equal(md.match(/^### /gm).length, 4);
  assert.ok(md.includes('Panen | Raya'));
  assert.ok(md.includes('npc-bu-tani.png'));
  noLeak(md);
});

test('sanitizeConfig menolak data rusak dan polusi prototipe', () => {
  const c = P.sanitizeConfig(JSON.parse('{"__proto__":{"x":1},"meta":{"genre":"aneh"},"identity":{"title":5,"logicalWidth":"abc"},"flow":{"levels":"x","titleScreenButtons":[1,null,"Mulai"]},"gameplay":null,"technicalFlags":{"maxDpr":"3"}}'));
  assert.equal({}.x, undefined);
  assert.equal(c.meta.genre, 'rpg-2d');
  assert.equal(c.identity.title, '5');
  assert.equal(c.identity.logicalWidth, '');
  assert.equal(c.technicalFlags.maxDpr, 3);
  assert.deepEqual(c.flow.titleScreenButtons, ['1', 'Mulai']);
  assert.ok(c.flow.levels.length > 0 && c.gameplay.locations.length > 0);
  noLeak(compile(c).text);
});

test('kolom opsional tema dan deskripsi, angka 0 dianggap kosong', () => {
  const c = agri();
  Object.assign(c.identity, { theme: 'Desa tepi danau', description: 'Belajar usaha tani sambil bermain', logicalWidth: 0 });
  const r = compile(c);
  assert.ok(r.text.includes('kelas X. Tema latar: Desa tepi danau. Belajar usaha tani sambil bermain.'));
  assert.deepEqual(r.missingFields.map((m) => m.fieldId), ['input-identity-logicalWidth']);
  assert.match(P.compileStoryboardTemplate(c), /\| Tema Latar \| Desa tepi danau \|/);
});

test('preset yang disimpan lalu dimuat lagi tidak berubah', () => {
  // Studio membandingkan JSON-nya untuk tahu apakah isian perlu dicadangkan.
  P.presets.forEach((p) => assert.equal(JSON.stringify(P.sanitizeConfig(P.clonePreset(p.id))), JSON.stringify(P.clonePreset(p.id))));
});

test('istilah khusus RPG tidak bocor ke genre lain', () => {
  P.presets.filter((p) => p.genre !== 'rpg-2d').forEach((p) => {
    assert.doesNotMatch(compile(P.clonePreset(p.id)).text, /[Jj]oystick|kompas|sprite/, p.id);
    assert.doesNotMatch(P.compileStoryboardTemplate(P.clonePreset(p.id)), /player\.png/, p.id);
  });
});

test('preset mencakup mapel umum SMK (Permendikdasmen 13/2025), muatan lokal, dan BK', () => {
  const mapel = contoh.map((p) => p.config.identity.subject);
  ['Pendidikan Agama', 'Pendidikan Pancasila', 'Bahasa Indonesia', 'Pendidikan Jasmani', 'Sejarah', 'Seni dan Budaya', 'Matematika',
    'Bahasa Inggris', 'Informatika', 'Projek Ilmu Pengetahuan Alam dan Sosial', 'Kreativitas, Inovasi, dan Kewirausahaan',
    'Koding dan Kecerdasan Artifisial', 'Bahasa Jawa', 'Bimbingan dan Konseling',
  ].forEach((s) => assert.ok(mapel.some((x) => x.startsWith(s)), s));
});

test('kata bawaan tiap genre netral, tidak khusus kejuruan', () => {
  kosong.forEach((p) => {
    const genre = P.school.genres.find((g) => g.id === p.genre);
    [compile(P.clonePreset(p.id)).text, genre.desc].forEach((t) => {
      assert.doesNotMatch(t, /multimeter|terminal log|\bK3\b|profesionalisme|bengkel/i, p.id);
    });
  });
});

test('Mekanik Khas: tiap baris jadi satu poin yang rapi', () => {
  const c = agri();
  c.gameplay.mechanics = '  tekan T untuk menyiram\n\nPanen saat hujan!  ';
  assert.match(compile(c).text, /\n- tekan T untuk menyiram\.\n- Panen saat hujan!\n- Keyboard:/);
});

test('templat kosong: ada untuk tiap genre dan menandai isian yang perlu dilengkapi', () => {
  assert.deepEqual(kosong.map((p) => p.genre).sort(), P.school.genres.map((g) => g.id).sort());
  kosong.forEach((p) => {
    const c = P.clonePreset(p.id);
    const r = compile(c);
    const ids = r.missingFields.map((m) => m.fieldId);
    ['input-identity-title', 'input-identity-subject', 'input-identity-grade', 'input-flow-levels-0-missions-0-title', 'input-gameplay-locations', 'input-hud-credits-author']
      .forEach((id) => assert.ok(ids.includes(id), p.id + ': ' + id));
    [r.text, P.compileStoryboardTemplate(c), P.compileThumbnailPrompt(c)].forEach(noLeak);
    assert.match(P.compileStoryboardTemplate(c), /## 2\. Daftar .+\n\n- \[Lokasi\]\n\n## 3\./);
    assert.match(P.compileThumbnailPrompt(c), /judul persis seperti ini: "\[ISI: JUDUL KARYA\]"/);
  });
});

test('prompt thumbnail memuat syarat sampul Ruang Murid', () => {
  contoh.forEach((p) => {
    const c = P.clonePreset(p.id);
    const t = P.compileThumbnailPrompt(c);
    noLeak(t);
    ['840 × 472 px', '16:9', 'JPG atau PNG', 'Logo lembaga', c.identity.subject, c.thumbnail.scene, c.thumbnail.colors]
      .forEach((s) => assert.ok(t.includes(s), p.id + ': ' + s));
    [P.school.schoolName, c.hud.credits.author, '[ISI:'].forEach((s) => assert.ok(!t.includes(s), p.id + ': ' + s));
  });
  assert.ok(P.compileThumbnailPrompt(agri()).includes('"Misi Agripreneur"'));
  const scenes = contoh.map((p) => p.config.thumbnail.scene).filter(Boolean);
  assert.equal(new Set(scenes).size, scenes.length, 'adegan tidak terbawa dari preset lain');
});

test('thumbnail yang dikosongkan disusun dari judul, lokasi, dan mapel', () => {
  const c = agri();
  Object.assign(c.identity, { title: 'Kas Kecil', subject: 'Akuntansi', theme: 'Kantor kecil' });
  Object.assign(c.thumbnail, { title: '', scene: '', colors: '' });
  c.gameplay.locations = ['Ruang Arsip'];
  const t = P.compileThumbnailPrompt(c);
  ['"Kas Kecil"', 'siswa SMK di Ruang Arsip', 'khas Akuntansi', 'Suasana: Kantor kecil.'].forEach((s) => assert.ok(t.includes(s), s));
  assert.doesNotMatch(t, /Warna dominan|kolam/i);
  c.thumbnail.title = 'Kas!';
  assert.ok(P.compileThumbnailPrompt(c).includes('"Kas!"'));
});

test('draft lama tanpa kolom baru: prompt tetap sama, thumbnail tidak mewarisi adegan contoh', () => {
  ['preset-misi-agripreneur', 'preset-titl-panel', 'preset-dkv-brief', 'preset-otomotif-injeksi'].forEach((id) => {
    const lama = P.clonePreset(id);
    delete lama.thumbnail;
    delete lama.gameplay.mechanics;
    const c = P.sanitizeConfig(lama);
    assert.equal(compile(c).text, compile(P.clonePreset(id)).text, id);
    assert.deepEqual(c.thumbnail, { title: '', scene: '', colors: '' }, id);
  });
});

test('slugify', () => {
  assert.equal(P.format.slugify('Misi Agripreneur — RPG 2D'), 'misi-agripreneur-rpg-2d');
  assert.equal(P.format.slugify('  ?? '), 'karya');
});

test('katalog: preset dan berkas yang dirujuk ada', () => {
  assert.ok(P.CATALOG_ITEMS.length >= 1);
  P.CATALOG_ITEMS.forEach((item) => {
    if (item.promptPresetId) assert.ok(P.clonePreset(item.promptPresetId), item.id);
    [item.thumbnail, item.playUrl].filter((f) => f && !/^https?:/.test(f))
      .forEach((f) => assert.ok(fs.existsSync(path.join(root, f.split('?')[0])), f));
  });
});
