// Pembaca berkas guru: Word, PowerPoint, Excel, dan teks menjadi daftar blok yang sama bentuknya.
const test = require('node:test');
const assert = require('node:assert/strict');
const { P } = require('./load.js');
const { zip, xml, para, table, docx, file } = require('./office.js');

const read = (name, data) => P.readFile(file(name, data)).then((r) => r.blocks);
const plain = (blocks) => blocks.map((b) => (b.type === 'table' ? b.rows : (b.type === 'heading' ? '# ' : b.list ? '- ' : '') + b.text));

test('Word: judul, paragraf, daftar, entitas, dan baris baru', async () => {
  const blocks = await read('modul.docx', docx([
    para({ style: 'Judul2', text: 'Uraian Materi' }), para('Arus & tegangan < 5 V\nbaris kedua'), para({ list: true, text: 'Ukur arus' }), para('   '), para('\uf0b7 Rakit'),
  ]));
  assert.deepEqual(plain(blocks), ['# Uraian Materi', 'Arus & tegangan < 5 V\nbaris kedua', '- Ukur arus', '• Rakit']);
});

test('Word: sel gabungan mendatar dan menurun terisi di setiap kotaknya', async () => {
  const [rows] = plain(await read('atp.docx', docx([table([
    [{ text: 'ELEMEN' }, { text: 'TUJUAN', span: 2 }],
    [{ text: 'Mengamati', merge: 'restart' }, '1.1', 'Menyebutkan'],
    [{ merge: 'continue' }, '1.2', 'Menjelaskan\nMembandingkan'],
  ])])));
  assert.deepEqual(rows, [['ELEMEN', 'TUJUAN', 'TUJUAN'], ['Mengamati', '1.1', 'Menyebutkan'], ['Mengamati', '1.2', 'Menjelaskan\nMembandingkan']]);
});

test('Word: kotak teks dibaca sekali, teks yang dihapus lewat Lacak Perubahan dilewati', async () => {
  const box = (t) => '<w:txbxContent>' + para(t) + '</w:txbxContent>';
  const blocks = await read('sampul.docx', docx([
    '<w:p><w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing>' + box('Fase : E') + '</w:drawing></mc:Choice><mc:Fallback><w:pict>' + box('Fase : E') + '</w:pict></mc:Fallback></mc:AlternateContent></w:r></w:p>',
    '<w:p><w:del><w:r><w:delText>lama</w:delText></w:r></w:del><w:ins><w:r><w:t>baru</w:t></w:r></w:ins></w:p>',
  ]));
  assert.deepEqual(plain(blocks), ['Fase : E', 'baru']);
});

test('Word: butir di dalam sel ditandai, tabel di dalam sel menjadi tabel sendiri', async () => {
  const cell = (body) => '<w:tc><w:tcPr/>' + body + '</w:tc>';
  const blocks = await read('modul.docx', docx(['<w:tbl><w:tr>' + cell(para('KKTP')) + cell(para({ list: true, text: 'Tepat' }) + table([['Skor', 'Arti'], ['4', 'Mahir']]) + para('Selesai')) + '</w:tr></w:tbl>']));
  assert.deepEqual(plain(blocks), [[['KKTP', '- Tepat\nSelesai']], [['Skor', 'Arti'], ['4', 'Mahir']]]);
});

test('Word: rumus ditulis mendatar supaya pangkat dan pecahan tidak hilang', async () => {
  const t = (s) => '<m:r><m:t>' + s + '</m:t></m:r>';
  const blocks = await read('rumus.docx', docx(['<w:p><w:r><w:t xml:space="preserve">Luas: </w:t></w:r><m:oMath>' +
    '<m:sSup><m:e>' + t('x') + '</m:e><m:sup>' + t('2') + '</m:sup></m:sSup>' + t('+') +
    '<m:f><m:num>' + t('a+b') + '</m:num><m:den>' + t('2') + '</m:den></m:f>' + t('=') +
    '<m:rad><m:deg/><m:e>' + t('c') + '</m:e></m:rad></m:oMath></w:p>']));
  assert.deepEqual(plain(blocks), ['Luas: x^2+(a+b)/(2)=√(c)']);
});

