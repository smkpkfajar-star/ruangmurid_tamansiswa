// Memuat skrip portal yang tidak menyentuh halaman, dengan urutan yang sama seperti di index.html.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
globalThis.window = globalThis;
[...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="\.\/([^"]+)"/g)]
  .map((m) => m[1])
  .filter((f) => !/(View|main|exporter|dom)\.js$/.test(f))
  .forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }));

module.exports = { P: globalThis.Portal, root };
