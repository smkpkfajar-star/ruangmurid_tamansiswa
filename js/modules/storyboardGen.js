// Kerangka storyboard.md yang sinkron dengan isi formulir.
(function (P) {
  function text(v, fallback) { return String(v == null ? '' : v).trim() || fallback; }
  function cell(v, fallback) { return text(v, fallback).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|'); }
  function table(head, rows) {
    return ['| ' + head.join(' | ') + ' |', '|' + head.map(function () { return ' --- '; }).join('|') + '|']
      .concat(rows.map(function (r) { return '| ' + r.join(' | ') + ' |'; }));
  }
  function unique(list) {
    return list.map(function (s) { return String(s).trim(); }).filter(function (s, i, a) { return s && a.indexOf(s) === i; });
  }

  P.compileStoryboardTemplate = function (c) {
    var slug = P.format.slugify;
    var terms = P.mediaTypes[c.meta.genre];
    var npc = terms.npc.charAt(0).toUpperCase() + terms.npc.slice(1);
    var unit = terms.unit.charAt(0).toUpperCase() + terms.unit.slice(1);
    var mentor = text(c.flow.prologMentor, '[Mentor]');
    var folder = text(c.sources.assetsFolder, 'assets/').replace(/\/*$/, '/');
    var locations = unique(c.gameplay.locations);
    var npcs = unique([mentor].concat(c.flow.levels.flatMap(function (l) {
      return l.missions.map(function (m) { return m.npc; });
    })));
    var lives = text(c.scoringAndAudio.initialLives || '', '[Jumlah]');
    var pages = Math.min(Math.max(Math.round(Number(c.flow.prologDialogPages)) || 1, 1), 50);

    var assets = [
      ['`' + folder + 'images/cover.png`', 'Gambar layar judul'],
      ['`' + folder + 'images/map.png`', 'Gambar ' + cell(c.gameplay.mapName, 'peta')],
    ].concat(c.meta.genre === 'rpg-2d' ? [['`' + folder + 'images/player.png`', 'Sprite karakter utama (4 arah)']] : [], npcs.map(function (n) {
      return ['`' + folder + 'images/npc-' + slug(n) + '.png`', 'Potret & sprite ' + cell(n)];
    }), locations.map(function (l) {
      return ['`' + folder + 'images/lokasi-' + slug(l) + '.png`', cell(l)];
    }), [['`' + folder + 'audio/bgm.mp3`', 'Musik latar']]);

    var out = ['# Storyboard — ' + text(c.identity.title, '[Judul Karya]'), '']
      .concat(table(['Metadata', 'Isi'], [
        ['Judul', cell(c.identity.title, '[Judul Karya]')],
        ['Mata Pelajaran', cell(c.identity.subject, '[Mata Pelajaran]')],
        ['Jurusan', cell(c.identity.department, '[Jurusan]')],
        ['Sasaran', cell(c.identity.grade, '[Kelas]')],
        ['Pembuat', cell(c.hud.credits.author, '[Nama Pembuat]')],
        ['Genre', P.format.genreLabel(c.meta.genre) + ' (' + P.categoryOf(c.meta.genre).label + ')'],
      ].concat([['Tema Latar', c.identity.theme], ['Deskripsi', c.identity.description], ['Fase', c.curriculum.phase], ['Elemen', c.curriculum.element], ['Capaian Pembelajaran', c.curriculum.cp]]
        .filter(function (row) { return text(row[1]); })
        .map(function (row) { return [row[0], cell(row[1])]; }))));

    // Empat kolomnya mengikuti "Template Storyboard - SMK" dari pelatihan.
    out = out.concat(['', '## Storyboard per Scene', ''], table(['Scene', 'Visual', 'Audio', 'Interaktif'], P.designOf(c).scenes.map(function (s, i) {
      function parts(list) { return P.sceneParts(s, list).map(function (x) { return x[0] + ': ' + x[1]; }).join('; ').replace(/\.; /g, '; '); }
      return [(i + 1) + '. ' + cell(s.title, '[Nama scene]'), cell(s.visual, '[Visual]'), cell(parts(P.sceneAudio), '-'), cell([text(s.treatment, ''), parts(P.sceneActions)].filter(Boolean).join(' '), '-')];
    })));

    out = out.concat(['', '## 1. Daftar Aset (Folder `' + folder + '`)', ''], table(['Berkas', 'Keterangan'], assets));
    out = out.concat(['', '## 2. Daftar ' + terms.locations, ''], (locations.length ? locations : ['[Lokasi]']).map(function (l) { return '- ' + l; }));

    var rows = [];
    for (var i = 1; i <= pages; i += 1) {
      rows.push([i + ' / ' + pages, cell(mentor), i === 1 ? '[Isi pembukaan prolog]' : '[Isi dialog]']);
    }
    out = out.concat(['', '## 3. Prolog (' + text(c.flow.prologLocation, '[Lokasi]') + ' — Mentor: ' + mentor + ')', ''],
      table(['Halaman', 'Pembicara', 'Teks Dialog'], rows));

    out = out.concat(['', '## 4. Rincian ' + terms.level + ', ' + unit + ', Materi & Aktivitas']);
    c.flow.levels.forEach(function (level, li) {
      level.missions.forEach(function (m, mi) {
        out.push('', '### ' + terms.level + ' ' + (li + 1) + ' — ' + text(m.title, unit + ' ' + (mi + 1) + ': [Judul ' + unit + ']'),
          '- **Tujuan:** ' + cell(m.goal || level.goal, '[Tujuan pembelajaran ' + terms.unit + ' ini]'),
          '- **Lokasi:** ' + text(m.location, '[Lokasi]'),
          '- **' + npc + ':** ' + text(m.npc, '[Nama ' + npc + ']'),
          '- **Jenis Aktivitas:** ' + text(m.activityType, '[Jenis Aktivitas]'),
          '- **Ringkasan Materi:** [Isi poin materi dari modul ajar/ATP]',
          '- **Dialog ' + npc + ':** [Isi dialog pembuka & penutup]',
          '- **Daftar Soal & Kunci Jawaban:**',
          '  1. [Pertanyaan] — Kunci: [Jawaban]',
          '- **Kriteria Bintang:** 1 [syarat], 2 [syarat], 3 [syarat]');
      });
    });

    out.push('', '## 5. Aturan Skor & Kriteria Bintang',
      c.scoringAndAudio.useLives ? '- Nyawa Awal: ' + lives : '- Jawaban salah tidak dihukum: tampilkan alasannya, lalu boleh dicoba lagi',
      '- Bintang 1: [Contoh: Skor 60–74]',
      '- Bintang 2: [Contoh: Skor 75–89]',
      '- Bintang 3: [Contoh: Skor 90–100]');
    if (c.scoringAndAudio.useLives) {
      out.push('- Penalti Gagal Misi Terakhir: -' + (Number(c.scoringAndAudio.lastMissionFailPenalty) || 0) + ' poin & -' +
        (Number(c.scoringAndAudio.lastMissionLifeLoss) || 0) + ' nyawa');
    }
    if (text(c.curriculum.material)) {
      out.push('', '## 6. Bahan Materi', text(c.curriculum.files) ? 'Sumber: ' + text(c.curriculum.files) + '\n' : '', text(c.curriculum.material).replace(/^## /gm, '### '));
    }

    return out.join('\n') + '\n';
  };
})(window.Portal = window.Portal || {});