test('Word: daftar isi, teks pindahan, dan format lama dilewati; paragraf tebal ditandai', async () => {
  const styles = '<w:style w:styleId="TOC1"><w:name w:val="toc 1"/></w:style><w:style w:styleId="Heading1"><w:name w:val="heading 1"/></w:style>' +
    '<w:style w:styleId="BabSaya"><w:name w:val="Bab Saya"/><w:basedOn w:val="Heading1"/></w:style>';
  const bold = (t, val) => '<w:p><w:pPr><w:rPr><w:b/></w:rPr></w:pPr><w:r><w:rPr><w:b' + val + '/></w:rPr><w:t>' + t + '</w:t></w:r></w:p>';
  const blocks = await read('modul.docx', docx([
    para({ style: 'TOC1', text: 'Uraian Materi 5' }), para({ style: 'BabSaya', text: 'Bab 1' }),
    '<w:p><w:pPr><w:pPrChange><w:pPr><w:pStyle w:val="Heading1"/></w:pPr></w:pPrChange></w:pPr><w:moveFrom><w:r><w:t>pindah</w:t></w:r></w:moveFrom><w:r><w:t>tetap</w:t></w:r></w:p>',
    bold('URAIAN MATERI', ''), bold('biasa', ' w:val="0"'),
  ], styles));
  assert.deepEqual(plain(blocks), ['# Bab 1', 'tetap', 'URAIAN MATERI', 'biasa']);
  assert.deepEqual(blocks.map((b) => !!b.bold), [false, false, true, false]);
});

test('PowerPoint: salindia dibaca menurut urutan tayang, judulnya menjadi judul bagian', async () => {
  const slide = (title, items) => xml('<p:sld><p:cSld><p:spTree>' +
    '<p:sp><p:nvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr><p:txBody>' + items.map((t) => '<a:p><a:r><a:t>' + t + '</a:t></a:r></a:p>').join('') + '</p:txBody></p:sp>' +
    '<p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>' + title + '</a:t></a:r></a:p></p:txBody></p:sp>' +
    '</p:spTree></p:cSld></p:sld>');
  const blocks = await read('materi.pptx', zip({
    'ppt/presentation.xml': xml('<p:presentation><p:sldIdLst><p:sldId id="256" r:id="rId9"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst></p:presentation>'),
    'ppt/_rels/presentation.xml.rels': xml('<Relationships><Relationship Id="rId2" Target="slides/slide1.xml"/><Relationship Target="slides/slide2.xml" Id="rId9"/></Relationships>'),
    'ppt/slides/slide1.xml': slide('Jenis Surat', ['Surat dinas']),
    'ppt/slides/slide2.xml': slide('Pengertian Surat', ['Surat adalah alat komunikasi tertulis', 'Bersifat resmi']),
  }));
  assert.deepEqual(plain(blocks), ['# Pengertian Surat', '- Surat adalah alat komunikasi tertulis', '- Bersifat resmi', '# Jenis Surat', '- Surat dinas']);
});

test('Excel: nama lembar, teks bersama, angka, dan sel gabungan', async () => {
  const blocks = await read('atp.xlsx', zip({
    'xl/workbook.xml': xml('<workbook><sheets><sheet name="ATP Kelas X" sheetId="1" r:id="rId1"/></sheets></workbook>'),
    'xl/_rels/workbook.xml.rels': xml('<Relationships><Relationship Id="rId1" Target="/xl/worksheets/sheet1.xml"/></Relationships>'),
    'xl/sharedStrings.xml': xml('<sst><si><t>Elemen</t></si><si><r><t>Tujuan </t></r><r><t>Pembelajaran</t></r></si><si><t>Mengamati</t></si></sst>'),
    'xl/worksheets/sheet1.xml': xml('<worksheet><sheetData>' +
      '<row r="2"><c r="B2" t="s"><v>0</v></c><c r="C2" t="s"><v>1</v></c><c r="D2" t="inlineStr"><is><t>JP</t></is></c></row>' +
      '<row r="3"><c r="B3" t="s"><v>2</v></c><c r="C3" t="str"><f>1</f><v>Menyebutkan alat</v></c><c r="D3"><v>4</v></c></row>' +
      '<row r="4"><c r="C4" t="inlineStr"><is><t>Memilih alat</t></is></c><c r="D4"><v>2</v></c></row>' +
      '</sheetData><mergeCells><mergeCell ref="B3:B4"/></mergeCells></worksheet>'),
  }));
  assert.deepEqual(plain(blocks), ['# ATP Kelas X', [['Elemen', 'Tujuan Pembelajaran', 'JP'], ['Mengamati', 'Menyebutkan alat', '4'], ['Mengamati', 'Memilih alat', '2']]]);
});

