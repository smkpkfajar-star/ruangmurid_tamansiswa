// Jalankan: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '../media/misi-agripreneur');
globalThis.window = globalThis;
['data.js', 'rules.js', 'art.js', 'world.js', 'scenes.js'].forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f }));
const M = globalThis.Misi;
const D = M.DATA;
const rules = D.aturan;
const missions = M.missions(D);
const save = (skor, more) => Object.assign({ prolog: true, skor, penalti: 0, nyawa: rules.nyawa }, more);

test('isi game lengkap: 3 level, 9 misi, lokasi dan gambarnya ada', () => {
  assert.deepEqual(M.check(D), []);
  assert.deepEqual(D.level.map((l) => l.misi.length), [3, 3, 3]);
  assert.deepEqual(Object.keys(M.world.places).sort(), Object.keys(D.lokasi).sort());
  missions.forEach((m) => m.materi.forEach((p) => assert.ok(M.art.scene[p.gambar] || fs.existsSync(path.join(dir, p.gambar)), p.gambar)));
});

test('kesalahan menyunting data.js dijelaskan, bukan membuat game macet', () => {
  const broken = (change) => { const d = structuredClone(D); change(d); return M.check(d).join('\n'); };
  assert.match(M.check(undefined).join(), /tidak terbaca/);
  assert.match(broken((d) => { d.level[0].misi[0].lokasi = 'ladang'; }), /misi 1: lokasi "ladang" tidak dikenal/);
  assert.match(broken((d) => { d.level[0].misi[0].aktivitas.soal[1].benar = 9; }), /misi 1, soal 2: benar harus nomor urut opsi/);
  assert.match(broken((d) => { d.level[0].misi[1].aktivitas.jenis = 'puzzle'; }), /misi 2: jenis aktivitas "puzzle"/);
  assert.match(broken((d) => { d.level[2].misi[1].aktivitas.biaya[0][1] = '200.000'; }), /misi 8: biaya harus/);
  assert.match(broken((d) => { d.level[1].misi[0].aktivitas.benda[0][1] = 7; }), /misi 4: setiap benda/);
  assert.match(broken((d) => { d.prolog.dialog[0] = 'a'.repeat(201); }), /prolog: satu teks dialog/);
  assert.match(broken((d) => { delete d.lokasi.pasar.tokoh; }), /lokasi pasar/);
});

test('bintang mengikuti batas 50, 70, dan 90', () => {
  assert.deepEqual([0, 49, 50, 69, 70, 89, 90, 100].map((s) => M.stars(s, rules)), [0, 0, 1, 1, 2, 2, 3, 3]);
  assert.equal(M.percent(2, 3), 67);
});

test('lulus menyimpan skor, gagal mengurangi satu nyawa', () => {
  const start = save([]);
  const pass = M.finish(start, missions, 67, rules);
  assert.deepEqual([pass.passed, pass.save.skor, pass.save.nyawa], [true, [67], 3]);
  const fail = M.finish(start, missions, 33, rules);
  assert.deepEqual([fail.passed, fail.penalty, fail.save.skor, fail.save.nyawa, fail.back], [false, 0, [], 2, false]);
  assert.deepEqual(start, save([]), 'simpanan lama tidak berubah');
});

test('gagal di misi terakhir level: penalti 50, total tidak pernah di bawah 0', () => {
  const r = M.finish(save([100, 75]), missions, 20, rules);
  assert.deepEqual([r.last, r.before, r.penalty, r.after, r.save.nyawa], [true, 175, 50, 125, 2]);
  const low = M.finish(save([60, 50], { penalti: 90 }), missions, 0, rules);
  assert.deepEqual([low.before, low.penalty, low.after], [20, 20, 0]);
});

test('nyawa habis: kembali ke misi sebelumnya dengan nyawa penuh', () => {
  const r = M.finish(save([100, 75], { nyawa: 1 }), missions, 0, rules);
  assert.deepEqual([r.back, r.lives, r.save.nyawa, r.save.skor], [true, 0, 3, [100]]);
  assert.deepEqual(M.finish(save([], { nyawa: 1 }), missions, 0, rules).save.skor, []);
});

test('simpanan rusak atau dari versi lain diabaikan', () => {
  const read = (v) => M.readSave(typeof v === 'string' ? v : JSON.stringify(v), missions, rules);
  assert.deepEqual(read(save([80, 90], { penalti: 50, nyawa: 2 })), save([80, 90], { penalti: 50, nyawa: 2 }));
  ['', '{oops', 'null', '[]', save([20]), save(['80']), save(Array(10).fill(100))].forEach((v) => assert.equal(read(v), null));
  assert.equal(read(save([80], { nyawa: 99 })).nyawa, rules.nyawa);
});

test('semua warga bisa dicapai dengan berjalan kaki dari gerbang', () => {
  const W = M.world;
  const step = 20;
  const npcs = Object.values(W.places).map((p) => [p.npc[0], p.npc[1], 20]);
  const seen = new Set();
  const queue = [W.start.map((v) => Math.round(v / step))];
  while (queue.length) {
    const [x, y] = queue.pop();
    const [px, py] = W.push(x * step, y * step, 17, npcs);
    if (seen.has(x + ',' + y) || Math.hypot(px - x * step, py - y * step) > 3) continue;
    seen.add(x + ',' + y);
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const reached = Array.from(seen, (k) => k.split(',').map((v) => v * step));
  Object.entries(W.places).forEach(([id, p]) => assert.ok(reached.some(([x, y]) => Math.hypot(x - p.npc[0], y - p.npc[1]) < 90), id));
});
