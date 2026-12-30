const test = require('node:test');
const assert = require('node:assert/strict');
const { P } = require('./load');

// Meniru localStorage browser yang punya jatah terbatas.
function browser(limit) {
  const data = {};
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { if (v.length + Object.keys(data).filter((x) => x !== k).reduce((n, x) => n + data[x].length, 0) > limit) throw new Error('QuotaExceededError'); data[k] = v; },
  } });
}
function withImage(size) {
  const c = P.clonePreset('preset-misi-agripreneur');
  P.setSceneImage(c, 0, 'data:image/jpeg;base64,' + 'A'.repeat(size), 'Buatan sendiri');
  return c;
}

test('draf yang muat disimpan bersama gambarnya', () => {
  browser(1e6);
  const c = withImage(1000);
  assert.equal(P.storage.saveDraft(c), 'lengkap');
  assert.deepEqual(P.storage.loadDraft(), c);
});

test('gambar yang tidak muat dilepas, teks guru tetap tersimpan dan isian di layar tidak berubah', () => {
  browser(60000);
  const c = withImage(100000);
  const before = JSON.stringify(c);
  assert.equal(P.storage.saveDraft(c), 'tanpa gambar');
  const saved = P.storage.loadDraft();
  assert.deepEqual([saved.identity.title, saved.design.scenes[0].image, saved.design.scenes[0].imageSource], [c.identity.title, '', 'Buatan sendiri']);
  assert.equal(JSON.stringify(c), before);
});

test('penyimpanan yang diblokir dilaporkan, tidak melempar galat', () => {
  browser(0);
  assert.equal(P.storage.saveDraft(withImage(10)), '');
  assert.equal(P.storage.saveDraft(P.clonePreset('preset-misi-agripreneur')), '');
  assert.equal(P.storage.savePresets([]), false);
});

test('cadangan sebelum memuat isian lain memakai aturan yang sama', () => {
  browser(60000);
  const put = (c) => P.storage.savePresets([{ id: 'custom-backup', name: 'Cadangan', config: c }]);
  assert.equal(P.storage.keep(put, withImage(10)), 'lengkap');
  assert.equal(P.storage.keep(put, withImage(100000)), 'tanpa gambar');
  assert.equal(P.storage.loadPresets()[0].config.design.scenes[0].image, '');
});
