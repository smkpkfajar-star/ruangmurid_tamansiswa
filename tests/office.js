// Membuat berkas Word, PowerPoint, dan Excel kecil di memori untuk bahan tes.
const zlib = require('node:zlib');

function zip(entries) {
  const locals = [];
  const central = [];
  let offset = 0;
  Object.entries(entries).forEach(([name, content], i) => {
    const raw = Buffer.from(content);
    const stored = i % 2 === 1; // sebagian tanpa kompresi, karena keduanya sah
    const data = stored ? raw : zlib.deflateRawSync(raw);
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0);
    head.writeUInt16LE(stored ? 0 : 8, 4);
    head.writeUInt32LE(zlib.crc32(raw), 10);
    head.writeUInt32LE(data.length, 14);
    head.writeUInt32LE(raw.length, 18);
    head.writeUInt16LE(Buffer.byteLength(name), 22);
    const local = Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), head, Buffer.from(name), data]);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    central.push(Buffer.concat([Buffer.from('PK\x01\x02\x14\x00', 'latin1'), head, tail, Buffer.from(name)]));
    locals.push(local);
    offset += local.length;
  });
  const dir = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.write('PK\x05\x06', 0, 'latin1');
  end.writeUInt16LE(central.length, 8);
  end.writeUInt16LE(central.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, dir, end]);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = (body) => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + body;

// Paragraf Word: teks biasa, atau { style, list, text }.
function para(p) {
  const o = typeof p === 'string' ? { text: p } : p;
  const props = (o.style ? '<w:pStyle w:val="' + o.style + '"/>' : '') + (o.list ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : '');
  return '<w:p>' + (props ? '<w:pPr>' + props + '</w:pPr>' : '') + '<w:r><w:t xml:space="preserve">' + esc(o.text).replace(/\n/g, '</w:t><w:br/><w:t>') + '</w:t></w:r></w:p>';
}
// Sel tabel: teks, atau { text, span, merge: 'restart' | 'continue' }.
function table(rows) {
  return '<w:tbl><w:tblPr/>' + rows.map((r) => '<w:tr>' + r.map((c) => {
    const o = typeof c === 'string' ? { text: c } : c;
    const props = (o.span ? '<w:gridSpan w:val="' + o.span + '"/>' : '') + (o.merge ? '<w:vMerge' + (o.merge === 'restart' ? ' w:val="restart"' : '') + '/>' : '');
    return '<w:tc><w:tcPr>' + props + '</w:tcPr>' + String(o.text || '').split('\n').map(para).join('') + '</w:tc>';
  }).join('') + '</w:tr>').join('') + '</w:tbl>';
}
function docx(body, styles) {
  return zip({
    '[Content_Types].xml': xml('<Types/>'),
    'word/document.xml': xml('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body.join('') + '</w:body></w:document>'),
    'word/styles.xml': xml('<w:styles>' + (styles || '<w:style w:type="paragraph" w:styleId="Judul2"><w:name w:val="heading 2"/></w:style>') + '</w:styles>'),
  });
}

// Isi berkas ZIP lewat direktori pusatnya: { nama: Buffer }. CRC ikut diperiksa seperti yang dilakukan Word.
function unzip(bytes) {
  const b = Buffer.from(bytes);
  const end = b.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  const out = {};
  let at = b.readUInt32LE(end + 16);
  for (let n = b.readUInt16LE(end + 10); n > 0; n -= 1) {
    const size = b.readUInt32LE(at + 20);
    const name = b.toString('utf8', at + 46, at + 46 + b.readUInt16LE(at + 28));
    const local = b.readUInt32LE(at + 42);
    const start = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const packed = b.subarray(start, start + size);
    out[name] = b.readUInt16LE(at + 10) ? zlib.inflateRawSync(packed) : packed;
    if (zlib.crc32(out[name]) !== b.readUInt32LE(at + 16)) throw new Error('CRC salah: ' + name);
    at += 46 + b.readUInt16LE(at + 28) + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32);
  }
  return out;
}

module.exports = { zip, unzip, xml, esc, para, table, docx, file: (name, data) => new File([data], name) };
