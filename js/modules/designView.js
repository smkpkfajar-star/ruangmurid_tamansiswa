// Langkah A sampai E dan Unduh. Langkah F (detail prompt) ada di studioView.js.
(function (P) {
  var el = P.dom.el;
  var byId = P.dom.byId;
  var watchers = []; // pembaruan kecil panel yang sedang tampil: teks otomatis, jumlah kata, bagan
  var opened = [true]; // kartu scene yang terbuka, menurut urutannya
  var target = 0; // scene yang menunggu gambar dari pemilih berkas

  function config() { return P.state.config; }
  function word(key) { return P.mediaTypes[config().meta.genre][key]; }
  function refresh() { var d = P.designOf(config()); watchers.forEach(function (w) { w(d); }); }
  function changed() { P.state.emit(false); }

  function btn(label, onclick, attrs) { return el('button', Object.assign({ type: 'button', class: 'btn btn-soft', onclick: onclick }, attrs), label); }
  function link(label, onclick, attrs) { return btn(label, onclick, Object.assign({ class: 'link' }, attrs)); }
  function icon(sign, label, onclick, attrs) { return btn(sign, onclick, Object.assign({ class: 'btn-icon', 'aria-label': label }, attrs)); }
  function head(title, text) { return [el('h2', {}, title), el('p', { class: 'muted' }, text)]; }
  function row() { return el.apply(null, ['div', { class: 'field-row' }].concat(Array.from(arguments))); }
  function form(path, label, type, more) { return P.studio.renderField(Object.assign({ path: path, label: label, type: type }, more)); }
  function aiButton(parts, label) { return btn(label || 'Tulis dengan AI', function () { P.aiView.open(parts); }); }

  // Kolom yang tersusun otomatis sampai guru menyuntingnya. Dikosongkan berarti kembali otomatis.
  // opts: rows (kolom beberapa baris), attrs, before (isi di atas kolom), hint
  function autoField(key, label, opts) {
    var o = opts || {};
    var id = P.inputId('design.' + key);
    var node = el(o.rows ? 'textarea' : 'input', Object.assign({
      id: id, rows: o.rows, type: o.rows ? null : 'text', 'aria-describedby': id + '-note',
      oninput: function (e) { P.state.updatePromptConfig('design.' + key, e.target.value); },
      onblur: refresh,
    }, o.attrs));
    var state = el('span', {});
    var reset = link('Kembalikan ke otomatis', function () { P.studio.change(function () { config().design[key] = ''; }, id, label + ' kembali otomatis.'); });
    watchers.push(function (d) {
      if (document.activeElement !== node) node.value = d[key];
      state.textContent = d.auto[key] ? o.hint || (o.rows ? 'Tersusun otomatis. Sunting langsung bila perlu.' : 'Terisi otomatis.') : 'Sudah Anda sunting.';
      reset.hidden = d.auto[key];
    });
    return el('div', { class: 'field' }, el('label', { for: id }, label), o.before, node, el('p', { id: id + '-note', class: 'field-note' }, state, reset));
  }

  /* ---------- A. Identitas ---------- */

  function gradeField() {
    var id = 'input-identity-grade';
    var now = config().identity.grade;
    var options = P.school.grades.map(function (g) { return { value: 'SMK kelas ' + g, phase: g === 'X' ? 'E' : 'F' }; });
    var known = options.some(function (o) { return o.value === now; });
    var select = el('select', { id: id, 'aria-required': 'true', onchange: function (e) {
      var picked = options.filter(function (o) { return o.value === e.target.value; })[0];
      config().identity.grade = e.target.value;
      if (picked) config().curriculum.phase = picked.phase;
      changed();
    } }, known ? null : el('option', { value: now }, now || 'Pilih…'), options.map(function (o) { return el('option', { value: o.value }, o.value + ' (Fase ' + o.phase + ')'); }));
    select.value = now;
    return el('div', { class: 'field' }, el('label', { for: id }, 'Kelas dan fase', el('span', { class: 'req' }, ' (wajib)')), select);
  }

  function extras() {
    var list = config().design.extras;
    return el('fieldset', { class: 'repeater' }, el('legend', {}, 'Butir identitas tambahan'), list.map(function (x, i) {
      function input(key, name, hint) {
        return el('input', { id: 'extra-' + i + '-' + key, type: 'text', value: x[key], 'aria-label': name + ' butir ' + (i + 1), placeholder: hint, oninput: function (e) { x[key] = e.target.value; changed(); } });
      }
      return el('div', { class: 'repeater-item' }, input('label', 'Nama', 'Satuan pendidikan'), input('value', 'Isi', 'Nama sekolah'),
        icon('✕', 'Hapus butir ' + (i + 1), function () { P.studio.change(function () { config().design.extras.splice(i, 1); }, 'extra-add', 'Butir dihapus.'); }));
    }), btn('+ Tambah butir', function () { P.studio.change(function () { config().design.extras.push({ label: '', value: '' }); }, 'extra-' + list.length + '-label'); }, { id: 'extra-add' }));
  }

  // Isian contoh mudah terbawa ke karya baru, jadi diingatkan selama misinya masih milik contoh.
  function exampleNote() {
    function first(c) { var m = c && c.flow.levels[0] && c.flow.levels[0].missions[0]; return m ? m.title : ''; }
    var preset = P.clonePreset(config().meta.presetId);
    if (!first(preset) || first(preset) !== first(config())) return null;
    return el('p', { class: 'note' }, 'Ini contoh yang sudah terisi: ' + preset.meta.presetName + '. Untuk media Anda sendiri, klik ', link('Mulai Baru', P.studio.startNew), ' lebih dulu.');
  }

  function fillTemplate() {
    var c = config();
    if (!c.identity.title.trim() && !P.topicsOf(c).length) {
      P.dom.toast('Isi judul atau cakupan materi dulu, supaya ' + word('unit') + '-nya sesuai.');
      byId('input-identity-title').focus();
      return;
    }
    var done = P.fillBlanks(c);
    var left = P.compilePrompt(done).missingFields.map(function (m) { return m.label; });
    var message = (JSON.stringify(done) === JSON.stringify(c) ? 'Langkah B sampai F sudah terisi.' : 'Langkah B sampai F terisi.') + (left.length ? ' Tinggal: ' + left.slice(0, 4).join(', ') + '.' : ' Periksa dan sunting bila perlu.');
    P.studio.undoable(message, P.state.replaceConfig(done));
    byId('fill-template').focus();
  }

  function identity() {
    var c = config();
    var scope = autoField('scope', 'Cakupan materi', { rows: 3, hint: 'Pisahkan topik dengan koma atau baris baru. Tiap topik menjadi satu ' + word('unit') + '.' });
    var differ = el('p', { class: 'field-note' }, el('span', {}, 'Cakupan ini belum sama dengan daftar ' + word('unit') + '.'),
      link('Susun ulang ' + word('unit') + ' dari cakupan', function () { P.studio.undoable('Daftar ' + word('unit') + ' disusun ulang dari cakupan materi.', P.state.replaceConfig(P.missionsFromScope(config()))); byId('input-design-scope').focus(); }, { id: 'scope-rebuild' }));
    scope.append(differ, el('p', { class: 'field-note' }, link('Atur tempat, tokoh, dan aktivitas tiap ' + word('unit') + ' di F4', function () { P.studio.jumpTo({ fieldId: 'input-flow-levels', tabIndex: 3 }); }, { id: 'scope-detail' })));
    watchers.push(function () { differ.hidden = !P.scopeDiffers(config()); });
    var more = [c.curriculum.element, c.curriculum.cp, c.curriculum.material].some(function (s) { return s.trim(); });
    return head('A. Identitas Bahan Ajar', 'Isi ini dulu, lalu klik Isi Semua di bagian bawah. Langkah B sampai F disusun dari sini dan tetap bisa Anda sunting.').concat([
      exampleNote(),
      form('identity.title', 'Judul', 'text', { req: true }),
      row(form('identity.subject', 'Mata pelajaran', 'text', { req: true, list: 'subjects' }), form('identity.department', 'Program atau konsentrasi keahlian', 'text', { list: 'departments' })),
      row(gradeField(), autoField('audience', 'Sasaran')),
      scope,
      c.flow.levels.length ? form('flow.levels.0.goal', 'Tujuan pembelajaran (satu saja)', 'textarea')
        : el('p', { class: 'note' }, 'Tujuan pembelajaran ditulis per ' + word('level').toLowerCase() + ', tetapi daftarnya masih kosong. ', link('Tambah di F4', function () { P.studio.jumpTo({ fieldId: 'add-level', tabIndex: 3 }); })),
      form('hud.credits.author', 'Nama penyusun', 'text', { req: true }),
      el('details', { class: 'more', open: more }, el('summary', {}, 'Kurikulum dan materi (opsional)'), form('curriculum.element', 'Elemen', 'text'), form('curriculum.cp', 'Capaian Pembelajaran (CP)', 'textarea'), form('curriculum.material', 'Materi', 'textarea', { rows: 8 })),
      el('details', { class: 'more', open: c.design.extras.length > 0 }, el('summary', {}, 'Butir identitas tambahan (opsional)'), extras()),
      form('design.idea', 'Ide khusus untuk AI (tidak ikut dicetak)', 'textarea'),
      el('div', { class: 'chips' }, btn('Isi Semua dengan Templat', fillTemplate, { id: 'fill-template', class: 'btn btn-primary' }), btn('Isi Semua dengan AI', function () { P.aiView.open(); })),
    ]);
  }

  /* ---------- B. Deskripsi ---------- */

  function description() {
    var count = el('p', { class: 'muted' });
    watchers.push(function (d) { count.textContent = P.format.stats(d.description).words + ' kata. Sebaiknya 50 sampai 200 kata.'; });
    return head('B. Deskripsi Umum', 'Jelaskan media ini apa, untuk siapa, dan apa yang dikerjakan murid.').concat([
      autoField('description', 'Deskripsi', { rows: 14 }), count, el('div', { class: 'chips' }, aiButton(['deskripsi'])),
    ]);
  }

  /* ---------- C. Flowchart ---------- */

  function outlineArea() { return byId('input-design-outline'); }

  // execCommand menjaga urungkan (Ctrl+Z) di kolom teks; setRangeText tidak.
  function typeText(area, text, from, to) {
    area.focus();
    area.setSelectionRange(from, to);
    if (!document.execCommand('insertText', false, text)) {
      area.setRangeText(text, from, to, 'end');
      area.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  // Layar sentuh tidak punya tombol Tab, jadi menjorokkan baris lewat tombol.
  function shiftLines(by) {
    var area = outlineArea();
    var from = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1;
    var to = area.value.indexOf('\n', area.selectionEnd);
    if (to === -1) to = area.value.length;
    var text = area.value.slice(from, to).split('\n').map(function (l) { return by > 0 ? '  ' + l : l.replace(/^(\t| {1,2})/, ''); }).join('\n');
    typeText(area, text, from, to);
    area.setSelectionRange(from, from + text.length);
  }

  function keepIndent(e) {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
    var area = e.target;
    var line = area.value.slice(area.value.lastIndexOf('\n', area.selectionStart - 1) + 1, area.selectionStart);
    var indent = /^\s*/.exec(line)[0];
    if (!indent) return;
    e.preventDefault();
    typeText(area, '\n' + indent, area.selectionStart, area.selectionEnd);
  }

  function flowchart() {
    var view = el('div', { id: 'flow-view', class: 'flow-view', tabindex: 0, role: 'region', 'aria-label': 'Bagan alur' });
    var themes = [['warna', 'Berwarna'], ['cetak', 'Hitam putih']].map(function (t) {
      return el('button', { id: 'flow-' + t[0], type: 'button', onclick: function () { P.state.updatePromptConfig('design.flowTheme', t[0]); } }, t[1]);
    });
    watchers.push(function () {
      var picture = P.exporter.flow(config());
      view.innerHTML = picture ? picture.svg : '';
      themes.forEach(function (b) { b.setAttribute('aria-pressed', String((config().design.flowTheme === 'cetak') === (b.id === 'flow-cetak'))); });
    });
    var tools = el('div', { class: 'chips' }, btn('Jadikan cabang', function () { shiftLines(1); }), btn('Naikkan satu tingkat', function () { shiftLines(-1); }),
      btn('Tambah tautan ->', function () {
        var area = outlineArea();
        var end = area.value.indexOf('\n', area.selectionEnd);
        if (end === -1) end = area.value.length;
        typeText(area, ' -> ', end, end);
      }));
    return head('C. Flowchart', 'Satu baris menjadi satu kotak. Baris yang menjorok menjadi cabang dari baris di atasnya. Tanda -> menunjuk layar tujuannya.').concat([
      autoField('outline', 'Kerangka alur', { rows: 16, before: tools, attrs: { class: 'code', spellcheck: 'false', wrap: 'off', onkeydown: keepIndent } }),
      el('div', { class: 'segmented', role: 'group', 'aria-label': 'Warna bagan' }, themes),
      view,
      autoField('outlineNote', 'Penjelasan alur', { rows: 7 }),
      el('div', { class: 'chips' }, aiButton(['flowchart']), btn('Unduh gambar bagan (PNG)', function () { P.exporter.downloadFlow(config()); }, { id: 'flow-download' })),
    ]);
  }

  /* ---------- D. Implementasi ---------- */

  function schedule() {
    var box = el('div', { id: 'schedule', class: 'repeater' });
    function draw(d, focusId) {
      function edit(run, id) {
        if (d.auto.schedule) config().design.schedule = P.designOf(config()).schedule;
        run(config().design.schedule);
        changed();
        draw(P.designOf(config()), id);
      }
      var weeks = Array.from({ length: d.weeks }, function (x, i) { return i + 1; });
      box.replaceChildren.apply(box, [el('p', { class: 'field-note' }, el('span', {}, d.auto.schedule ? 'Tersusun otomatis menurut jumlah minggu. Ketuk nomor minggu untuk mengubahnya.' : 'Sudah Anda sunting. Ketuk nomor minggu untuk mengubahnya.'),
        d.auto.schedule ? null : link('Kembalikan ke otomatis', function () { P.studio.change(function () { config().design.schedule = []; }, 'activity-add', 'Jadwal kembali otomatis.'); }))].concat(d.schedule.map(function (r, i) {
        var no = i + 1;
        return el('div', { class: 'schedule-row', role: 'group', 'aria-label': 'Kegiatan ' + no },
          el('div', { class: 'repeater-item' },
            el('input', { id: 'activity-' + i, type: 'text', value: r.activity, 'aria-label': 'Nama kegiatan ' + no, oninput: function (e) {
              if (P.designOf(config()).auto.schedule) config().design.schedule = P.designOf(config()).schedule;
              config().design.schedule[i].activity = e.target.value;
              changed();
            } }),
            icon('↑', 'Naikkan kegiatan ' + no, function () { edit(function (list) { list.splice(i - 1, 0, list.splice(i, 1)[0]); }, 'activity-' + (i - 1)); }, { disabled: i === 0 }),
            icon('↓', 'Turunkan kegiatan ' + no, function () { edit(function (list) { list.splice(i + 1, 0, list.splice(i, 1)[0]); }, 'activity-' + (i + 1)); }, { disabled: i === d.schedule.length - 1 }),
            icon('✕', 'Hapus kegiatan ' + no, function () { P.studio.change(function () { if (d.auto.schedule) config().design.schedule = d.schedule; config().design.schedule.splice(i, 1); }, 'activity-add', 'Kegiatan dihapus.'); }, { disabled: d.schedule.length === 1 })),
          el('div', { class: 'weeks', role: 'group', 'aria-label': 'Minggu untuk kegiatan ' + no }, weeks.map(function (w) {
            var id = 'week-' + i + '-' + w;
            return el('button', { id: id, type: 'button', class: 'week', 'aria-label': 'Minggu ' + w, 'aria-pressed': String(r.weeks.indexOf(w) !== -1), onclick: function () {
              edit(function (list) {
                var at = list[i].weeks.indexOf(w);
                list[i].weeks = at === -1 ? list[i].weeks.concat(w).sort(function (a, b) { return a - b; }) : list[i].weeks.filter(function (x) { return x !== w; });
              }, id);
            } }, String(w));
          })));
      }), btn('+ Tambah kegiatan', function () { edit(function (list) { list.push({ activity: '', weeks: [] }); }, 'activity-' + d.schedule.length); }, { id: 'activity-add' })));
      if (focusId) byId(focusId).focus();
    }
    // Kolom yang sedang diketik tidak digambar ulang.
    watchers.push(function (d) { if (!box.contains(document.activeElement)) draw(d); });
    return box;
  }

  function implementation() {
    return head('D. Rencana Implementasi', 'Cara guru memakai media ini di kelas, lalu jadwal pembuatannya.').concat([
      row(autoField('model', 'Model pembelajaran', { attrs: { list: 'list-models' } }), autoField('target', 'Target skor', { attrs: { type: 'number', min: 0, max: 100, inputmode: 'numeric' } })),
      autoField('implementation', 'Penerapan di kelas', { rows: 16 }),
      el('div', { class: 'chips' }, aiButton(['implementasi'])),
      el('h3', { class: 'field-heading' }, 'Jadwal pengembangan'),
      el('div', { class: 'field-short' }, autoField('weeks', 'Jumlah minggu', { attrs: { type: 'number', min: 1, max: P.maxWeeks, inputmode: 'numeric' } })),
      schedule(),
    ]);
  }

  /* ---------- E. Storyboard ---------- */

  function ownScenes() { if (P.designOf(config()).auto.scenes) config().design.scenes = P.designOf(config()).scenes; return config().design.scenes; }

  // Kartu yang terbuka ikut berpindah bersama scene-nya.
  function moveScenes(run, focusId, message) {
    P.studio.change(function () {
      var list = ownScenes();
      while (opened.length < list.length) opened.push(false);
      run(list);
      run(opened);
    }, focusId, message);
  }

  // Teks yang diseret ke kolom isian masuk seperti biasa; selain itu dianggap gambar.
  function dragsText(e) { return /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && Array.from(e.dataTransfer.types).indexOf('Files') === -1; }

  function setImage(i, file) {
    if (!file) { P.dom.toast('Tidak ada berkas gambar di situ. Simpan dulu gambarnya, lalu pilih lewat tombol Pilih gambar.'); return; }
    P.exporter.shrinkImage(file).then(function (src) {
      P.studio.change(function () { P.setSceneImage(config(), i, src, P.designOf(config()).scenes[i].imageSource); opened[i] = true; }, 'scene-' + i + '-imageSource', 'Gambar scene ' + (i + 1) + ' dipasang. Tulis juga sumbernya.');
    }, function (err) { P.dom.toast(err.message); });
  }

  function sceneCard(s, i, all) {
    var no = i + 1;
    var name = el('span', { class: 'scene-name' }, s.title || 'Tanpa nama');
    function text(key, label, rows, more) {
      var id = 'scene-' + i + '-' + key;
      return el('div', { class: 'field' }, el('label', { for: id }, label), el(rows ? 'textarea' : 'input', Object.assign({ id: id, rows: rows || null, type: rows ? null : 'text', value: s[key], oninput: function (e) {
        ownScenes()[i][key] = e.target.value;
        if (key === 'title') name.textContent = e.target.value || 'Tanpa nama';
        changed();
      } }, more)));
    }
    var source = text('imageSource', 'Sumber gambar', 0, { list: 'list-image-sources', oninput: function (e) { P.setSceneImage(config(), i, P.designOf(config()).scenes[i].image, e.target.value); changed(); } });
    var picker = el('div', { class: 'scene-image', tabindex: -1 },
      s.image ? el('img', { src: s.image, alt: 'Gambar scene ' + no }) : el('p', { class: 'muted' }, 'Seret gambar 16:9 ke sini, atau klik kotak ini lalu tekan Ctrl+V untuk menempel.'),
      el('div', { class: 'chips' }, btn(s.image ? 'Ganti gambar' : 'Pilih gambar', function () { target = i; byId('scene-file').click(); }, { id: 'scene-' + i + '-pick' }),
        btn('Salin prompt gambar', function () { P.studio.copyText(P.compileScenePrompt(config(), i), 'Prompt gambar scene ' + no + ' disalin. Tempel ke AI pembuat gambar, lalu pasang hasilnya di sini.'); }),
        s.image ? btn('Hapus gambar', function () { P.studio.change(function () { P.setSceneImage(config(), i, '', ''); }, 'scene-' + i + '-pick', 'Gambar scene ' + no + ' dihapus.'); }) : null));

    return el('details', {
      id: 'scene-' + i, class: 'scene', open: opened[i],
      ontoggle: function (e) { opened[i] = e.target.open; },
      onfocusin: function () { P.previewView.scrollTo('scene-' + i); },
      ondragover: function (e) { if (!dragsText(e)) e.preventDefault(); },
      ondrop: function (e) { if (dragsText(e)) return; e.preventDefault(); e.stopPropagation(); setImage(i, e.dataTransfer.files[0]); },
      onpaste: function (e) {
        var file = e.clipboardData.files[0];
        // Teks yang disalin dari Word atau Excel ikut membawa gambar; di kolom isian, teksnya yang ditempel.
        if (!file || (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.clipboardData.getData('text/plain'))) return;
        e.preventDefault();
        setImage(i, file);
      },
    }, el('summary', {}, el('span', { class: 'scene-no' }, String(no)), name, el('span', { class: 'scene-state' }, s.image ? 'Ada gambar' : 'Tanpa gambar')),
      el('div', { class: 'scene-body' },
        text('title', 'Nama scene'), text('treatment', 'Treatment: yang dilakukan murid', 2), text('visual', 'Visual: yang terlihat di layar', 3), picker, source, text('narration', 'Narasi atau teks di layar', 3),
        el('h3', {}, 'Suara'), row(text('sfx', 'SFX', 2), text('music', 'Musik', 2), text('ambience', 'Suasana', 2)),
        el('h3', {}, 'Interaksi'), row(text('normal', 'Normal: saat diam', 2), text('hover', 'Hover: saat ditunjuk', 2), text('hit', 'Hit: saat diklik atau diketuk', 2), text('swipe', 'Swipe: saat digeser', 2), text('show', 'Show: saat muncul', 2), text('drag', 'Drag/drop: saat diseret', 2)),
        el('div', { class: 'chips' },
          btn('Tulis ulang dengan AI', function () { P.aiView.open(['scene'], i); }),
          btn('Naik', function () { moveScenes(function (l) { l.splice(i - 1, 0, l.splice(i, 1)[0]); }, 'scene-' + (i - 1) + '-title'); }, { disabled: i === 0, 'aria-label': 'Naik, scene ' + no }),
          btn('Turun', function () { moveScenes(function (l) { l.splice(i + 1, 0, l.splice(i, 1)[0]); }, 'scene-' + (i + 1) + '-title'); }, { disabled: i === all.length - 1, 'aria-label': 'Turun, scene ' + no }),
          btn('Duplikat', function () { moveScenes(function (l) { l.splice(i + 1, 0, typeof l[i] === 'object' ? Object.assign({}, l[i]) : true); }, 'scene-' + (i + 1) + '-title', 'Scene ' + no + ' digandakan.'); }, { 'aria-label': 'Duplikat scene ' + no }),
          btn('Hapus', function () { moveScenes(function (l) { l.splice(i, 1); }, 'scene-add', 'Scene ' + no + ' dihapus.'); }, { disabled: all.length === 1, 'aria-label': 'Hapus scene ' + no }))));
  }

  function storyboard() {
    var scenes = P.designOf(config()).scenes;
    var state = el('span', {});
    var reset = link('Susun ulang otomatis', function () { P.studio.change(function () { P.resetScenes(config()); }, 'scenes-open', 'Teks scene kembali otomatis. Gambarnya tetap.'); });
    watchers.push(function (d) {
      state.textContent = d.auto.scenes ? 'Teks scene otomatis mengikuti judul, ' + word('unit') + ', dan tokoh. Sunting langsung bila perlu.' : 'Teks scene sudah Anda sunting, jadi tidak lagi mengikuti perubahan judul dan ' + word('unit') + '.';
      reset.hidden = d.auto.scenes;
    });
    function openAll(open) { return function () { byId('scenes').querySelectorAll('.scene').forEach(function (n) { n.open = open; }); }; }
    return head('E. Storyboard', 'Satu kartu untuk satu layar. Isi yang terlihat, suaranya, dan yang bisa dilakukan murid.').concat([
      autoField('imageStyle', 'Gaya gambar untuk semua scene', { attrs: { list: 'list-image-styles' } }),
      el('div', { class: 'chips' }, btn('Buka semua', openAll(true), { id: 'scenes-open' }), btn('Tutup semua', openAll(false)), aiButton(['scene'], 'Tulis semua dengan AI')),
      el('p', { class: 'field-note' }, state, reset),
      el('div', { id: 'scenes', class: 'scenes' }, scenes.map(sceneCard)),
      btn('+ Tambah scene', function () { moveScenes(function (l) { l.push(l === opened ? true : P.blankScene()); }, 'scene-' + scenes.length + '-title'); }, { id: 'scene-add' }),
    ]);
  }

  /* ---------- Unduh ---------- */

  function output(title, text, buttons) {
    return el('div', { class: 'output' }, el('div', {}, el('strong', {}, title), el('p', { class: 'muted' }, text)), el('div', { class: 'chips' }, buttons));
  }

  function docOutput(format, title, text) {
    return output(title, text, [
      btn('Unduh Word', function () { P.exporter.downloadWord(config(), format); }, { id: 'word-' + format, 'aria-label': 'Unduh Word: ' + title }),
      btn('Cetak atau PDF', function () { P.exporter.print(config(), format); }, { id: 'print-' + format, 'aria-label': 'Cetak atau PDF: ' + title }),
      btn('Lihat', function () { P.previewView.showDoc(format); P.studio.showPane('preview'); }, { 'aria-label': 'Lihat ' + title }),
    ]);
  }

  function download() {
    var c = config();
    var checks = P.checkDesign(c);
    var papers = P.designData.papers;
    var paper = el('select', { id: 'paper', onchange: function (e) { P.state.updatePromptConfig('design.paper', e.target.value); } }, Object.keys(papers).map(function (id) { return el('option', { value: id }, papers[id].label); }));
    paper.value = papers[c.design.paper] ? c.design.paper : 'A4';
    var list = el('ul', { id: 'checks', class: 'checks' });
    watchers.push(function () {
      checks = P.checkDesign(config());
      list.replaceChildren.apply(list, checks.map(function (x) {
        return el('li', { class: x.ok ? 'ok' : '' }, el('span', { 'aria-hidden': 'true' }, x.ok ? '✓' : '○'), el('span', {}, x.text, el('span', { class: 'sr-only' }, x.ok ? ' (sudah)' : ' (belum)')), x.ok ? null : link('Lengkapi', function () { P.studio.jumpTo(x); }, { 'aria-label': 'Lengkapi: ' + x.text }));
      }));
    });
    return head('Unduh', 'Periksa kelengkapannya, lalu ambil dokumen, prompt, atau simpan proyeknya.').concat([
      list,
      el('h3', { class: 'field-heading' }, 'Dokumen'),
      row(el('div', { class: 'field' }, el('label', { for: 'paper' }, 'Ukuran kertas'), paper), form('design.fileCode', 'Kode di depan nama berkas (opsional)', 'text')),
      docOutput('rancangan', 'Rancangan bahan ajar A sampai E', 'Identitas, deskripsi, flowchart, implementasi, dan storyboard.'),
      docOutput('templat', 'Storyboard templat pelatihan', 'Empat kolom sesuai "Template Storyboard - SMK". Nama berkas: 1_storyboard.docx.'),
      docOutput('atribut', 'Atribut media', 'Judul, deskripsi, nama kreator, dan daftar sumber aset. Nama berkas: 4_atribut.docx.'),
      el('h3', { class: 'field-heading' }, 'Prompt untuk membangun media'),
      output('Prompt, storyboard.md, dan prompt thumbnail', 'Tempel promptnya ke AI pembuat kode. Lampirkan dokumen rancangan dan storyboard.md.', [
        btn('Lihat prompt', function () { P.previewView.show('prompt'); P.studio.showPane('preview'); }, { id: 'see-prompt' }), btn('Unduh storyboard.md', function () { P.previewView.download('storyboard'); }), btn('Unduh prompt thumbnail', function () { P.previewView.download('thumbnail'); }),
      ]),
      el('h3', { class: 'field-heading' }, 'Proyek dan preset'),
      output('Berkas proyek (.json)', 'Menyimpan semua isian beserta gambar scene. Pakai ini untuk pindah komputer atau berbagi dengan guru lain.', [
        btn('Simpan proyek', P.studio.exportProject, { id: 'preset-export' }), btn('Buka proyek', function () { byId('preset-file').click(); }, { id: 'preset-import' }),
      ]),
      output('Preset di browser ini', 'Muncul di daftar "Muat contoh atau preset" di atas.', P.studio.presetButtons()),
    ]);
  }

  var PANELS = { identitas: identity, deskripsi: description, flowchart: flowchart, implementasi: implementation, storyboard: storyboard, unduh: download };

  P.designView = {
    // Mengembalikan isi panel; refresh dipanggil setelah isinya terpasang di halaman.
    panel: function (step) { watchers = []; return PANELS[step] ? PANELS[step]().filter(Boolean) : []; },
    refresh: refresh,
    openScene: function (i) { opened[i] = true; },
    resetScenes: function () { opened = [true]; },
    init: function () {
      byId('scene-file').addEventListener('change', function (e) { var file = e.target.files[0]; e.target.value = ''; if (file) setImage(target, file); });
    },
  };
})(window.Portal = window.Portal || {});
