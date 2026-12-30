// Dokumen rancangan: pratinjau HTML dan berkas Word disusun dari daftar bagian yang sama.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { P, root } = require('./load.js');
const { unzip, file } = require('./office.js');

const agri = () => P.clonePreset('preset-misi-agripreneur');
const PNG = 'data:image/png;base64,' + 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const html = (c, format) => P.designDoc(c, format).map((s) => P.docHtml(s.blocks, { flow: '<svg id="bagan"></svg>' })).join('\n');
const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');

// Tag harus berpasangan dan teksnya hanya berisi karakter yang sah di XML; jika tidak, Word menolak berkasnya.
function wellFormed(xml, name) {
  const open = [];
  const body = xml.replace(/^<\?xml[^>]*\?>/, '');
  for (const m of body.matchAll(/<(\/?)([\w:]+)((?:\s+[\w:]+="[^"<]*")*)\s*(\/?)>|<|&(?!(?:amp|lt|gt|quot|#39|#\d+);)/g)) {
    assert.ok(m[2], name + ': tanda liar di ' + body.slice(m.index, m.index + 60));
    if (m[1]) assert.equal(open.pop(), m[2], name);
    else if (!m[4]) open.push(m[2]);
  }
  assert.deepEqual(open, [], name);
  assert.doesNotMatch(xml, /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/, name);
}

test('dokumen rancangan memuat bagian A sampai E dari isian yang sama', () => {
  const c = agri();
  c.design.extras = [{ label: 'Satuan Pendidikan', value: 'SMK Contoh' }, { label: '', value: '' }];
  c.flow.levels[0].goal = 'Murid mampu menyusun rencana usaha.';
  const doc = P.designDoc(c, 'rancangan');
  assert.deepEqual([...new Set(doc.map((s) => s.step))], ['identitas', 'deskripsi', 'flowchart', 'implementasi', 'storyboard']);
  assert.equal(new Set(doc.map((s) => s.id)).size, doc.length);
  const text = strip(html(c, 'rancangan'));
  ['A. Identitas Bahan Ajar', 'B. Deskripsi Umum', 'C. Alur Interaksi', 'D. Rencana Implementasi', 'E. Storyboard', 'Usaha Pertanian Terpadu', 'Fase E, SMK kelas X', 'Gim Edukasi (RPG 2D Top-Down)',
    'Satuan Pendidikan', 'SMK Contoh', 'Murid mampu menyusun rencana usaha.', 'Fath Fadhilah Wardiwira', 'Scene 4. Misi 2 — Rantai Pasok & Koperasi', 'Pak Wayan: "Halo!'].forEach((s) => assert.ok(text.includes(s), s));
  assert.ok(html(c, 'rancangan').includes('<svg id="bagan">'));
  assert.doesNotMatch(text, /undefined|null|NaN|\[object/);
});

test('isian wajib yang kosong ditandai, isian opsional yang kosong tidak ditulis', () => {
  const c = P.clonePreset('preset-kosong-simulasi-praktik');
  const text = strip(html(c, 'rancangan'));
  assert.match(text, /Judul Belum diisi/);
  assert.match(text, /Penyusun Belum diisi/);
  assert.doesNotMatch(text, /Elemen|Capaian pembelajaran/);
});

test('isian pengguna tidak pernah menjadi tag', () => {
  const c = agri();
  c.identity.title = '<img src=x onerror=alert(1)>';
  c.design.description = '<script>alert(1)</script>\nBaris & kedua';
  c.design.scenes = P.designOf(c).scenes;
  c.design.scenes[0].visual = '"><b>tebal</b>';
  ['rancangan', 'templat', 'atribut'].forEach((format) => assert.doesNotMatch(html(c, format), /<img src=x|<script|<b>tebal/));
  assert.ok(html(c, 'rancangan').includes('&lt;script&gt;'));
});

test('templat pelatihan memakai baris identitas dan empat kolom resminya', () => {
  const doc = P.designDoc(agri(), 'templat');
  const text = strip(html(agri(), 'templat'));
  ['Nama Kreator', 'Jenjang', 'Fase', 'Mata Pelajaran/Elemen/Bidang Keahlian/Muatan', 'Unit/Sub elemen/Program', 'Sub unit/Tema/Konsentrasi', 'Tipe Bahan Ajar'].forEach((s) => assert.ok(text.includes(s + ' : '), s));
  const table = doc.flatMap((s) => s.blocks).find((b) => b.table && b.table.head).table;
  assert.deepEqual(table.head, ['Scene', 'Visual', 'Audio', 'Interaktif']);
  assert.equal(table.rows.length, P.designOf(agri()).scenes.length);
});

test('atribut memuat judul, deskripsi, kreator, dan daftar sumber aset', () => {
  const c = agri();
  c.design.scenes = P.designOf(c).scenes;
  Object.assign(c.design.scenes[0], { image: PNG, imageSource: 'Buatan AI (Gemini)' });
  Object.assign(c.design.scenes[1], { image: PNG, imageSource: '' });
  const text = strip(html(c, 'atribut'));
  ['Misi Agripreneur', 'Fath Fadhilah Wardiwira', 'Gambar Scene 1 (Layar Judul) Buatan AI (Gemini)', 'Gambar Scene 2 (Prolog di Balai Desa) Belum diisi', 'Generate AI Google Gemini - Koi Pond Morning'].forEach((s) => assert.ok(text.includes(s), s));
});

test('jadwal: setiap minggu satu kolom, minggu di luar jumlahnya tidak dicetak', () => {
  const c = agri();
  c.design.weeks = '3';
  c.design.schedule = [{ activity: 'Uji coba', weeks: [2, 9] }];
  const table = P.designDoc(c, 'rancangan').flatMap((s) => s.blocks).find((b) => b.table && b.table.head && b.table.head[1] === 'Kegiatan').table;
  assert.deepEqual(table.head, ['No', 'Kegiatan', '1', '2', '3']);
  assert.deepEqual(table.rows[0].map((x) => x.text || x), ['1', 'Uji coba', '', '✓', '']);
  assert.equal(table.widths.length, 5);
});

test('ukuran gambar dibaca dari berkasnya', () => {
  assert.deepEqual(P.imageSize(P.dataBytes(PNG)), { type: 'png', width: 2, height: 1 });
  const jpg = fs.readdirSync(path.join(root, 'assets/thumbnails')).find((f) => /\.jpe?g$/.test(f));
  assert.deepEqual(P.imageSize(new Uint8Array(fs.readFileSync(path.join(root, 'assets/thumbnails', jpg)))), { type: 'jpeg', width: 840, height: 472 });
  assert.equal(P.imageSize(new Uint8Array([1, 2, 3])), null);
});

test('Word: berkasnya sah, isinya sama dengan pratinjau, dan bisa dibaca kembali', async () => {
  const c = agri();
  c.identity.title = 'Uji \u0001 & <tanda> "kutip"';
  c.design.scenes = P.designOf(c).scenes;
  c.design.scenes[0].image = PNG;
  c.design.scenes[2].image = PNG;
  for (const format of ['rancangan', 'templat', 'atribut']) {
    const bytes = P.docxBytes(P.designDoc(c, format), { paper: 'A4', title: c.identity.title, author: 'Guru', flow: { src: PNG } });
    const parts = unzip(bytes);
    ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml', 'word/settings.xml', 'word/_rels/document.xml.rels', 'word/footer1.xml', 'docProps/core.xml'].forEach((n) => assert.ok(parts[n], format + ': ' + n));
    Object.entries(parts).filter(([n]) => /\.(xml|rels)$/.test(n)).forEach(([n, data]) => wellFormed(data.toString('utf8'), format + ' ' + n));
    const xml = parts['word/document.xml'].toString('utf8');
    const rels = parts['word/_rels/document.xml.rels'].toString('utf8');
    [...xml.matchAll(/r:(?:embed|id)="([^"]+)"/g)].forEach((m) => {
      const target = new RegExp('Id="' + m[1] + '"[^>]*Target="([^"]+)"').exec(rels);
      assert.ok(target && parts['word/' + target[1]], format + ': gambar ' + m[1]);
    });
    const ids = [...xml.matchAll(/<wp:docPr id="(\d+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    if (format === 'rancangan') assert.equal(ids.length, 3, 'dua scene dan satu bagan');
    const read = await P.readFile(file('hasil.docx', bytes));
    const text = read.blocks.map((b) => (b.type === 'table' ? b.rows.map((r) => r.join(' ')).join(' ') : b.text)).join(' ').replace(/\s+/g, ' ');
    assert.ok(text.includes('Uji & <tanda> "kutip"'), format);
    if (format !== 'atribut') P.designOf(c).scenes.forEach((s) => assert.ok(text.includes(s.title), format + ': ' + s.title));
  }
});

test('Word: ukuran kertas, lebar tabel, dan proporsi gambar', () => {
  const xmlOf = (paper) => unzip(P.docxBytes(P.designDoc(agri(), 'rancangan'), { paper, title: 'x', author: 'y', flow: { src: PNG } }))['word/document.xml'].toString('utf8');
  Object.entries(P.designData.papers).forEach(([id, p]) => {
    const xml = xmlOf(id);
    assert.ok(xml.includes('<w:pgSz w:w="' + p.width + '" w:h="' + p.height + '"/>'), id);
    const margin = Number(/w:left="(\d+)"/.exec(xml)[1]);
    [...xml.matchAll(/<w:tblGrid>(.*?)<\/w:tblGrid>/g)].forEach((g) => {
      const sum = [...g[1].matchAll(/w:w="(\d+)"/g)].reduce((n, m) => n + Number(m[1]), 0);
      assert.equal(sum, p.width - 2 * margin, id);
    });
    const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(xml);
    assert.ok(Math.abs(ext[1] / ext[2] - 2) < 0.01, 'perbandingan 2:1 tetap');
    assert.ok(Number(ext[1]) <= (p.width - 2 * margin) * 635, 'tidak lebih lebar dari halaman');
  });
  assert.ok(xmlOf('tidak-ada').includes('w:w="11906"'), 'kertas asing kembali ke A4');
});

test('Word: angka minggu muat satu baris walau jadwalnya 18 minggu', () => {
  const c = agri();
  c.design.weeks = '18';
  const xml = unzip(P.docxBytes(P.designDoc(c, 'rancangan'), { paper: 'A4', title: 'x', author: 'y' }))['word/document.xml'].toString('utf8');
  const cells = [...xml.matchAll(/<w:tc>(.*?)<\/w:tc>/g)].map((m) => m[1]).filter((x) => />1\d<\/w:t>/.test(x));
  assert.equal(cells.length, 9);
  // "18" tebal 10 pt dalam Arial = 11,1 pt = 223 twip.
  cells.forEach((x) => assert.ok(Number(/<w:tcW w:w="(\d+)"/.exec(x)[1]) - (x.includes('<w:tcMar>') ? 0 : 200) >= 230, x.slice(0, 160)));
});

test('cetak: setiap tabel scene ditandai supaya tidak terbelah halaman', () => {
  const c = agri();
  assert.equal(html(c, 'rancangan').match(/class="paper-table keep"/g).length, P.designOf(c).scenes.length);
});

test('nama berkas mengikuti petunjuk pengumpulan, kode berkas ikut di depan', () => {
  const c = agri();
  assert.equal(P.docName(c, 'templat'), '1_storyboard.docx');
  assert.equal(P.docName(c, 'atribut'), '4_atribut.docx');
  assert.equal(P.docName(c, 'rancangan'), 'rancangan-misi-agripreneur-rpg-2d-desa-minamakmur.docx');
  c.design.fileCode = 'TSM 01/A';
  assert.equal(P.docName(c, 'templat'), 'TSM-01-A_1_storyboard.docx');
});
