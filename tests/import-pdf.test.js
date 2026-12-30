// PDF hanya menyimpan letak huruf dan garis. Tes ini memeriksa penyusunannya kembali menjadi paragraf dan tabel.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { P } = require('./load.js');

const at = (x, y, s, o) => Object.assign({ s, x, y, w: s.length * 6, size: 12, font: 'Times' }, o);
const page = (items, rules = []) => ({ width: 595, height: 842, items, rules });
// Teks dibungkus selebar kolom, seperti yang dilakukan Word.
function flow(x, y, width, paragraphs, o) {
  return paragraphs.flatMap((text) => {
    const lines = [''];
    text.split(' ').forEach((word) => {
      const longer = (lines.at(-1) + ' ' + word).trim();
      if (longer.length * 6 > width) lines.push(word); else lines[lines.length - 1] = longer;
    });
    return lines.map((s) => at(x, (y += 14) - 14, s, o));
  });
}
const grid = (xs, ys) => [...xs.map((x) => [x, ys[0], x, ys.at(-1)]), ...ys.map((y) => [xs[0], y, xs.at(-1), y])];
const LONG = 'Multimeter dipakai untuk mengukur tegangan, arus, dan hambatan pada rangkaian listrik. Sakelar pilih menentukan besaran yang diukur beserta batas ukurnya.';
const MORE = 'Kabel hitam selalu dipasang pada lubang COM supaya kutub pengukuran tidak terbalik ketika alat dipakai.';

test('baris yang terpotong lebar halaman disambung menjadi paragraf', () => {
  assert.deepEqual(P.pdfBlocks([page(flow(72, 90, 440, [LONG, MORE]))]), [{ type: 'para', text: LONG }, { type: 'para', text: MORE }]);
});

test('potongan teks sebaris disatukan; spasi hanya jika memang berjarak', () => {
  const line = [at(72, 90, 'Tujuan'), at(108, 90, ' ', { w: 30 }), at(138, 90, 'belajar ('), at(192, 90, 'live'), at(216, 90, '),'), at(233, 90, 'x'), at(239, 86, '2', { size: 7, w: 4 })];
  assert.deepEqual(P.pdfBlocks([page(line)]), [{ type: 'para', text: 'Tujuan belajar (live), x2' }]);
  assert.equal(P.pdfBlocks([page([at(72, 90, 'langkah-'), at(72, 104, 'langkah kerja Client-'), at(72, 118, 'Server')])])[0].text, 'langkah-langkah kerja Client-Server');
});

test('butir, nomor, label identitas, huruf tebal, dan jarak renggang membuka paragraf baru', () => {
  const items = [
    at(72, 90, 'CAPAIAN', { size: 18, w: 80 }),
    at(72, 120, 'A. Alat Ukur', { font: 'Times-Bold' }), at(72, 134, 'Alat yang dipakai:'),
    at(80, 148, '\uf0b7', { font: 'Symbol' }), at(98, 148, 'Multimeter'), at(80, 162, '•'), at(98, 162, 'Tang ampere'), at(80, 176, '1. Siapkan alat'),
    at(72, 190, 'Nama Guru'), at(200, 190, ': Bu Rina'), at(72, 204, 'Fase'), at(200, 204, ': E'),
    ...flow(72, 240, 440, [LONG]), ...flow(72, 310, 440, [MORE]),
  ];
  assert.deepEqual(P.pdfBlocks([page(items)]), [
    { type: 'heading', text: 'CAPAIAN' },
    { type: 'para', text: 'A. Alat Ukur', bold: true },
    { type: 'para', text: 'Alat yang dipakai:' },
    { type: 'para', text: 'Multimeter', list: true }, { type: 'para', text: 'Tang ampere', list: true }, { type: 'para', text: '1. Siapkan alat', list: true },
    { type: 'para', text: 'Nama Guru : Bu Rina' }, { type: 'para', text: 'Fase : E' },
    { type: 'para', text: LONG }, { type: 'para', text: MORE },
  ]);
});

