// PDF hanya menyimpan letak huruf dan garis. Modul ini menyusunnya kembali menjadi judul, paragraf, dan tabel.
(function (P) {
  var NEAR = 4; // jarak (poin) yang masih dianggap bersentuhan
  var THICK = 7; // garis tabel paling tebal
  var MARGIN = 0.08; // kepala dan kaki halaman ada di 8% tepi atas dan bawah

  function last(list) { return list[list.length - 1]; }
  function edge(name) { return function (o) { return o[name]; }; }

  /* ---------- Baris ---------- */

  // Word menyimpan huruf gabung Calibri dengan kode yang salah, misalnya "PengerƟan" dan "soŌware".
  var JOINED = { 'Ɵ': 'ti', 'Ʃ': 'tt', 'ƞ': 'tf', 'ƫ': 'tti' };
  function repair(s) {
    return s.replace(/[ƟƩƞƫ]/g, function (c) { return JOINED[c]; }).replace(/([a-z])Ō/g, '$1ft')
      .replace(/[\ufb00-\ufb06]/g, function (c) { return c.normalize('NFKC'); });
  }

  // Potongan teks disatukan mengikuti urutannya di berkas, yang umumnya sama dengan urutan baca.
  function toLines(items) {
    var lines = [];
    var spaced = false;
    items.forEach(function (it) {
      if (!it.s.trim()) { spaced = true; return; }
      var line = last(lines);
      var size = line ? Math.max(line.size, it.size) : 0;
      if (line && Math.abs(it.y - line.y) < 0.45 * size && it.x > line.right - size) {
        line.text += (spaced || it.x - line.right > 0.15 * size ? ' ' : '') + it.s;
        line.right = Math.max(line.right, it.x + it.w);
        line.size = size;
      } else lines.push(line = { text: it.s, x: it.x, y: it.y, right: it.x + it.w, size: it.size, bold: true });
      if (!it.bold && /[a-z\d]/i.test(it.s)) line.bold = false;
      spaced = false;
    });
    lines.forEach(function (l) { l.text = repair(l.text).replace(/\s+/g, ' ').trim(); });
    return lines;
  }

  /* ---------- Paragraf ---------- */

  var BULLET = /^(?:[•●▪■□‣◦○➢➤✓✔*–—-]|[\ue000-\uf8ff]) /;
  var NUMBER = /^(?:\d{1,2}(?:\.\d+)+\.?|\d{1,2}[.)]|[a-z][.)]|[IVX]{1,4}[.)]|(?:KKTP|IKTP|ATP|TP|CP)[ .-]*\d[\d.]*[:.)]?) \S/i;
  var LABEL = /^[A-Z][\w/ (),&-]{1,45}?:( |$)/;

  // Baris menyambung paragraf jika kata pertamanya memang tidak muat lagi di baris sebelumnya.
  // Judul besar yang rapat dan baris berhuruf kecil juga menyambung, karena kotak teks salindia lebarnya tidak diketahui.
  function continues(p, line, limit, bodySize) {
    var prev = p.line;
    var step = line.y - prev.y;
    if (BULLET.test(line.text) || NUMBER.test(line.text) || LABEL.test(line.text) || line.bold !== prev.bold) return false;
    if (Math.abs(line.size - prev.size) > 0.1 * prev.size || step <= 0 || step > (p.step ? 1.25 * p.step : 2.4 * line.size)) return false;
    if (step <= 1.35 * line.size && line.size >= 1.2 * bodySize) return true;
    if (step <= 1.6 * line.size && /^[a-z]/.test(line.text) && !/[.:;!?]$/.test(prev.text)) return true;
    var word = (line.text.split(' ', 1)[0].length + 1) * (line.right - line.x) / line.text.length;
    return /[a-z]-$/i.test(prev.text) || prev.right + word > limit;
  }
  function paragraphs(lines, limit, bodySize) {
    var out = [];
    lines.forEach(function (line) {
      var p = last(out);
      if (p && continues(p, line, limit, bodySize)) {
        p.text += (/[a-z]-$/i.test(p.text) ? '' : ' ') + line.text;
        p.step = line.y - p.line.y;
        p.line = line;
      } else out.push({ text: line.text, line: line, bold: line.bold, size: line.size });
    });
    return out;
  }
  function toBlock(p, bodySize) {
    if (p.size >= 1.2 * bodySize && p.text.length <= 120) return { type: 'heading', text: p.text };
    var bullet = BULLET.test(p.text);
    var block = { type: 'para', text: p.text.replace(BULLET, '') };
    if (bullet || (NUMBER.test(p.text) && !p.bold)) block.list = true;
    if (p.bold) block.bold = true;
    return block;
  }

  /* ---------- Tabel ---------- */

  function joinSegments(list) {
    var out = [];
    list.sort(function (a, b) { return a.from - b.from; }).forEach(function (s) {
      var host = out.filter(function (o) { return Math.abs(o.at - s.at) <= 1.5 && s.from <= o.to + NEAR; })[0];
      if (host) host.to = Math.max(host.to, s.to); else out.push(s);
    });
    return out;
  }
  function levels(list) {
    return list.map(edge('at')).sort(function (a, b) { return a - b; }).filter(function (v, i, all) { return !i || v - all[i - 1] > NEAR; });
  }
  function root(n) { while (n.up) n = n.up; return n; }
  function unite(a, b) { a = root(a); b = root(b); if (a !== b) a.up = b; }

  // Garis tegak dan mendatar yang saling bersentuhan membentuk satu tabel.
  function findTables(rules) {
    // shortcut: halaman dengan ribuan garis dianggap gambar, bukan tabel; naikkan batasnya jika ada tabel sebesar itu.
    if (rules.length > 3000) return [];
    function along(a, from, to) {
      return joinSegments(rules.filter(function (r) { return Math.abs(r[a] - r[a + 2]) < 1 && Math.abs(r[from] - r[to]) > NEAR; })
        .map(function (r) { return { at: r[a], from: Math.min(r[from], r[to]), to: Math.max(r[from], r[to]) }; }));
    }
    var rows = along(1, 0, 2);
    var cols = along(0, 1, 3);
    rows.forEach(function (h) {
      cols.forEach(function (v) {
        if (v.at >= h.from - NEAR && v.at <= h.to + NEAR && h.at >= v.from - NEAR && h.at <= v.to + NEAR) unite(h, v);
      });
    });
    var groups = new Map();
    rows.concat(cols).forEach(function (s, i) {
      if (!groups.has(root(s))) groups.set(root(s), { rows: [], cols: [] });
      groups.get(root(s))[i < rows.length ? 'rows' : 'cols'].push(s);
    });
    return Array.from(groups.values()).map(makeGrid).filter(function (t) { return t.ys.length > 1 && t.xs.length > 1 && t.cells.length > 1; });
  }

  // Kotak bersebelahan yang tidak dipisahkan garis adalah satu sel gabungan.
  function makeGrid(group) {
    var t = { type: 'table', xs: levels(group.cols), ys: levels(group.rows), cells: [] };
    var wide = t.xs.length - 1;
    function middle(list, i) { return (list[i] + list[i + 1]) / 2; }
    function walled(segments, at, mid) { return segments.some(function (s) { return Math.abs(s.at - at) <= NEAR && s.from <= mid && s.to >= mid; }); }
    for (var r = 0; r < t.ys.length - 1; r++) for (var c = 0; c < wide; c++) t.cells.push({ items: [], right: t.xs[c + 1], left: t.xs[c] });
    t.cells.forEach(function (cell, i) {
      var row = Math.floor(i / wide);
      var col = i % wide;
      if (col < wide - 1 && !walled(group.cols, t.xs[col + 1], middle(t.ys, row))) unite(t.cells[i + 1], cell);
      if (t.cells[i + wide] && !walled(group.rows, t.ys[row + 1], middle(t.xs, col))) unite(t.cells[i + wide], cell);
    });
    t.cells.forEach(function (cell) { root(cell).right = Math.max(root(cell).right, cell.right); root(cell).left = Math.min(root(cell).left, cell.left); });
    return t;
  }
  function cellAt(t, it) {
    var x = it.x + it.w / 2;
    var y = it.y - 0.3 * it.size;
    var col = t.xs.findIndex(function (v, i) { return x >= v && x < t.xs[i + 1]; });
    var row = t.ys.findIndex(function (v, i) { return y >= v && y < t.ys[i + 1]; });
    return col < 0 || row < 0 ? null : root(t.cells[row * (t.xs.length - 1) + col]);
  }
  function cellText(cell) {
    if (cell.text === undefined) {
      var lines = toLines(cell.items).sort(function (a, b) { return a.y - b.y; });
      var padding = Math.min.apply(null, lines.map(edge('x'))) - cell.left;
      cell.text = paragraphs(lines, cell.right - Math.min(10, Math.max(2, padding))).map(function (p) { return p.text.replace(BULLET, '- '); }).join('\n');
    }
    return cell.text;
  }
  function tableRows(t) {
    var wide = t.xs.length - 1;
    return t.ys.slice(1).map(function (y, r) { return t.cells.slice(r * wide, (r + 1) * wide).map(function (cell) { return cellText(root(cell)); }); })
      .filter(function (row) { return row.join(''); });
  }

  /* ---------- Halaman ---------- */

  // Urutan isi halaman: deretan baris dan tabel. Tabel ditaruh di tempat huruf pertamanya muncul.
  function layout(page) {
    var tables = findTables(page.rules);
    var cell = null;
    var table = null;
    var home = page.items.map(function (it) {
      // Potongan berisi spasi ikut potongan sebelumnya.
      if (it.s.trim()) table = tables.find(function (t) { return (cell = cellAt(t, it)); });
      if (table) cell.items.push(it);
      return table;
    });
    // Kotak yang isinya hanya di satu sel adalah bingkai, bukan tabel.
    tables = tables.filter(function (t) { return t.cells.filter(function (c) { return c.items.length; }).length > 1; });
    var parts = [];
    page.items.forEach(function (it, i) {
      var t = tables.indexOf(home[i]) !== -1 && home[i];
      if (t && parts.indexOf(t) === -1) parts.push(t);
      else if (!t) {
        if (!parts.length || last(parts).type === 'table') parts.push({ items: [] });
        last(parts).items.push(it);
      }
    });
    parts.forEach(function (part) { if (part.items) part.lines = toLines(part.items); });
    return { width: page.width, height: page.height, parts: parts };
  }
  function eachLine(pages, run) { pages.forEach(function (page) { page.parts.forEach(function (part) { (part.lines || []).forEach(function (line) { run(line, page); }); }); }); }

  // Kepala, kaki, dan nomor halaman: teks di tepi yang berulang di lebih dari separuh halaman.
  function dropMargins(pages) {
    var seen = new Map();
    function key(line, page) {
      if (line.y > MARGIN * page.height && line.y < (1 - MARGIN) * page.height) return '';
      return line.text.replace(/\d+/g, '#') + '@' + Math.round(line.y / 6);
    }
    eachLine(pages, function (line, page) { var k = key(line, page); seen.set(k, (seen.get(k) || 0) + 1); });
    pages.forEach(function (page) {
      page.parts.forEach(function (part) {
        if (part.lines) part.lines = part.lines.filter(function (line) {
          var k = key(line, page);
          return !k || !(/^\W*#\W*@/.test(k) || (seen.get(k) > 1 && seen.get(k) > pages.length / 2));
        });
      });
      page.parts = page.parts.filter(function (part) { return !part.lines || part.lines.length; });
    });
  }

  // Tepi kanan teks per ukuran halaman. 5% baris terpanjang diabaikan supaya satu baris yang menjorok tidak menggesernya.
  function rightEdges(pages) {
    var all = {};
    eachLine(pages, function (line, page) { (all[page.width] = all[page.width] || []).push(line.right); });
    Object.keys(all).forEach(function (w) { var list = all[w].sort(function (a, b) { return a - b; }); all[w] = list[Math.ceil(0.95 * list.length) - 1]; });
    return all;
  }

  function mostUsed(pages, name) {
    var count = new Map();
    pages.forEach(function (page) { page.items.forEach(function (it) { count.set(it[name], (count.get(it[name]) || 0) + it.s.trim().length); }); });
    return Array.from(count.keys()).sort(function (a, b) { return count.get(b) - count.get(a); })[0];
  }

  function sameRow(a, b) { return a && b && a.join('|').replace(/\s+/g, ' ') === b.join('|').replace(/\s+/g, ' '); }
  function follows(a, b) { return a && a.type === 'table' && b.type === 'table' && a.xs.length === b.xs.length && a.xs.every(function (x, i) { return Math.abs(x - b.xs[i]) <= 6; }); }
  function continueTable(rows, more) {
    for (var i = 0; more.length > 1 && sameRow(more[0], rows[i]); i++) more.shift(); // kepala tabel yang diulang
    if (more[0].some(function (cell) { return /^[a-z,(]/.test(cell); })) { // baris yang terpotong batas halaman
      var row = last(rows);
      more.shift().forEach(function (cell, c) { row[c] += (row[c] && cell ? (/^[a-z,(]/.test(cell) ? ' ' : '\n') : '') + cell; });
    }
    more.forEach(function (row) { rows.push(row); });
  }

  // pages: [{ width, height, items: [{ s, x, y, w, size, font }], rules: [[x1, y1, x2, y2]] }], y dihitung dari atas.
  P.pdfBlocks = function (pages) {
    var bodyFont = mostUsed(pages, 'font');
    var bodySize = mostUsed(pages, 'size');
    // Hasil "Print to PDF" kehilangan nama fontnya (F1, F2, …), jadi yang bukan font isi dianggap tebal.
    function bold(font) { return /bold|black|heavy|demi/i.test(font) || (/^(\w+\+)?F\d+$/.test(font) && font !== bodyFont); }
    var laid = pages.map(function (page) {
      return layout({ width: page.width, height: page.height, rules: page.rules, items: page.items.map(function (it) { return Object.assign({ bold: bold(it.font) }, it); }) });
    });
    dropMargins(laid);
    var limits = rightEdges(laid);

    var out = [];
    var open = null; // tabel terakhir, jika belum ada teks sesudahnya
    laid.forEach(function (page) {
      page.parts.forEach(function (part, i) {
        if (part.type === 'table') {
          var rows = tableRows(part);
          if (!i && follows(open, part)) continueTable(last(out).rows, rows);
          else out.push({ type: 'table', rows: rows });
          open = part;
          return;
        }
        open = null;
        paragraphs(part.lines, limits[page.width], bodySize).map(function (p) { return toBlock(p, bodySize); }).forEach(function (block, j) {
          var before = last(out);
          var broken = !i && !j && before && before.type === 'para' && block.type === 'para' && !block.list && /^[a-z]/.test(block.text) && !/[.:;!?]$/.test(before.text);
          if (broken) before.text += ' ' + block.text; else out.push(block);
        });
      });
    });
    return out;
  };

  /* ---------- Mengambil huruf dan garis lewat pdf.js ---------- */

  function fail(message) { return Object.assign(new Error(message), { friendly: true }); }

  // pdf.js berukuran 1,7 MB, jadi baru dimuat saat guru memilih berkas PDF.
  function library() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = './js/vendor/pdf.min.js';
      script.onload = script.onerror = function () {
        if (window.pdfjsLib) resolve(window.pdfjsLib);
        else reject(fail('Pembaca PDF tidak bisa dimuat di browser ini. Perbarui browsernya, atau simpan berkasnya sebagai Word (.docx).'));
      };
      document.head.append(script);
    });
  }

  function multiply(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }

  // Isi jalur gambar pdf.js: 0 = pindah, 1 = garis, 2 dan 3 = lengkung, 4 = tutup.
  function trace(path, stroked, matrix, rules) {
    var points = [];
    function finish() {
      var xs = points.map(edge(0));
      var ys = points.map(edge(1));
      var box = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
      if (stroked) points.slice(1).forEach(function (p, i) { rules.push(points[i].concat(p)); });
      // Word menggambar garis tabel sebagai kotak tipis yang diisi warna.
      else if (box[2] - box[0] < THICK && box[2] - box[0] < box[3] - box[1]) rules.push([(box[0] + box[2]) / 2, box[1], (box[0] + box[2]) / 2, box[3]]);
      else if (box[3] - box[1] < THICK) rules.push([box[0], (box[1] + box[3]) / 2, box[2], (box[1] + box[3]) / 2]);
      points = [];
    }
    for (var i = 0; i < path.length;) {
      var op = path[i];
      if (op === 4) { if (points.length) points.push(points[0]); i += 1; continue; }
      if (op === 0 && points.length) finish();
      i += [3, 3, 7, 5][op];
      var p = multiply(matrix, [1, 0, 0, 1, path[i - 2], path[i - 1]]);
      points.push([p[4], p[5]]);
    }
    if (points.length) finish();
  }

  function readPage(lib, page) {
    var OPS = lib.OPS;
    var view = page.getViewport({ scale: 1 });
    return Promise.all([page.getOperatorList(), page.getTextContent()]).then(function (parts) {
      var ops = parts[0];
      var rules = [];
      var matrix = view.transform;
      var saved = [];
      ops.fnArray.forEach(function (fn, i) {
        var args = ops.argsArray[i];
        if (fn === OPS.save || fn === OPS.paintFormXObjectBegin || fn === OPS.beginGroup) saved.push(matrix);
        else if (fn === OPS.restore || fn === OPS.paintFormXObjectEnd || fn === OPS.endGroup) matrix = saved.pop() || view.transform;
        else if (fn === OPS.transform) matrix = multiply(matrix, args);
        else if (fn === OPS.constructPath && args[0] !== OPS.endPath && args[1][0]) {
          trace(args[1][0], args[0] !== OPS.fill && args[0] !== OPS.eoFill, matrix, rules);
        }
        var own = fn === OPS.paintFormXObjectBegin ? args[0] : fn === OPS.beginGroup && args[0].matrix;
        if (own) matrix = multiply(matrix, own);
      });
      var items = parts[1].items.map(function (it) {
        var m = multiply(view.transform, it.transform);
        var upright = Math.abs(m[1]) > Math.abs(m[0]); // teks tegak di kepala tabel yang sempit
        return {
          s: it.str, x: m[4], y: upright ? m[5] + (m[1] < 0 ? -1 : 1) * it.width / 2 : m[5], w: upright ? 1 : it.width, size: Math.round(10 * Math.hypot(m[2], m[3])) / 10,
          font: page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName).name || '' : '',
        };
      });
      page.cleanup();
      return { width: Math.round(view.width), height: view.height, items: items, rules: rules };
    });
  }

  // onPage(nomor, jumlah) dipanggil setiap satu halaman selesai.
  P.readPdf = function (bytes, onPage) {
    return library().then(function (lib) {
      // Gambar tidak dibaca (maxImageSize 0) dan font tidak dipasang ke halaman, karena yang dibutuhkan hanya teksnya.
      var task = lib.getDocument({ data: bytes, maxImageSize: 0, disableFontFace: true, fontExtraProperties: true, useSystemFonts: false, verbosity: 0 });
      return task.promise.then(function (doc) {
        var pages = [];
        function next() {
          if (pages.length === doc.numPages) return P.pdfBlocks(pages);
          return doc.getPage(pages.length + 1).then(function (page) { return readPage(lib, page); }).then(function (page) {
            pages.push(page);
            if (onPage) onPage(pages.length, doc.numPages);
            return new Promise(function (resolve) { setTimeout(resolve); }).then(next); // memberi waktu halaman menggambar kemajuan
          });
        }
        return next();
      }).finally(function () { task.destroy(); });
    }).catch(function (err) {
      throw err.name === 'PasswordException' ? fail('PDF ini dikunci kata sandi. Buka kuncinya di aplikasinya, simpan, lalu coba lagi.') : err;
    });
  };
})(window.Portal = window.Portal || {});
