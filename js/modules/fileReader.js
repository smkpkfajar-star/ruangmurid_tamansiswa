// Membaca berkas mengajar (Word, PowerPoint, Excel, PDF, teks) menjadi daftar blok: judul, paragraf, dan tabel.
// Semuanya berjalan di browser guru. Berkasnya tidak dikirim ke mana pun.
(function (P) {
  var MAX_FILE = 30 * 1024 * 1024;
  var MAX_PART = 64 * 1024 * 1024; // isi satu bagian setelah dibuka, supaya ZIP jebakan tidak menghabiskan memori
  var UNSUPPORTED = 'Format ini belum didukung. Pakai berkas Word, PowerPoint, Excel, PDF, atau teks (.docx, .pptx, .xlsx, .pdf, .txt, .md, .csv).';

  // friendly = pesannya boleh langsung dibaca guru.
  function fail(message) { return Object.assign(new Error(message), { friendly: true }); }
  function last(list) { return list[list.length - 1]; }

  function tidy(s) {
    // \ue000-\uf8ff: simbol butir dari font Symbol dan Wingdings.
    return s.replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '').replace(/[\ue000-\uf8ff]/g, '•').replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ---------- ZIP dan XML ---------- */

  function openZip(bytes) {
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var end = bytes.length - 22;
    while (view.getUint32(end, true) !== 0x06054b50) end--; // habis sebelum ketemu = RangeError = berkas rusak
    var entries = new Map();
    var at = view.getUint32(end + 16, true);
    for (var left = view.getUint16(end + 10, true); left > 0; left--) {
      if (view.getUint32(at, true) !== 0x02014b50) throw new Error('daftar isi ZIP rusak');
      var nameSize = view.getUint16(at + 28, true);
      var name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameSize)).replace(/\\/g, '/');
      entries.set(name, { packed: view.getUint16(at + 10, true) === 8, size: view.getUint32(at + 20, true), at: view.getUint32(at + 42, true) });
      at += 46 + nameSize + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    }
    return {
      find: function (pattern) { return Array.from(entries.keys()).filter(function (n) { return pattern.test(n); })[0]; },
      text: function (name) {
        var e = entries.get(name);
        if (!e) return Promise.resolve('');
        var from = e.at + 30 + view.getUint16(e.at + 26, true) + view.getUint16(e.at + 28, true);
        var data = new Blob([bytes.subarray(from, from + e.size)]);
        return e.packed ? inflate(data) : data.text();
      },
    };
  }

  function inflate(data) {
    var stream;
    try { stream = new DecompressionStream('deflate-raw'); } catch (e) {
      throw fail('Browser ini terlalu lama untuk membuka berkas Office. Perbarui Chrome, Edge, atau Firefox, atau simpan berkasnya sebagai .txt.');
    }
    var reader = data.stream().pipeThrough(stream).getReader();
    var chunks = [];
    var total = 0;
    function next() {
      return reader.read().then(function (part) {
        if (part.done) return new Blob(chunks).text();
        total += part.value.length;
        if (total > MAX_PART) { reader.cancel(); throw fail('Isi berkas ini terlalu besar untuk dibuka di browser. Pecah menjadi beberapa berkas.'); }
        chunks.push(part.value);
        return next();
      });
    }
    return next();
  }

  function decode(s) {
    return s.replace(/&(?:#x([\da-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, function (all, hex, dec, name) {
      return name ? { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[name] : String.fromCodePoint(parseInt(hex || dec, hex ? 16 : 10));
    });
  }

  // Salinan untuk Word lama, teks yang sudah dipindahkan, dan format sebelum Lacak Perubahan tidak ikut dibaca.
  var SKIP = /^(mc:Fallback|w:moveFrom|w:\w+PrChange)$/;

  // XML dari aplikasi Office selalu rapi, jadi cukup dipecah menjadi tag dan teks tanpa DOM.
  function walk(xml, on) {
    var token = /<(\/?)([\w:.-]+)((?:[^<>"']|"[^"<]*"|'[^'<]*')*)>|<!\[CDATA\[([\s\S]*?)\]\]>|<[!?][^>]*>|([^<]+)/g;
    var skipping = '';
    var depth = 0;
    var m;
    function attr(key) {
      var found = new RegExp('(?:^|\\s)' + key + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')').exec(m[3]);
      return found ? decode(found[1] || found[2] || '') : '';
    }
    while ((m = token.exec(xml))) {
      var name = m[2];
      var closed = name && /\/$/.test(m[3]);
      if (!skipping && name && !m[1] && !closed && SKIP.test(name)) skipping = name;
      if (skipping) {
        if (name === skipping && !closed) depth += m[1] ? -1 : 1;
        if (!depth) skipping = '';
      } else if (name) {
        if (!m[1]) on.open(name, attr);
        if ((m[1] || closed) && on.close) on.close(name);
      } else if (on.text && (m[4] || m[5])) {
        on.text(m[5] ? decode(m[5]) : m[4]);
      }
    }
  }

  function mainPart(zip, pattern) {
    var path = zip.find(pattern);
    var folder = path.slice(0, path.lastIndexOf('/') + 1);
    return Promise.all([zip.text(path), zip.text(folder + '_rels/' + path.slice(folder.length) + '.rels')]).then(function (parts) {
      var targets = Object.create(null);
      walk(parts[1], { open: function (name, attr) {
        var target = attr('Target');
        targets[attr('Id')] = target[0] === '/' ? target.slice(1) : folder + target;
      } });
      return { xml: parts[0], targets: targets };
    });
  }

  // Rumus ditulis mendatar: x^2, (a+b)/(2), √(c).
  var OPEN = { 'w:tab': ' ', 'w:br': '\n', 'w:cr': '\n', 'a:br': '\n', 'w:noBreakHyphen': '-', 'm:num': '(', 'm:den': '/(', 'm:sup': '^(', 'm:sub': '_(', 'm:rad': '√(', 'm:deg': '[', 'm:d': '(' };
  var CLOSE = { 'm:num': ')', 'm:den': ')', 'm:sup': ')', 'm:sub': ')', 'm:rad': ')', 'm:deg': ']', 'm:d': ')' };
  function lineText(p) { return tidy(p.math ? p.text.replace(/√\(\[\]/g, '√(').replace(/([\^_])\((\w)\)/g, '$1$2') : p.text); }

  /* ---------- Word ---------- */

  function paragraphStyles(xml) {
    var styles = Object.create(null);
    var style = {};
    walk(xml, { open: function (name, attr) {
      if (name === 'w:style') styles[attr('w:styleId')] = style = { name: '' };
      else if (name === 'w:name') style.name = attr('w:val').toLowerCase();
      else if (name === 'w:basedOn') style.base = attr('w:val');
      else if (name === 'w:outlineLvl') style.outline = Number(attr('w:val')) < 9;
      else if (name === 'w:numPr') style.list = true;
    } });
    return function (id, test) {
      for (var hops = 0; hops < 10 && styles[id]; hops++, id = styles[id].base) if (test(styles[id])) return true;
      return false;
    };
  }
  function isHeading(s) { return s.outline || /^(heading|title|subtitle|judul)\b/.test(s.name); }
  function isList(s) { return s.list; }
  function isContents(s) { return /^toc \d/.test(s.name); }

  function wordBlocks(xml, stylesXml) {
    var style = paragraphStyles(stylesXml);
    var blocks = [];
    var holders = [blocks]; // badan dokumen, atau sel yang sedang diisi
    var tables = [];
    var paragraphs = [];
    var runs = [];
    var reading = false;

    walk(xml, {
      open: function (name, attr) {
        var p = last(paragraphs) || {};
        var t = last(tables);
        if (OPEN[name]) p.text += OPEN[name];
        if (name === 'w:t' || name === 'm:t') reading = true;
        else if (name === 'w:p') paragraphs.push({ text: '', bold: true });
        else if (name === 'w:pStyle') p.style = attr('w:val');
        else if (name === 'w:outlineLvl') p.heading = Number(attr('w:val')) < 9;
        else if (name === 'w:numPr') p.list = true;
        else if (name === 'w:numId') p.list = attr('w:val') !== '0';
        else if (name === 'm:oMath') p.math = true;
        else if (name === 'w:r') runs.push({ bold: false });
        else if (name === 'w:b' && runs.length) last(runs).bold = !/^(0|false|off)$/.test(attr('w:val'));
        else if (name === 'w:tbl') {
          // Tabel di dalam sel menjadi tabel sendiri setelah tabel luarnya.
          t = { type: 'table', rows: [] };
          tables.push(t);
          blocks.push(t);
        } else if (name === 'w:tr') t.rows.push([]);
        else if (name === 'w:gridBefore') while (last(t.rows).length < Math.min(attr('w:val'), 60)) last(t.rows).push('');
        else if (name === 'w:tc') { t.cell = { lines: [], span: 1 }; holders.push(t.cell.lines); }
        else if (name === 'w:gridSpan') t.cell.span = Math.min(Number(attr('w:val')) || 1, 60);
        else if (name === 'w:vMerge') t.cell.merged = attr('w:val') !== 'restart';
      },
      text: function (s) {
        var p = last(paragraphs);
        if (!reading || !p) return;
        p.text += s;
        if (s.trim() && !(runs.length && last(runs).bold)) p.bold = false;
      },
      close: function (name) {
        var t = last(tables);
        if (CLOSE[name] && paragraphs.length) last(paragraphs).text += CLOSE[name];
        if (name === 'w:t' || name === 'm:t') reading = false;
        else if (name === 'w:r') runs.pop();
        else if (name === 'w:tbl') { tables.pop(); delete t.cell; }
        else if (name === 'w:tc') {
          holders.pop();
          var row = last(t.rows);
          var above = t.rows[t.rows.length - 2] || [];
          var text = t.cell.merged ? above[row.length] || '' : t.cell.lines.map(function (b) { return (b.list ? '- ' : '') + b.text; }).join('\n');
          for (var i = 0; i < t.cell.span; i++) row.push(text);
        } else if (name === 'w:p') {
          var p = paragraphs.pop();
          var line = lineText(p);
          if (!line || style(p.style, isContents)) return;
          var block = { type: p.heading || style(p.style, isHeading) ? 'heading' : 'para', text: line };
          if (block.type === 'para' && (p.list === undefined ? style(p.style, isList) : p.list)) block.list = true;
          if (block.type === 'para' && p.bold) block.bold = true;
          last(holders).push(block);
        }
      },
    });
    return blocks;
  }

  /* ---------- PowerPoint ---------- */

  function slideBlocks(xml) {
    var blocks = [];
    var title = [];
    var role = '';
    var p = null;
    var rows;
    var cell = null;
    var copy;
    var reading = false;
    walk(xml, {
      open: function (name, attr) {
        if (p && OPEN[name]) p.text += OPEN[name];
        if (name === 'a:t' || name === 'm:t') reading = true;
        else if (name === 'p:sp') role = '';
        else if (name === 'p:ph') role = attr('type');
        else if (name === 'a:p') p = { text: '' };
        else if (name === 'm:oMath' && p) p.math = true;
        else if (name === 'a:tbl') blocks.push({ type: 'table', rows: (rows = []) });
        else if (name === 'a:tr') rows.push([]);
        else if (name === 'a:tc') { cell = []; copy = attr('hMerge') ? 'left' : attr('vMerge') ? 'above' : ''; }
      },
      text: function (s) { if (p && reading) p.text += s; },
      close: function (name) {
        if (p && CLOSE[name]) p.text += CLOSE[name];
        if (name === 'a:t' || name === 'm:t') reading = false;
        else if (name === 'p:sp') role = '';
        else if (name === 'a:p') {
          var line = lineText(p);
          p = null;
          if (!line) return;
          if (cell) cell.push(line);
          else if (role === 'title' || role === 'ctrTitle') title.push(line);
          else if (!/^(sldNum|dt|ftr)$/.test(role)) blocks.push({ type: 'para', text: line, list: true });
        } else if (name === 'a:tc') {
          var row = last(rows);
          row.push((copy === 'left' ? last(row) : copy === 'above' ? (rows[rows.length - 2] || [])[row.length] : cell.join('\n')) || '');
          cell = null;
        }
      },
    });
    return (title.length ? [{ type: 'heading', text: title.join(' ') }] : []).concat(blocks);
  }

  function pptx(zip, pattern) {
    return mainPart(zip, pattern).then(function (main) {
      var paths = [];
      walk(main.xml, { open: function (name, attr) { if (name === 'p:sldId') paths.push(main.targets[attr('r:id')]); } });
      return Promise.all(paths.map(zip.text));
    }).then(function (slides) { return slides.flatMap(slideBlocks); });
  }

  /* ---------- Excel ---------- */

  function local(name) { return name.replace(/^.*:/, ''); }
  function position(ref) {
    var m = /^([A-Z]+)(\d+)$/.exec(ref);
    return m && { c: m[1].split('').reduce(function (n, ch) { return n * 26 + ch.charCodeAt(0) - 64; }, 0), r: Number(m[2]) };
  }

  function sharedStrings(xml) {
    var list = [];
    var reading = false;
    var phonetic = false;
    walk(xml, {
      open: function (name) {
        name = local(name);
        if (name === 'si') list.push('');
        else if (name === 'rPh') phonetic = true;
        else if (name === 't') reading = !phonetic;
      },
      text: function (s) { if (reading) list[list.length - 1] += s; },
      close: function (name) {
        name = local(name);
        if (name === 't') reading = false;
        else if (name === 'rPh') phonetic = false;
      },
    });
    return list;
  }

  function cellValue(type, raw, shared) {
    if (type === 's') return tidy(shared[raw] || '');
    if (type === 'e') return '';
    if (type === 'b') return raw === '1' ? 'TRUE' : 'FALSE';
    return !type || type === 'n' ? raw && String(Number(Number(raw).toPrecision(12))) : tidy(raw);
  }

  function sheetRows(xml, shared) {
    var rows = new Map(); // nomor baris → Map nomor kolom → isi; hanya sel yang terisi
    var merges = [];
    var at = { r: 0, c: 0 };
    var type;
    var raw;
    var reading = false;
    walk(xml, {
      open: function (name, attr) {
        name = local(name);
        if (name === 'row') at = { r: Number(attr('r')) || at.r + 1, c: 0 };
        else if (name === 'c') { at = position(attr('r')) || { r: at.r, c: at.c + 1 }; type = attr('t'); raw = ''; }
        else if (name === 'v' || name === 't') reading = true;
        else if (name === 'mergeCell') merges.push(attr('ref').split(':').map(position));
      },
      text: function (s) { if (reading) raw += s; },
      close: function (name) {
        name = local(name);
        if (name === 'v' || name === 't') reading = false;
        else if (name === 'c') {
          var value = cellValue(type, raw, shared);
          if (!value) return;
          if (!rows.has(at.r)) rows.set(at.r, new Map());
          rows.get(at.r).set(at.c, value);
        }
      },
    });
    var used = new Set();
    rows.forEach(function (row) { row.forEach(function (v, c) { used.add(c); }); });
    merges.forEach(function (m) {
      var value = m[0] && m[1] && rows.has(m[0].r) && rows.get(m[0].r).get(m[0].c);
      if (value) rows.forEach(function (row, r) { used.forEach(function (c) { if (r >= m[0].r && r <= m[1].r && c >= m[0].c && c <= m[1].c) row.set(c, value); }); });
    });
    var columns = Array.from(used).sort(function (a, b) { return a - b; });
    return Array.from(rows.keys()).sort(function (a, b) { return a - b; }).map(function (r) {
      return columns.map(function (c) { return rows.get(r).get(c) || ''; });
    });
  }

  function xlsx(zip, pattern) {
    return mainPart(zip, pattern).then(function (main) {
      var sheets = [];
      walk(main.xml, { open: function (name, attr) {
        if (local(name) === 'sheet' && !/hidden/i.test(attr('state'))) sheets.push({ name: attr('name'), path: main.targets[attr('r:id')] });
      } });
      return Promise.all([zip.text(zip.find(/^xl\/sharedStrings\d*\.xml$/i))].concat(sheets.map(function (s) { return zip.text(s.path); }))).then(function (parts) {
        var shared = sharedStrings(parts[0]);
        return sheets.flatMap(function (s, i) {
          var rows = sheetRows(parts[i + 1], shared);
          return rows.length ? [{ type: 'heading', text: s.name }, { type: 'table', rows: rows }] : [];
        });
      });
    });
  }

  /* ---------- Teks ---------- */

  function plainText(bytes) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
    if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (e) { return new TextDecoder('windows-1252').decode(bytes); }
  }

  function textBlocks(text, markdown) {
    var blocks = [];
    text.split(/\r\n?|\n/).forEach(function (raw) {
      var line = tidy(markdown ? raw.replace(/\*\*|__/g, '') : raw);
      var m;
      if (!line || /^[|\s:=*-]+$/.test(line)) return; // baris kosong, garis pemisah
      if ((m = /^#{1,6} (.+)/.exec(line))) blocks.push({ type: 'heading', text: m[1] });
      else if (/^\|.+\|$/.test(line)) {
        if (!blocks.length || last(blocks).type !== 'table') blocks.push({ type: 'table', rows: [] });
        last(blocks).rows.push(line.slice(1, -1).split('|').map(tidy));
      } else if ((m = /^[-*•●▪‣] (.+)/.exec(line))) blocks.push({ type: 'para', text: m[1], list: true });
      else if (/^(\d+(\.\d+)*[.)]?|[a-z][.)]) \S/.test(line)) blocks.push({ type: 'para', text: line, list: true });
      else blocks.push({ type: 'para', text: line });
    });
    return blocks;
  }

  function csvRows(text) {
    var head = text.split(/[\r\n]/, 1)[0];
    var separator = [';', '\t', ','].sort(function (a, b) { return head.split(b).length - head.split(a).length; })[0];
    var rows = [['']];
    var quoted = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var row = last(rows);
      if (ch === '"' && quoted && text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else if (ch === '"' && (quoted || !last(row))) quoted = !quoted;
      else if (quoted || (ch !== separator && ch !== '\n' && ch !== '\r')) row[row.length - 1] += ch;
      else if (ch === separator) row.push('');
      else if (ch === '\n') rows.push(['']);
    }
    return rows.map(function (r) { return r.map(tidy); }).filter(function (r) { return r.join(''); });
  }

  /* ---------- Pintu masuk ---------- */

  function readBytes(bytes, name, onPage) {
    var ext = (/\.(\w+)$/.exec(name.toLowerCase()) || [])[1] || '';
    var sign = String.fromCharCode.apply(null, bytes.subarray(0, 4));
    if (sign === 'PK\x03\x04') {
      var zip = openZip(bytes);
      var main = /^word\/document\d*\.xml$/;
      if (zip.find(main)) {
        return Promise.all([zip.text(zip.find(main)), zip.text(zip.find(/^word\/styles\d*\.xml$/))]).then(function (parts) { return wordBlocks(parts[0], parts[1]); });
      }
      if (zip.find(main = /^ppt\/presentation\d*\.xml$/)) return pptx(zip, main);
      if (zip.find(main = /^xl\/workbook\d*\.xml$/)) return xlsx(zip, main);
      throw fail(UNSUPPORTED);
    }
    if (sign === '\xd0\xcf\x11\xe0') {
      throw fail(/x$/.test(ext) ? 'Berkas ini dikunci kata sandi. Buka kuncinya di aplikasinya, simpan, lalu coba lagi.'
        : 'Ini format Office lama. Buka di Word, PowerPoint, atau Excel, lalu Simpan Sebagai .docx, .pptx, atau .xlsx.');
    }
    if (sign === '%PDF' || ext === 'pdf') return P.readPdf(bytes, onPage);
    if (ext === 'csv') return [{ type: 'table', rows: csvRows(plainText(bytes)) }];
    if (ext === 'txt' || ext === 'md') return textBlocks(plainText(bytes), ext === 'md');
    throw fail(UNSUPPORTED);
  }

  // onPage(nomor, jumlah): kemajuan membaca PDF.
  P.readFile = function (file, onPage) {
    if (file.size > MAX_FILE) return Promise.reject(fail('Berkas lebih dari 30 MB. Kecilkan gambarnya atau pecah menjadi beberapa berkas.'));
    return file.arrayBuffer().then(function (buffer) { return readBytes(new Uint8Array(buffer), file.name, onPage); }).then(function (blocks) {
      blocks = blocks.filter(function (b) { return b.type === 'table' ? b.rows.some(function (r) { return r.join(''); }) : b.text; });
      if (!blocks.length) throw fail('Berkas ini tidak berisi teks yang bisa dibaca. Jika isinya foto atau hasil pindai, ketik teksnya di kolom Materi pada langkah A.');
      return { name: file.name, blocks: blocks };
    }).catch(function (err) {
      throw err.friendly ? err : Object.assign(fail('Berkas ini rusak atau tidak lengkap. Buka di aplikasinya, simpan ulang, lalu coba lagi.'), { cause: err });
    });
  };
})(window.Portal = window.Portal || {});
