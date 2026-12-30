// Jalankan: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '../media/komponen-motor-3d');
globalThis.window = globalThis;
['data.js', 'rules.js'].forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f }));
const M = globalThis.Motor;
const D = M.DATA;
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

test('data lengkap: setiap komponen ada di satu sistem', () => {
  assert.deepEqual(M.check(D), []);
  assert.deepEqual(D.sistem.flatMap((s) => s.komponen).sort(), M.ID.slice().sort());
});

test('kesalahan menyunting data.js dijelaskan, bukan membuat media macet', () => {
  const broken = (change) => { const d = structuredClone(D); change(d); return M.check(d).join('\n'); };
  assert.match(M.check(undefined).join(), /tidak terbaca/);
  assert.match(broken((d) => { delete d.komponen.busi; }), /komponen "busi" tidak ada/);
  assert.match(broken((d) => { d.komponen.aki.letak = ''; }), /komponen "aki": letak belum diisi/);
  assert.match(broken((d) => { d.komponen.busi.fungsi = 'Busi memercikkan api.'; }), /membocorkan jawaban/);
  assert.match(broken((d) => { d.sistem[1].komponen.push('turbo'); }), /sistem 2: komponen "turbo" tidak dikenal/);
  assert.match(broken((d) => { d.sistem[1].komponen.push('busi'); }), /sudah dipakai sistem lain/);
  assert.match(broken((d) => { d.sistem[0].komponen.shift(); }), /"busi" belum masuk sistem/);
  assert.match(broken((d) => { d.rakit.pop(); }), /langkah "jok" tidak ada/);
  assert.match(broken((d) => { d.rakit[0].butuh = { peredamKejut: 'Contoh.' }; }), /saling menunggu/);
  assert.match(broken((d) => { d.kasus[1].jawab = 4; }), /kasus 2: jawab harus nomor pilihan/);
  assert.match(broken((d) => { d.soal.kasus = 99; }), /meminta 99 soal/);
  assert.match(broken((d) => { delete d.soal; }), /soal\.letak harus angka/);
  assert.match(broken((d) => { delete d.rakit; delete d.kasus; delete d.sistem; }), /sistem belum diisi/);
});

test('rakit: syarat yang belum terpasang disebut beserta alasannya', () => {
  assert.equal(M.kurang(D, [], 'garpu'), null);
  assert.deepEqual(M.kurang(D, [], 'rodaDepan'), { id: 'garpu', nama: 'Garpu dan spakbor depan', alasan: 'Poros roda depan dijepit ujung bawah garpu.' });
  assert.equal(M.kurang(D, ['mesin'], 'rantai').id, 'rodaBelakang');
  assert.equal(M.kurang(D, ['mesin', 'rodaBelakang'], 'rantai'), null);
});

test('penanda: titik yang benar selalu ada, tampak dari sisi yang sama, dan tidak saling menutupi', () => {
  // 0,2 m = layar laptop, 0,34 m = layar HP
  [0.2, 0.34].forEach((jarak) => M.LANGKAH.forEach((id, i) => {
    const kiri = id === 'rantai', got = M.pilihTitik(id, M.LANGKAH, M.TITIK_LANGKAH, kiri, jarak, seeded(i + 3));
    assert.ok(got.includes(id) && got.length >= 3 && got.length <= 4, id + ' ' + jarak + ': ' + got);
    got.forEach((o) => assert.ok(M.tampakDari(M.TITIK_LANGKAH(o), kiri), o));
  }));
  assert.deepEqual(M.pilihTitik('rantai', M.LANGKAH, M.TITIK_LANGKAH, true, 99, seeded(1)), ['rantai']);
});

test('soal: jumlah tepat, komponen tidak berulang, dan jawaban tidak selalu di tempat yang sama', () => {
  const places = new Set();
  for (let i = 1; i <= 200; i++) {
    const q = M.soal(D, false, 0.2, seeded(i * 7919));
    assert.deepEqual(q.map((s) => s.jenis), [...Array(4).fill('letak'), ...Array(3).fill('fungsi'), ...Array(3).fill('kasus')]);
    const asked = q.filter((s) => s.jenis !== 'kasus').map((s) => s.komponen);
    assert.equal(new Set(asked).size, asked.length);
    q.forEach((s) => {
      places.add(s.benar);
      assert.ok(s.benar >= 0 && s.opsi.length === 4 && new Set(s.opsi).size === 4, s.tanya + ' ' + s.opsi);
      if (s.jenis === 'letak') { assert.equal(s.opsi[s.benar], s.komponen); s.opsi.forEach((o) => assert.ok(M.tampakDari(M.TITIK[o], s.kiri), o)); }
      if (s.jenis === 'fungsi') assert.equal(s.opsi[s.benar], D.komponen[s.komponen].nama);
      if (s.jenis === 'kasus') assert.equal(s.opsi[s.benar], D.kasus.find((k) => k.tanya === s.tanya).pilihan[0]);
    });
  }
  assert.equal(places.size, 4);
  assert.deepEqual(M.soal(D, true, 0, seeded(5)).map((s) => s.jenis), [...Array(7).fill('fungsi'), ...Array(3).fill('kasus')]);
});

test('pilihan yang benar tidak bisa ditebak dari panjangnya', () => {
  const longest = D.kasus.filter((k) => k.pilihan.every((p, i) => i === k.jawab || p.length < k.pilihan[k.jawab].length));
  assert.ok(longest.length <= D.kasus.length / 3, longest.map((k) => k.pilihan[k.jawab]).join(', '));
});

test('nilai dibulatkan', () => {
  assert.deepEqual([M.nilai(8, 10), M.nilai(2, 3), M.nilai(0, 0)], [80, 67, 0]);
});
