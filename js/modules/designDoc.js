// Isi dokumen sebagai daftar bagian netral: judul, teks, tabel, dan bagan. Pratinjau, cetak, dan Word memakai daftar yang sama.
(function (P) {
  var clean = P.text.clean;
  var FILES = { templat: '1_storyboard', atribut: '4_atribut' }; // nama dari Petunjuk Pengumpulan Tugas

  function filled(v) { return clean(v) || { text: 'Belum diisi', empty: true }; }
  // Baris [label, isi, opsional]. Yang wajib tetap tampil supaya kekurangannya terlihat.
  function facts(list) {
    return { table: { widths: [30, 70], rows: list.filter(function (x) { return !x[2] || clean(x[1]); }).map(function (x) { return [{ text: x[0], head: true }, filled(x[1])]; }) } };
  }

  // Kelas X berada di Fase E, kelas XI dan XII di Fase F.
  function phaseOf(c) {
    var grade = clean(c.identity.grade);
    return clean(c.curriculum.phase).replace(/^fase\s+/i, '') || [/\bX\b/.test(grade) && 'E', /\bXII?\b/.test(grade) && 'F'].filter(Boolean).join(' dan ');
  }
  function typeLabel(c) { return P.categoryOf(c.meta.genre).label + ' (' + P.format.genreLabel(c.meta.genre) + ')'; }
  function goalsOf(c) {
    var list = c.flow.levels.map(function (l) { return clean(l.goal); }).filter(Boolean);
    return list.length > 1 ? list.map(function (g, i) { return (i + 1) + '. ' + g; }).join('\n') : list[0];
  }
  function sceneName(s, i) { return (i + 1) + '. ' + (clean(s.title) || 'Tanpa nama'); }
  function picture(s, i) {
    return s.image
      ? { image: s.image, alt: 'Mockup scene ' + sceneName(s, i), note: 'Sumber gambar: ' + (clean(s.imageSource) || 'belum diisi') }
      : { note: 'Tempat gambar mockup 16:9', blank: true };
  }
  function labeled(pairs) { return pairs.map(function (x) { return [x[0], clean(x[1])]; }).filter(function (x) { return x[1]; }); }

  function scene(s, i) {
    var sound = P.sceneParts(s, P.sceneAudio);
    var actions = P.sceneParts(s, P.sceneActions);
    return { table: { widths: [47, 53], keep: true, rows: [
      [{ text: 'Scene ' + sceneName(s, i), head: true, span: 2 }],
      [picture(s, i), { lines: labeled([['Treatment', s.treatment], ['Visual', s.visual], ['Narasi', s.narration]]) }],
    ].concat(sound.length || actions.length ? [[{ title: 'Suara', lines: sound }, { title: 'Interaksi', lines: actions }]] : []) } };
  }

  function schedule(d) {
    var weeks = [];
    for (var n = 1; n <= d.weeks; n += 1) weeks.push(n);
    return { table: {
      min: 180 + 24 * weeks.length,
      widths: [6, Math.max(56 - 2 * weeks.length, 34)].concat(weeks.map(function () { return Math.min(38 / weeks.length + 1, 6); })),
      head: ['No', 'Kegiatan'].concat(weeks.map(String)),
      rows: d.schedule.map(function (row, i) {
        return [String(i + 1), filled(row.activity)].concat(weeks.map(function (w) { return row.weeks.indexOf(w) === -1 ? '' : { text: '✓', on: true }; }));
      }),
    } };
  }

  var DOCS = {
    rancangan: function (c, d) {
      return [
        { id: 'judul', step: 'identitas', blocks: [{ title: 'Rancangan Bahan Ajar Digital', sub: clean(c.identity.title) }] },
        { id: 'A', step: 'identitas', blocks: [{ heading: 'A. Identitas Bahan Ajar' }, facts([
          ['Judul', c.identity.title], ['Jenis bahan ajar', typeLabel(c)], ['Mata pelajaran', c.identity.subject], ['Program keahlian', c.identity.department, true],
          ['Fase dan kelas', [phaseOf(c) && 'Fase ' + phaseOf(c), clean(c.identity.grade)].filter(Boolean).join(', ')], ['Cakupan materi', d.scope], ['Sasaran', d.audience],
          ['Elemen', c.curriculum.element, true], ['Capaian pembelajaran', c.curriculum.cp, true], ['Tujuan pembelajaran', goalsOf(c)], ['Penyusun', c.hud.credits.author],
        ].concat(d.extras.filter(function (x) { return clean(x.label); }).map(function (x) { return [clean(x.label), x.value]; })))] },
        { id: 'B', step: 'deskripsi', blocks: [{ heading: 'B. Deskripsi Umum' }, { text: d.description }] },
        { id: 'C', step: 'flowchart', blocks: [{ heading: 'C. Alur Interaksi (Flowchart)' }, { flow: true }, { sub: 'Penjelasan alur' }, { text: d.outlineNote }] },
        { id: 'D', step: 'implementasi', blocks: [{ heading: 'D. Rencana Implementasi' }, { text: d.implementation }, { sub: 'Jadwal pengembangan per minggu' }, schedule(d)] },
        { id: 'E', step: 'storyboard', blocks: [{ heading: 'E. Storyboard' }, { text: 'Gaya gambar: ' + d.imageStyle + '. Jumlah scene: ' + d.scenes.length + '.' }] },
      ].concat(d.scenes.map(function (s, i) { return { id: 'scene-' + i, step: 'storyboard', blocks: [scene(s, i)] }; }));
    },

    // Baris dan kolomnya sama dengan "Template Storyboard - SMK".
    templat: function (c, d) {
      return [
        { id: 'judul', step: 'identitas', blocks: [{ title: 'Storyboard', sub: clean(c.identity.title) }, { table: { widths: [46, 54], plain: true, rows: [
          ['Nama Kreator', c.hud.credits.author], ['Jenjang', 'SMK'], ['Fase', phaseOf(c)], ['Mata Pelajaran/Elemen/Bidang Keahlian/Muatan', c.identity.subject],
          ['Unit/Sub elemen/Program', clean(c.curriculum.element) || c.identity.department], ['Sub unit/Tema/Konsentrasi', d.scope], ['Tipe Bahan Ajar', typeLabel(c)],
        ].map(function (x) { return [x[0], ': ' + clean(x[1])]; }) } }] },
        { id: 'scenes', step: 'storyboard', blocks: [{ table: { min: 520, widths: [14, 35, 25, 26], head: ['Scene', 'Visual', 'Audio', 'Interaktif'], rows: d.scenes.map(function (s, i) {
          return [
            sceneName(s, i),
            Object.assign(s.image ? picture(s, i) : {}, { lines: labeled([['', s.visual]]) }),
            { lines: labeled([['Narasi', s.narration]]).concat(P.sceneParts(s, P.sceneAudio)) },
            { lines: labeled([['', s.treatment]]).concat(P.sceneParts(s, P.sceneActions)) },
          ];
        }) } }] },
      ];
    },

    atribut: function (c, d) {
      var credits = c.hud.credits;
      var assets = d.scenes.map(function (s, i) { return s.image && ['Gambar Scene ' + (i + 1) + ' (' + (clean(s.title) || 'Tanpa nama') + ')', s.imageSource]; }).filter(Boolean)
        .concat([['Gambar di dalam media', credits.visualCredit]])
        .concat(c.scoringAndAudio.bgMusicLoop || clean(credits.musicCredit) ? [['Musik latar', credits.musicCredit]] : [])
        .concat([['Efek suara', c.scoringAndAudio.webAudioFallback ? 'Dibuat di dalam media (Web Audio API)' : '']]);
      return [
        { id: 'judul', step: 'identitas', blocks: [{ title: 'Atribut Media', sub: '' }, facts([
          ['Judul', c.identity.title], ['Deskripsi', d.description], ['Nama kreator', credits.author], ['Mata pelajaran', c.identity.subject], ['Jenis bahan ajar', typeLabel(c)], ['Tujuan pembelajaran', goalsOf(c), true],
        ])] },
        { id: 'aset', step: 'storyboard', blocks: [{ heading: 'Daftar sumber aset' }, { table: { widths: [7, 48, 45], head: ['No', 'Aset', 'Sumber'], rows: assets.map(function (a, i) { return [String(i + 1), a[0], filled(a[1])]; }) } }] },
      ];
    },
  };

  P.designDoc = function (c, format) { return (DOCS[format] || DOCS.rancangan)(c, P.designOf(c)); };

  P.docName = function (c, format) {
    var code = clean(c.design.fileCode).replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '');
    return (code ? code + '_' : '') + (FILES[format] || 'rancangan-' + P.format.slugify(c.identity.title)) + '.docx';
  };

  // "Memahami: murid membuka media" → ["Memahami:", " murid membuka media"], supaya labelnya tebal.
  P.leadOf = function (line) {
    var m = /^((?:\d+\. )?[A-Z][^:.[("]{2,40}:)( .*)$/.exec(line);
    return m ? [m[1], m[2]] : ['', line];
  };

  /* ---------- HTML ---------- */

  var attr = P.format.escapeHtml;
  function esc(s) { return attr(s).replace(/\n/g, '<br>').replace(/\[PERIKSA\b[^\]]*\]/g, '<mark>$&</mark>'); }
  function line(pair) { return '<p>' + (pair[0] ? '<b>' + esc(pair[0]) + ':</b> ' : '') + esc(pair[1]) + '</p>'; }
  function cellHtml(cell, tag, scope) {
    var x = typeof cell === 'string' ? { text: cell } : cell;
    var name = x.head ? 'th' : tag;
    return '<' + name + (x.span ? ' colspan="' + x.span + '"' : '') + (name === 'th' ? ' scope="' + (scope || (x.span ? 'colgroup' : 'row')) + '"' : '') + (x.on ? ' class="on"' : '') + '>' +
      (x.title ? '<p><b>' + esc(x.title) + '</b></p>' : '') +
      (x.image ? '<img src="' + attr(x.image) + '" alt="' + attr(x.alt) + '">' : '') +
      (x.text ? (x.empty ? '<mark>' + esc(x.text) + '</mark>' : esc(x.text)) : '') +
      (x.lines || []).map(line).join('') +
      (x.note ? '<p class="' + (x.blank ? 'paper-blank' : 'paper-note') + '">' + esc(x.note) + '</p>' : '') + '</' + name + '>';
  }
  function tableHtml(t) {
    var sum = t.widths.reduce(function (a, b) { return a + b; }, 0);
    // min = lebar terkecil dalam piksel; di layar sempit tabelnya digeser, bukan dihimpit.
    return '<table class="paper-table' + (t.plain ? ' plain' : '') + (t.keep ? ' keep' : '') + '"' + (t.min ? ' style="min-width:' + t.min + 'px"' : '') + '><colgroup>' + t.widths.map(function (w) { return '<col style="width:' + (100 * w / sum).toFixed(2) + '%">'; }).join('') + '</colgroup>' +
      (t.head ? '<thead><tr>' + t.head.map(function (h) { return cellHtml(h, 'th', 'col'); }).join('') + '</tr></thead>' : '') +
      '<tbody>' + t.rows.map(function (r) { return '<tr>' + r.map(function (x) { return cellHtml(x, 'td'); }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  // options.flow = gambar bagan dalam bentuk SVG.
  P.docHtml = function (blocks, options) {
    return blocks.map(function (b) {
      if (b.title) return '<p class="paper-title">' + esc(b.title) + '</p>' + (b.sub ? '<p class="paper-sub">' + esc(b.sub) + '</p>' : '');
      if (b.heading) return '<h3>' + esc(b.heading) + '</h3>';
      if (b.sub) return '<h4>' + esc(b.sub) + '</h4>';
      if (b.table) return tableHtml(b.table);
      if (b.flow) return '<div class="paper-flow">' + options.flow + '</div>';
      return b.text.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
        var lead = P.leadOf(l);
        return '<p>' + (lead[0] ? '<b>' + esc(lead[0]) + '</b>' : '') + esc(lead[1]) + '</p>';
      }).join('');
    }).join('');
  };
})(window.Portal = window.Portal || {});