test('salindia: judul yang dibagi beberapa baris disatukan, begitu juga baris yang diawali huruf kecil', () => {
  const items = [
    at(72, 90, 'Dari', { size: 28, w: 60 }), at(72, 122, 'Storyboard ke', { size: 28, w: 200 }), at(72, 154, 'Lab Maya', { size: 28, w: 120 }),
    at(72, 220, 'Titik awal', { size: 28, w: 130 }),
    at(72, 250, 'Susun storyboard yang memuat'), at(72, 265, 'materi dan aturan.'), at(72, 280, 'selesai'), ...flow(72, 330, 440, [LONG]),
  ];
  assert.deepEqual(P.pdfBlocks([page(items)]).map((b) => b.text), ['Dari Storyboard ke Lab Maya', 'Titik awal', 'Susun storyboard yang memuat materi dan aturan.', 'selesai', LONG]);
});

test('font tanpa nama asli: huruf yang bukan font isi dianggap tebal', () => {
  const blocks = P.pdfBlocks([page([at(72, 90, 'Alat Ukur', { font: 'CIDFont+F1' }), ...flow(72, 104, 440, [LONG], { font: 'CIDFont+F2' })])]);
  assert.deepEqual(blocks, [{ type: 'para', text: 'Alat Ukur', bold: true }, { type: 'para', text: LONG }]);
});

test('huruf gabung yang salah tersimpan di PDF dikembalikan', () => {
  assert.equal(P.pdfBlocks([page([at(72, 90, 'PengerƟan soŌware, plaƞorm hƩp, eﬁsien, seƫng')])])[0].text, 'Pengertian software, platform http, efisien, setting');
});

test('garis menjadi tabel: isi sel dibungkus ulang dan sel gabungan diisi di tiap kolomnya', () => {
  const xs = [72, 172, 372, 520], ys = [90, 120, 190, 250];
  const rules = [
    ...ys.filter((y) => y !== 190).map((y) => [72, y, 520, y]), [172, 190, 520, 190], // kolom pertama digabung ke bawah
    [72, 90, 72, 250], [172, 90, 172, 250], [372, 90, 372, 190], [520, 90, 520, 250], // baris terakhir digabung ke samping
  ];
  const items = [
    at(80, 108, 'Elemen'), at(180, 108, 'Tujuan Pembelajaran'), at(380, 108, 'KKTP'),
    at(80, 134, 'Alat Ukur'),
    ...flow(178, 134, 186, ['1.1 Menjelaskan fungsi multimeter pada rangkaian listrik', '1.2 Merawat multimeter']),
    at(380, 134, 'Tepat'), at(180, 210, 'Catatan guru'),
    at(72, 290, 'Mengetahui'),
  ];
  assert.deepEqual(P.pdfBlocks([page(items, rules)]), [
    { type: 'table', rows: [
      ['Elemen', 'Tujuan Pembelajaran', 'KKTP'],
      ['Alat Ukur', '1.1 Menjelaskan fungsi multimeter pada rangkaian listrik\n1.2 Merawat multimeter', 'Tepat'],
      ['Alat Ukur', 'Catatan guru', 'Catatan guru'],
    ] },
    { type: 'para', text: 'Mengetahui' },
  ]);
});

test('tabel yang bersambung ke halaman berikut: kepala berulang dibuang dan sel yang terpotong disambung', () => {
  const xs = [72, 272, 520];
  const first = page([at(80, 104, 'TP'), at(280, 104, 'KKTP'), at(80, 134, 'Mengukur tegangan'), at(280, 134, 'Membaca nilai')], grid(xs, [90, 120, 160]));
  const split = page([at(80, 104, 'TP'), at(280, 104, 'KKTP'), at(280, 134, 'dengan tepat'), at(80, 174, 'Merawat alat'), at(280, 174, 'Bersih')], grid(xs, [90, 120, 160, 200]));
  const other = page([at(80, 104, 'Alat'), at(180, 104, 'Jumlah')], grid([72, 172, 300], [90, 120]));
  assert.deepEqual(P.pdfBlocks([first, split, other]).map((b) => b.rows), [
    [['TP', 'KKTP'], ['Mengukur tegangan', 'Membaca nilai dengan tepat'], ['Merawat alat', 'Bersih']],
    [['Alat', 'Jumlah']],
  ]);
});

test('kotak tunggal dan garis bawah bukan tabel', () => {
  const rules = [...grid([60, 535], [80, 400]), [72, 121, 144, 121]];
  assert.deepEqual(P.pdfBlocks([page([at(72, 118, 'Perhatikan'), at(72, 146, 'Lepas kabel dulu.')], rules)]).map((b) => b.type), ['para', 'para']);
});