test('Excel: lembar tersembunyi dilewati, awalan nama tag dari pembuat lain diterima', async () => {
  const sheet = (v) => xml('<x:worksheet><x:sheetData><x:row><x:c><x:v>' + v + '</x:v></x:c></x:row></x:sheetData></x:worksheet>');
  const blocks = await read('nilai.xlsx', zip({
    'xl/workbook.xml': xml('<x:workbook><x:sheets><x:sheet name="Rahasia" state="hidden" r:id="a"/><x:sheet name="Tampil" r:id="b"/></x:sheets></x:workbook>'),
    'xl/_rels/workbook.xml.rels': xml('<Relationships><Relationship Id="a" Target="worksheets/a.xml"/><Relationship Id="b" Target="worksheets/b.xml"/></Relationships>'),
    'xl/worksheets/a.xml': sheet('1'), 'xl/worksheets/b.xml': sheet('0.30000000000000004'),
  }));
  assert.deepEqual(plain(blocks), ['# Tampil', [['0.3']]]);
});

test('teks: tabel dan huruf tebal Markdown', async () => {
  const blocks = await read('atp.md', '**Fase:** E\n\n| No | TP |\n|----|:---|\n| 1 | Mengukur arus |\n\n---\nSelesai\n');
  assert.deepEqual(plain(blocks), ['Fase: E', [['No', 'TP'], ['1', 'Mengukur arus']], 'Selesai']);
});

test('teks: judul dan daftar Markdown, serta CSV dengan pemisah titik koma dan tanda kutip', async () => {
  assert.deepEqual(plain(await read('catatan.md', '# Surat Masuk\r\n\r\nSurat dicatat.\r\n- Terima\r\n2. Sortir\r\n')), ['# Surat Masuk', 'Surat dicatat.', '- Terima', '- 2. Sortir']);
  assert.deepEqual(plain(await read('atp.csv', 'No;TP\r\n1;"Mengukur ""arus""; tegangan"\r\n')), [[['No', 'TP'], ['1', 'Mengukur "arus"; tegangan']]]);
  assert.deepEqual(plain(await read('lama.txt', Buffer.from('Caf\xe9', 'latin1'))), ['Café'], 'teks ANSI Windows');
});

test('berkas yang tidak bisa dibaca memberi pesan yang menyebut jalan keluarnya', async () => {
  const cases = [
    ['lama.doc', Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), /\.docx/],
    ['terkunci.docx', Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), /kata sandi/],
    ['rusak.docx', Buffer.from('PK\x03\x04 bukan zip', 'latin1'), /rusak/],
    ['potong.docx', docx([para('Isi')]).subarray(0, 200), /rusak/],
    ['foto.jpg', Buffer.from([0xff, 0xd8, 0xff]), /Word, PowerPoint, Excel, PDF, atau teks/],
    ['kosong.txt', '   \n', /tidak berisi teks/],
    ['arsip.docx', zip({ 'catatan.txt': 'x' }), /Word, PowerPoint, Excel, PDF, atau teks/],
  ];
  for (const [name, data, message] of cases) await assert.rejects(read(name, data), message, name);
  await assert.rejects(P.readFile({ name: 'besar.docx', size: 31 * 1024 * 1024 }), /30 MB/);
});

test('ZIP yang mengembang tak wajar dihentikan', async () => {
  const bomb = zip({ '[Content_Types].xml': ' '.repeat(10), 'word/styles.xml': 'x', 'word/document.xml': ' '.repeat(90 * 1024 * 1024) });
  await assert.rejects(read('bom.docx', bomb), /terlalu besar/);
});
