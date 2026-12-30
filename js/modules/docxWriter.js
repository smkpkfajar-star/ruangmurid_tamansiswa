// Menulis berkas Word (.docx) langsung di browser: beberapa berkas XML di dalam ZIP tanpa kompresi. Tidak perlu pustaka luar atau internet.
(function (P) {
  var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  var REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var PKG = 'http://schemas.openxmlformats.org/package/2006/';
  var MARGIN = 1134; // 2 cm dalam twip
  var CELL = 100; // jarak isi ke garis sel, twip
  var EMU = 635; // 1 twip
  var HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

  /* ---------- Byte ---------- */

  P.dataBytes = function (url) {
    return Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), function (ch) { return ch.charCodeAt(0); });
  };

  // Ukuran piksel dari kepala berkas PNG atau JPEG; null jika bukan keduanya.
  P.imageSize = function (b) {
    function be(at) { return b[at] * 256 + b[at + 1]; }
    if (b[0] === 0x89 && b[1] === 0x50) return { type: 'png', width: be(16) * 65536 + be(18), height: be(20) * 65536 + be(22) };
    if (b[0] !== 0xFF || b[1] !== 0xD8) return null;
    for (var at = 2; at + 9 < b.length && b[at] === 0xFF; at += 2 + be(at + 2)) {
      var mark = b[at + 1];
      // SOF0-SOF15, kecuali DHT, JPG, dan DAC yang nomornya di sela itu.
      if (mark >= 0xC0 && mark <= 0xCF && mark !== 0xC4 && mark !== 0xC8 && mark !== 0xCC) return { type: 'jpeg', width: be(at + 7), height: be(at + 5) };
    }
    return null;
  };

  var CRC = [];
  for (var n = 0; n < 256; n += 1) {
    var c = n;
    for (var k = 0; k < 8; k += 1) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    CRC.push(c >>> 0);
  }
  function crc32(bytes) {
    var sum = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i += 1) sum = CRC[(sum ^ bytes[i]) & 255] ^ (sum >>> 8);
    return (sum ^ 0xFFFFFFFF) >>> 0;
  }

  // files = [{ name, data }]
  function zip(files) {
    var parts = [];
    var central = [];
    var offset = 0;
    function record(size, fields) {
      var view = new DataView(new ArrayBuffer(size));
      fields.forEach(function (f) { if (f[2] === 2) view.setUint16(f[0], f[1], true); else view.setUint32(f[0], f[1], true); });
      return new Uint8Array(view.buffer);
    }
    files.forEach(function (f) {
      var name = new TextEncoder().encode(f.name);
      var crc = crc32(f.data);
      var size = f.data.length;
      // 33 = 1 Januari 1980, tanggal terkecil yang sah.
      parts.push(record(30, [[0, 0x04034b50, 4], [4, 20, 2], [12, 33, 2], [14, crc, 4], [18, size, 4], [22, size, 4], [26, name.length, 2]]), name, f.data);
      central.push(record(46, [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [14, 33, 2], [16, crc, 4], [20, size, 4], [24, size, 4], [28, name.length, 2], [42, offset, 4]]), name);
      offset += 30 + name.length + size;
    });
    var length = central.reduce(function (sum, x) { return sum + x.length; }, 0);
    var all = parts.concat(central, record(22, [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, length, 4], [16, offset, 4]]));
    var out = new Uint8Array(offset + length + 22);
    var at = 0;
    all.forEach(function (x) { out.set(x, at); at += x.length; });
    return out;
  }

  /* ---------- Paragraf dan tabel ---------- */

  // Karakter kendali tidak sah di XML; satu saja membuat Word menolak seluruh berkas.
  function esc(s) { return P.format.escapeHtml(String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')); }
  function run(text, bold, extra) {
    var props = (bold ? '<w:b/>' : '') + (extra || '');
    return '<w:r>' + (props ? '<w:rPr>' + props + '</w:rPr>' : '') + String(text).split('\n').map(function (l) { return '<w:t xml:space="preserve">' + esc(l) + '</w:t>'; }).join('<w:br/>') + '</w:r>';
  }
  function para(style, content, extra) { return '<w:p><w:pPr><w:pStyle w:val="' + style + '"/>' + (extra || '') + '</w:pPr>' + content + '</w:p>'; }

  var STYLES = HEAD + '<w:styles xmlns:w="' + W + '"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' + [
    // id, nama, paragraf, huruf
    ['Title', 'Title', '<w:keepNext/><w:spacing w:before="0" w:after="60"/><w:jc w:val="center"/>', '<w:b/><w:sz w:val="32"/><w:szCs w:val="32"/>'],
    ['Subtitle', 'Subtitle', '<w:spacing w:before="0" w:after="240"/><w:jc w:val="center"/>', '<w:sz w:val="26"/><w:szCs w:val="26"/>'],
    ['Heading1', 'heading 1', '<w:keepNext/><w:keepLines/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="26"/><w:szCs w:val="26"/>'],
    ['Heading2', 'heading 2', '<w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/>', '<w:b/>'],
    ['IsiTabel', 'Isi Tabel', '<w:spacing w:before="0" w:after="60" w:line="252" w:lineRule="auto"/>', '<w:sz w:val="20"/><w:szCs w:val="20"/>'],
    ['Footer', 'footer', '<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/>', '<w:sz w:val="18"/><w:szCs w:val="18"/>'],
  ].map(function (s) {
    return '<w:style w:type="paragraph" w:styleId="' + s[0] + '"' + (s[0] === 'IsiTabel' ? ' w:customStyle="1"' : '') + '><w:name w:val="' + s[1] + '"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr>' + s[2] + '</w:pPr><w:rPr>' + s[3] + '</w:rPr></w:style>';
  }).join('') + '</w:styles>';

  // options: paper, title, author, flow { src } = gambar bagan PNG.
  P.docxBytes = function (doc, options) {
    var papers = P.designData.papers;
    var paper = Object.prototype.hasOwnProperty.call(papers, options.paper) ? papers[options.paper] : papers.A4;
    var room = paper.width - 2 * MARGIN;
    var media = []; // { src, name, data, size }
    var pictures = 0;

    function picture(src, alt, width, height) {
      var item = media.filter(function (m) { return m.src === src; })[0];
      if (!item) {
        var data = P.dataBytes(src);
        var size = P.imageSize(data);
        if (!size || !size.width || !size.height) return '';
        item = { src: src, data: data, size: size, name: 'media/gambar' + (media.length + 1) + '.' + size.type };
        media.push(item);
      }
      var scale = Math.min(width / item.size.width, height / item.size.height) * EMU;
      var cx = Math.round(item.size.width * scale);
      var cy = Math.round(item.size.height * scale);
      pictures += 1;
      return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + pictures + '" name="Gambar ' + pictures + '" descr="' + esc(alt) + '"/>' +
        '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
        '<pic:nvPicPr><pic:cNvPr id="' + pictures + '" name="Gambar ' + pictures + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="gambar' + (media.indexOf(item) + 1) + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
        '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    }

    function cell(input, width, table, isHead, keepNext) {
      var x = typeof input === 'string' ? { text: input } : input;
      var bold = isHead || x.head;
      var center = x.on || (isHead && !table.keep);
      var props = (keepNext ? '<w:keepNext/>' : '') + (center ? '<w:jc w:val="center"/>' : '');
      function p(content) { return para('IsiTabel', content, props); }
      var body = (x.title ? p(run(x.title, true)) : '') +
        (x.image ? p(picture(x.image, x.alt, width - 2 * CELL, 3600)) : '') +
        (x.text ? p(run(x.text, bold, x.empty ? '<w:color w:val="9A3412"/>' : '')) : '') +
        (x.lines || []).map(function (l) { return p((l[0] ? run(l[0] + ': ', true) : '') + run(l[1])); }).join('') +
        (x.note ? p(run(x.note, false, '<w:color w:val="595959"/><w:sz w:val="18"/><w:szCs w:val="18"/>')) : '');
      return '<w:tc><w:tcPr><w:tcW w:w="' + width + '" w:type="dxa"/>' + (x.span ? '<w:gridSpan w:val="' + x.span + '"/>' : '') + (bold ? '<w:shd w:val="clear" w:color="auto" w:fill="EFEFEF"/>' : '') +
        // Kolom minggu terlalu sempit untuk jarak tepi; angka "10" akan patah menjadi dua baris.
        (width < 500 ? '<w:tcMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tcMar>' : '') + '</w:tcPr>' + (body || p('')) + '</w:tc>';
    }

    function tableXml(t) {
      var sum = t.widths.reduce(function (a, b) { return a + b; }, 0);
      var edges = [0];
      var total = 0;
      t.widths.forEach(function (w) { total += w; edges.push(Math.round(room * total / sum)); });
      function row(cells, isHead, first) {
        var at = 0;
        return '<w:tr><w:trPr><w:cantSplit/>' + (isHead ? '<w:tblHeader/>' : '') + '</w:trPr>' + cells.map(function (x) {
          var from = at;
          at += x.span || 1;
          return cell(x, edges[at] - edges[from], t, isHead, t.keep && first);
        }).join('') + '</w:tr>';
      }
      var line = t.plain ? 'w:val="nil"' : 'w:val="single" w:sz="4" w:space="0" w:color="808080"';
      return '<w:tbl><w:tblPr><w:tblW w:w="' + room + '" w:type="dxa"/><w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (e) { return '<w:' + e + ' ' + line + '/>'; }).join('') + '</w:tblBorders><w:tblLayout w:type="fixed"/>' +
        '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="' + CELL + '" w:type="dxa"/><w:bottom w:w="20" w:type="dxa"/><w:right w:w="' + CELL + '" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
        '<w:tblGrid>' + t.widths.map(function (w, i) { return '<w:gridCol w:w="' + (edges[i + 1] - edges[i]) + '"/>'; }).join('') + '</w:tblGrid>' +
        (t.head ? row(t.head, true) : '') + t.rows.map(function (r, i) { return row(r, false, i === 0); }).join('') + '</w:tbl>' +
        // Tanpa paragraf di sela, Word menyatukan dua tabel yang berurutan.
        '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="200" w:lineRule="exact"/></w:pPr></w:p>';
    }

    var body = doc.map(function (part) {
      return part.blocks.map(function (b) {
        if (b.title) return para('Title', run(b.title)) + (b.sub ? para('Subtitle', run(b.sub)) : '');
        if (b.heading) return para('Heading1', run(b.heading));
        if (b.sub) return para('Heading2', run(b.sub));
        if (b.table) return tableXml(b.table);
        if (b.flow) return options.flow ? para('Normal', picture(options.flow.src, 'Bagan alur media', room, paper.height - 2 * MARGIN - 2600), '<w:jc w:val="center"/>') : '';
        return b.text.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
          var lead = P.leadOf(l);
          return para('Normal', (lead[0] ? run(lead[0], true) : '') + run(lead[1]));
        }).join('');
      }).join('');
    }).join('');

    var files = {
      'word/document.xml': '<w:document xmlns:w="' + W + '" xmlns:r="' + REL + '" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>' + body +
        '<w:sectPr><w:footerReference w:type="default" r:id="kaki"/><w:pgSz w:w="' + paper.width + '" w:h="' + paper.height + '"/><w:pgMar w:top="' + MARGIN + '" w:right="' + MARGIN + '" w:bottom="' + MARGIN + '" w:left="' + MARGIN + '" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>',
      'word/footer1.xml': '<w:ftr xmlns:w="' + W + '">' + para('Footer', run('Halaman ') + '<w:fldSimple w:instr="PAGE">' + run('1') + '</w:fldSimple>' + run(' dari ') + '<w:fldSimple w:instr="NUMPAGES">' + run('1') + '</w:fldSimple>') + '</w:ftr>',
      // Tanpa ini Word membukanya dalam "Mode Kompatibilitas".
      'word/settings.xml': '<w:settings xmlns:w="' + W + '"><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>',
      'word/_rels/document.xml.rels': '<Relationships xmlns="' + PKG + 'relationships">' + [['gaya', 'styles', 'styles.xml'], ['setelan', 'settings', 'settings.xml'], ['kaki', 'footer', 'footer1.xml']]
        .concat(media.map(function (m, i) { return ['gambar' + (i + 1), 'image', m.name]; }))
        .map(function (r) { return '<Relationship Id="' + r[0] + '" Type="' + REL + '/' + r[1] + '" Target="' + r[2] + '"/>'; }).join('') + '</Relationships>',
      'docProps/core.xml': '<cp:coreProperties xmlns:cp="' + PKG + 'metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<dc:title>' + esc(options.title) + '</dc:title><dc:creator>' + esc(options.author) + '</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + new Date().toISOString().slice(0, 19) + 'Z</dcterms:created></cp:coreProperties>',
      '_rels/.rels': '<Relationships xmlns="' + PKG + 'relationships"><Relationship Id="dokumen" Type="' + REL + '/officeDocument" Target="word/document.xml"/><Relationship Id="sifat" Type="' + PKG + 'relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>',
    };
    var types = '<Types xmlns="' + PKG + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>' +
      [['word/document.xml', 'wordprocessingml.document.main'], ['word/styles.xml', 'wordprocessingml.styles'], ['word/settings.xml', 'wordprocessingml.settings'], ['word/footer1.xml', 'wordprocessingml.footer']]
        .map(function (t) { return '<Override PartName="/' + t[0] + '" ContentType="application/vnd.openxmlformats-officedocument.' + t[1] + '+xml"/>'; }).join('') +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var text = new TextEncoder();
    return zip([{ name: '[Content_Types].xml', data: text.encode(HEAD + types) }, { name: 'word/styles.xml', data: text.encode(STYLES) }]
      .concat(Object.keys(files).map(function (name) { return { name: name, data: text.encode(HEAD + files[name]) }; }))
      .concat(media.map(function (m) { return { name: 'word/' + m.name, data: m.data }; })));
  };
})(window.Portal = window.Portal || {});
