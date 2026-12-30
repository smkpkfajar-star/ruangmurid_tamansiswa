// Templat Word CP/TP/ATP: kosong tidak menghasilkan apa pun, terisi menjadi prompt.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { P, root } = require('./load.js');
const { file } = require('./office.js');

const read = () => P.readFile(file('templat.docx', fs.readFileSync(path.join(root, 'assets/templates/template-cp-tp-atp.docx'))));

test('templat yang belum diisi tidak menghasilkan TP, CP, materi, atau identitas palsu', async () => {
  const a = P.analyzeFiles([await read()]);
  assert.deepEqual([a.goals, a.cp, a.sections, a.identity.subject, a.identity.author, a.identity.department], [[], '', [], '', '', '']);
});

test('templat yang sudah diisi menjadi prompt', async () => {
  const doc = await read();
  const tables = doc.blocks.filter((b) => b.type === 'table');
  tables[0].rows[0][1] = 'Matematika';
  tables[0].rows[1][1] = 'E / X';
  tables[0].rows[3][1] = 'Rina Wati';
  tables[1].rows[2] = ['1', 'Bilangan', 'Menghitung bunga majemuk pada tabungan', 'Bunga majemuk', 'Murid mampu menghitung saldo akhir', '4'];
  const at = (title) => doc.blocks.findIndex((b) => b.text === title) + 1;
  doc.blocks[at('Capaian Pembelajaran')] = { type: 'para', text: 'Murid menerapkan bunga majemuk.' };
  doc.blocks[at('Ringkasan Materi')] = { type: 'para', text: 'Saldo akhir dihitung dari pokok dan bunga.' };
  const a = P.analyzeFiles([doc]);
  assert.deepEqual([a.identity.subject, a.identity.phase, a.cp], ['Matematika', 'E', 'Murid menerapkan bunga majemuk.']);
  const prompt = P.compilePrompt(P.configFromFiles(P.clonePreset('preset-kosong-percobaan-virtual'), a, [0], P.suggestSections(a, [0])));
  ['Menghitung bunga majemuk pada tabungan (4 JP)', 'Murid menerapkan bunga majemuk', 'Saldo akhir dihitung dari pokok dan bunga', 'SYARAT '].forEach((s) => assert.ok(prompt.text.includes(s), s));
  assert.deepEqual(prompt.missingFields, []);
});