test('nomor halaman serta kepala dan kaki yang berulang dibuang; paragraf menyambung melewati halaman', () => {
  const pages = ['Multimeter dipakai untuk mengukur tegangan, arus, dan', 'hambatan pada rangkaian listrik. Sakelar pilih menentukan', 'besaran yang diukur beserta batas ukurnya.'].map((s, i) => page([
    at(72, 40, 'SMK Tamansiswa Jetis'), at(72, 90, s), at(290, 810, 'Halaman ' + (i + 1)), at(500, 810, String(i + 1)),
  ]));
  assert.deepEqual(P.pdfBlocks(pages), [{ type: 'para', text: LONG }]);
});

test('halaman tanpa teks tidak menghasilkan apa pun', () => {
  assert.deepEqual(P.pdfBlocks([page([], grid([0, 595], [0, 842]))]), []);
});

/* ---------- Berkas PDF sungguhan lewat pdf.js ---------- */

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { file } = require('./office.js');

function pdf(streams, trailer = '') {
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count ' + streams.length + ' /Kids [' + streams.map((s, i) => 5 + 2 * i + ' 0 R').join(' ') + '] >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
  streams.forEach((s, i) => objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (6 + 2 * i) + ' 0 R >>', '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream'));
  let out = '%PDF-1.4\n';
  const at = objects.map((body, i) => { const here = out.length; out += i + 1 + ' 0 obj\n' + body + '\nendobj\n'; return here; });
  const xref = out.length;
  out += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n' + at.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('');
  return Buffer.from(out + 'trailer << /Size ' + (objects.length + 1) + ' /Root 1 0 R ' + trailer + ' >>\nstartxref\n' + xref + '\n%%EOF', 'latin1');
}
const say = (x, y, s, font = 'F1') => 'BT /' + font + ' 12 Tf ' + x + ' ' + y + ' Td (' + s + ') Tj ET\n';
const read = (data, onPage) => {
  if (!globalThis.pdfjsLib) {
    // Di Node, pdf.js memperingatkan bahwa ia tidak bisa menggambar. Pembaca ini memang tidak menggambar.
    const warn = console.warn;
    console.warn = () => {};
    try { vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../js/vendor/pdf.min.js'), 'utf8')); } finally { console.warn = warn; }
  }
  return P.readFile(file('modul.pdf', data), onPage).then((r) => r.blocks);
};

test('berkas PDF: teks, huruf tebal, dan tabel dari garis maupun kotak terbaca', async () => {
  const seen = [];
  const blocks = await read(pdf([
    say(72, 760, 'Tujuan Pembelajaran', 'F2') + say(72, 740, 'Murid mampu mengukur arus.')
      + 'q 1 0 0 1 72 600 cm 0 0 300 60 re S 150 0 m 150 60 l S 0 30 m 300 30 l S Q\n' // garis yang digeser
      + say(80, 640, 'TP') + say(230, 640, 'KKTP') + say(80, 610, 'Mengukur arus') + say(230, 610, 'Tepat'),
    '72 700 200 6 re 72 670 200 0.5 re 72 670 0.5 30 re 172 670 0.5 30 re 272 670 0.5 30 re f\n' // garis yang diisi, cara Word; tepi atasnya tebal
      + say(80, 680, 'Alat') + say(180, 680, 'Multimeter'),
  ]), (n, all) => seen.push(n + '/' + all));
  assert.deepEqual(blocks, [
    { type: 'para', text: 'Tujuan Pembelajaran', bold: true }, { type: 'para', text: 'Murid mampu mengukur arus.' },
    { type: 'table', rows: [['TP', 'KKTP'], ['Mengukur arus', 'Tepat']] },
    { type: 'table', rows: [['Alat', 'Multimeter']] },
  ]);
  assert.deepEqual(seen, ['1/2', '2/2']);
});

test('PDF hasil pindai, berkata sandi, atau rusak memberi pesan yang jelas', async () => {
  await assert.rejects(read(pdf(['q 595 0 0 842 0 0 cm Q'])), /tidak berisi teks/);
  await assert.rejects(read(pdf([say(72, 700, 'x')], '/ID [<00> <00>] /Encrypt << /Filter /Standard /V 1 /R 2 /P -4 /O <' + '11'.repeat(32) + '> /U <' + '22'.repeat(32) + '> >>')), /kata sandi/);
  await assert.rejects(read(Buffer.from('%PDF-1.7\nbukan pdf')), /rusak/);
});
