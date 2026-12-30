// Studio: 7 langkah, preset, dan formulir rinci langkah F. Isi langkah A sampai E dan Unduh ada di designView.js.
(function (P) {
  var el = P.dom.el;
  var byId = P.dom.byId;
  var BACKUP = { id: 'custom-backup', name: 'Cadangan draft terakhir' };
  var STEPS = [
    { id: 'identitas', no: 'A', label: 'Identitas' },
    { id: 'deskripsi', no: 'B', label: 'Deskripsi' },
    { id: 'flowchart', no: 'C', label: 'Flowchart' },
    { id: 'implementasi', no: 'D', label: 'Implementasi' },
    { id: 'storyboard', no: 'E', label: 'Storyboard' },
    { id: 'prompt', no: 'F', label: 'Prompt' },
    { id: 'unduh', no: '', label: 'Unduh' }, // nomornya diganti persentase kelengkapan
  ];
  // Kolom wajib yang diisi di langkah A; sisanya di langkah F.
  var IN_A = ['identity.title', 'identity.subject', 'identity.grade', 'hud.credits.author'].map(P.inputId);
  var active = 0;
  var groups = []; // kelompok langkah F yang terbuka

  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function get(path) { return P.getPath(P.state.config, path); }
  function filled(path) { return get(path).filter(function (s) { return s.trim(); }); }
  function focus(id) { var node = byId(id); if (node) node.focus(); }

  function undoable(message, previous) {
    P.dom.toast(message, { label: 'Urungkan', run: function () { P.state.replaceConfig(previous); } });
  }

  function findPreset(id) {
    var custom = P.storage.loadPresets().filter(function (p) { return p.id === id; })[0];
    if (custom) return { name: custom.name, config: P.sanitizeConfig(custom.config) };
    var config = P.clonePreset(id);
    return config && { name: config.meta.presetName, config: config };
  }

  // Isian yang sudah diubah disimpan ke satu slot cadangan sebelum ditimpa. Mengembalikan kalimat untuk pesan.
  function backup() {
    var config = P.state.config;
    var original = findPreset(config.meta.presetId);
    if (original && JSON.stringify(original.config) === JSON.stringify(config)) return '';
    var others = P.storage.loadPresets().filter(function (p) { return p.id !== BACKUP.id; });
    var saved = P.storage.keep(function (c) { return P.storage.savePresets(others.concat({ id: BACKUP.id, name: BACKUP.name, config: c })); }, config);
    return saved && ' Isian lama ada di "' + BACKUP.name + '"' + (saved === 'lengkap' ? '.' : ', tetapi gambar scene-nya tidak muat.');
  }

  function load(config, message) {
    var saved = backup();
    undoable(message + saved, P.state.replaceConfig(config));
  }

  // Karya lain dimuat: mulai lagi dari langkah A.
  function openWork(config, message) {
    P.designView.resetScenes();
    groups = [];
    load(config, message);
    goTo('identitas');
  }

  function startNew() {
    var genre = P.state.config.meta.genre;
    openWork(P.clonePreset('preset-kosong-' + genre), 'Formulir baru untuk ' + P.format.genreLabel(genre) + '.');
    P.studio.showPane('editor');
    focus('input-identity-title');
  }

  function fill() {
    undoable('Kolom wajib yang kosong terisi otomatis. Periksa dan sunting bila perlu.', P.state.replaceConfig(P.fillBlanks(P.state.config)));
  }

  // Tambah/hapus baris. Pesan diisi untuk penghapusan supaya bisa diurungkan.
  function change(run, focusId, message) {
    var previous = message && copy(P.state.config);
    run();
    P.state.emit(true);
    focus(focusId);
    if (message) undoable(message, previous);
  }

  // Kata untuk level, misi, dan tokoh mengikuti tipe media: Kegiatan/tahap/pembimbing, Bab/bagian/pemandu, dan seterusnya.
  function word(key) { return P.mediaTypes[P.state.config.meta.genre][key]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function setter(path) { return function (e) { P.state.updatePromptConfig(path, e.target.value); }; }

  /* ---------- Baris berulang ---------- */

  var MISSION_SOURCE = { 'gameplay.locations': 'location', 'flow.activityTypes': 'activityType' };

  function missionsUsing(path, value) {
    var key = MISSION_SOURCE[path];
    return key && value.trim() ? P.state.config.flow.levels.flatMap(function (l) { return l.missions; }).filter(function (m) { return m[key] === value; }) : [];
  }

  // Lokasi/jenis aktivitas yang diganti namanya ikut berganti di misi dan prolog yang memakainya.
  function renameInMissions(path, from, to) {
    var key = MISSION_SOURCE[path];
    if (!key || !from.trim() || !to.trim() || from === to || get(path).indexOf(from) !== -1) return;
    missionsUsing(path, from).forEach(function (m) { m[key] = to; });
    if (key === 'location' && P.state.config.flow.prologLocation === from) P.state.config.flow.prologLocation = to;
    P.state.emit(false);
  }

  function refreshMissionSelects() {
    byId('studio-panel').querySelectorAll('select[data-path]').forEach(function (s) { fillSelect(s, s.dataset.source, get(s.dataset.path)); });
  }

  function listField(field, label) {
    var id = P.inputId(field.path);
    var values = get(field.path);
    var rows = values.map(function (value, i) {
      var before = value;
      return el('div', { class: 'repeater-item' },
        el('input', {
          id: id + '-' + i, type: 'text', value: value, 'aria-label': label + ' ' + (i + 1),
          oninput: setter(field.path + '.' + i),
          onchange: function (e) { renameInMissions(field.path, before, e.target.value); if (e.target.value.trim()) before = e.target.value; refreshMissionSelects(); },
        }),
        el('button', {
          type: 'button', class: 'btn-icon', 'aria-label': 'Hapus ' + (value || label + ' ' + (i + 1)),
          onclick: function () {
            var used = missionsUsing(field.path, get(field.path)[i]).length;
            change(function () { get(field.path).splice(i, 1); }, id + '-add', used ? 'Baris dihapus, tetapi masih dipakai di ' + used + ' misi.' : 'Baris dihapus.');
          },
        }, '✕'));
    });
    return el('fieldset', { id: id, class: 'repeater' },
      el('legend', {}, label, field.req && el('span', { class: 'req' }, ' (wajib)')),
      rows,
      el('button', {
        id: id + '-add', type: 'button', class: 'btn btn-soft',
        onclick: function () { change(function () { get(field.path).push(''); }, id + '-' + values.length); },
      }, '+ Tambah'));
  }

  function fillSelect(select, source, value) {
    var list = filled(source);
    var opts = list.map(function (v) { return el('option', { value: v }, v); });
    if (!value) opts.unshift(el('option', { value: '' }, 'Pilih…'));
    else if (list.indexOf(value) === -1) opts.unshift(el('option', { value: value }, value + ' (tidak ada di daftar)'));
    select.replaceChildren.apply(select, opts);
    select.value = value;
  }

  function control(id, label, node) {
    return el('div', { class: 'field' }, el('label', { for: id }, label), node);
  }

  function missionCard(path, mission, li, mi) {
    function input(key, label, placeholder) {
      var id = P.inputId(path + '.' + key);
      return control(id, label, el('input', { id: id, type: 'text', value: mission[key], placeholder: placeholder, oninput: setter(path + '.' + key) }));
    }
    function select(key, label, source) {
      var id = P.inputId(path + '.' + key);
      var node = el('select', { id: id, 'data-path': path + '.' + key, 'data-source': source, onchange: setter(path + '.' + key) });
      fillSelect(node, source, mission[key]);
      return control(id, label, node);
    }
    var unit = word('unit');
    var goalId = P.inputId(path + '.goal');
    return el('div', { class: 'mission' },
      input('title', 'Judul ' + unit, cap(unit) + ' ' + (mi + 1) + ' — …'),
      select('location', 'Lokasi', 'gameplay.locations'),
      input('npc', cap(word('npc')), 'Nama tokoh'),
      select('activityType', 'Jenis aktivitas', 'flow.activityTypes'),
      control(goalId, 'Indikator atau KKTP', el('textarea', { id: goalId, rows: 2, value: mission.goal, oninput: setter(path + '.goal') })),
      el('button', {
        type: 'button', class: 'btn btn-soft', 'aria-label': 'Hapus ' + unit + ' ' + (mi + 1) + ' dari ' + word('level').toLowerCase() + ' ' + (li + 1),
        onclick: function () {
          change(function () { var ms = get('flow.levels')[li].missions; ms.splice(mi, 1); renumber(); }, 'add-mission-' + li, cap(unit) + ' dihapus.');
        },
      }, 'Hapus ' + unit));
  }

  function renumber() {
    get('flow.levels').forEach(function (l, i) {
      l.levelNumber = i + 1;
      if (new RegExp('^' + word('level') + ' \\d+$').test(l.levelTitle)) l.levelTitle = word('level') + ' ' + (i + 1);
      l.missions.forEach(function (m, j) { m.missionNumber = j + 1; });
    });
  }

  function levelsField(field, label) {
    var id = P.inputId(field.path);
    function emptyMission() {
      return { missionNumber: 0, title: '', location: filled('gameplay.locations')[0] || '', npc: '', activityType: filled('flow.activityTypes')[0] || '', goal: '' };
    }
    var levels = get(field.path).map(function (level, li) {
      var path = field.path + '.' + li;
      var titleId = P.inputId(path + '.levelTitle');
      var goalId = P.inputId(path + '.goal');
      var levelWord = word('level').toLowerCase();
      return el('div', { class: 'level' },
        el('div', { class: 'level-head' },
          control(titleId, 'Nama ' + levelWord, el('input', { id: titleId, type: 'text', value: level.levelTitle, oninput: setter(path + '.levelTitle') })),
          el('button', {
            type: 'button', class: 'btn btn-soft', 'aria-label': 'Hapus ' + levelWord + ' ' + (li + 1),
            onclick: function () { change(function () { get(field.path).splice(li, 1); renumber(); }, 'add-level', word('level') + ' dihapus.'); },
          }, 'Hapus ' + levelWord)),
        control(goalId, 'Tujuan Pembelajaran (TP)', el('textarea', { id: goalId, rows: 2, value: level.goal, oninput: setter(path + '.goal') })),
        level.missions.map(function (m, mi) { return missionCard(path + '.missions.' + mi, m, li, mi); }),
        el('button', {
          id: 'add-mission-' + li, type: 'button', class: 'btn btn-soft',
          onclick: function () {
            change(function () { get(field.path)[li].missions.push(emptyMission()); renumber(); }, P.inputId(path + '.missions.' + level.missions.length + '.title'));
          },
        }, '+ Tambah ' + word('unit')));
    });
    return el('fieldset', { id: id, class: 'repeater' },
      el('legend', {}, label, el('span', { class: 'req' }, ' (wajib)')),
      levels,
      el('button', {
        id: 'add-level', type: 'button', class: 'btn btn-soft',
        onclick: function () {
          var n = get(field.path).length;
          change(function () {
            get(field.path).push({ levelNumber: n + 1, levelTitle: word('level') + ' ' + (n + 1), goal: '', missions: [emptyMission()] });
            renumber();
          }, P.inputId(field.path + '.' + n + '.missions.0.title'));
        },
      }, '+ Tambah ' + word('level').toLowerCase()));
  }

  /* ---------- Kolom biasa ---------- */

  function renderField(field) {
    var config = P.state.config;
    if (field.type === 'heading') return el('h3', { class: 'field-heading' }, field.label);
    if (field.show && !field.show(config)) return null;
    var id = P.inputId(field.path);
    var label = P.fieldLabel(field, config.meta.genre);
    var value = get(field.path);
    if (field.type === 'list') return listField(field, label);
    if (field.type === 'levels') return levelsField(field, label);
    if (field.type === 'checkbox') {
      return el('label', { class: 'toggle' },
        el('input', {
          id: id, type: 'checkbox', role: 'switch', checked: value,
          onchange: function (e) { get(field.path.replace(/\.[^.]+$/, ''))[field.path.split('.').pop()] = e.target.checked; P.state.emit(true); focus(id); },
        }),
        el('span', {}, label));
    }
    var attrs = { id: id, value: value, 'aria-required': field.req ? 'true' : null, oninput: setter(field.path) };
    var node;
    if (field.type === 'textarea') {
      node = el('textarea', Object.assign(attrs, { rows: field.rows || 3 }));
    } else if (field.type === 'number') {
      node = el('input', Object.assign(attrs, {
        type: 'number', min: 0, step: 1, inputmode: 'numeric',
        oninput: function (e) { P.state.updatePromptConfig(field.path, P.toNumber(e.target.value)); },
      }));
    } else {
      node = el('input', Object.assign(attrs, { type: 'text', list: field.list ? 'list-' + field.list : null }));
    }
    return el('div', { class: 'field' + (field.type === 'number' ? ' field-short' : '') },
      el('label', { for: id }, label, field.req && el('span', { class: 'req' }, ' (wajib)')), node);
  }

  /* ---------- Langkah ---------- */

  function promptPanel() {
    return [
      el('h2', {}, 'F. Prompt Pembangun Media'),
      el('p', { class: 'muted' }, 'Aturan teknis untuk AI yang membangun medianya. Isinya sudah disiapkan sesuai tipe media, jadi ubah yang perlu saja.'),
      el('div', { id: 'prompt-missing', class: 'note' }, el('span', {}), ' ', el('button', { id: 'prompt-fill', type: 'button', class: 'link', onclick: function () { fill(); byId('group-0').firstChild.focus(); } }, 'Lengkapi otomatis')),
    ].concat(P.formTabs.map(function (tab, i) {
      return el('details', { id: 'group-' + i, class: 'more', open: groups[i], ontoggle: function (e) { groups[i] = e.target.open; } },
        el('summary', {}, 'F' + (i + 1) + '. ' + tab.title, el('span', { id: 'group-state-' + i, class: 'more-state' })),
        el('p', { class: 'muted' }, tab.desc), tab.fields.map(renderField));
    }));
  }

  function renderPanel() {
    var step = STEPS[active];
    var panel = byId('studio-panel');
    byId('studio-start').hidden = step.id !== 'identitas';
    panel.setAttribute('aria-labelledby', 'step-' + step.id);
    var nodes = P.designView.panel(step.id);
    panel.replaceChildren.apply(panel, step.id === 'prompt' ? promptPanel() : nodes);
    panel.querySelector('h2').tabIndex = -1;
    P.designView.refresh();
    byId('studio-prev').disabled = active === 0;
    var next = STEPS[active + 1];
    byId('studio-next').hidden = !next;
    byId('studio-next').textContent = next ? 'Lanjut: ' + next.label : '';
  }

  // missing = kolom wajib prompt yang masih kosong.
  function renderTabs(missing) {
    var checks = P.checkDesign(P.state.config);
    STEPS.forEach(function (step, i) {
      // Kolom wajib yang diisi di langkah A sudah dihitung di sana.
      var left = step.id === 'prompt' ? missing.filter(function (m) { return IN_A.indexOf(m.fieldId) === -1; }).length
        : checks.filter(function (x) { return x.step === step.id && !x.ok; }).length;
      var button = byId('step-' + step.id);
      button.setAttribute('aria-selected', String(i === active));
      button.tabIndex = i === active ? 0 : -1;
      button.classList.toggle('has-missing', left > 0);
      button.lastChild.textContent = left ? ', ' + left + ' belum lengkap' : '';
    });
    byId('step-unduh').firstChild.textContent = Math.floor(100 * checks.filter(function (x) { return x.ok; }).length / checks.length) + '%';
    if (STEPS[active].id !== 'prompt') return;
    byId('prompt-missing').hidden = !missing.length;
    byId('prompt-missing').firstChild.textContent = missing.length + ' kolom wajib masih kosong.';
    P.formTabs.forEach(function (tab, i) {
      var left = missing.filter(function (m) { return m.tabIndex === i; }).length;
      byId('group-state-' + i).textContent = left ? left + ' kolom kosong' : '';
    });
  }

  function goTo(step) {
    active = typeof step === 'number' ? Math.min(Math.max(step, 0), STEPS.length - 1) : STEPS.findIndex(function (s) { return s.id === step; });
    renderPanel();
    P.previewView.follow(STEPS[active].id);
  }

  /* ---------- Preset ---------- */

  function currentPreset() {
    var id = P.state.config.meta.presetId;
    return P.presets.concat(P.storage.loadPresets()).filter(function (p) { return p.id === id; })[0];
  }

  function renderPresets() {
    var select = byId('preset-select');
    var custom = P.storage.loadPresets();
    var known = currentPreset();
    var names = P.presets.map(function (p) { return p.group; }).filter(function (g, i, all) { return all.indexOf(g) === i; });
    function group(label, list) {
      return el('optgroup', { label: label }, list.map(function (p) { return el('option', { value: p.id }, p.name); }));
    }
    // Dari 12 formulir kosong, hanya milik tipe yang dipakai yang ditawarkan.
    var groups = names.map(function (g) { return group(g, P.presets.filter(function (p) { return p.group === g && (!/^preset-kosong-/.test(p.id) || p.id === 'preset-kosong-' + P.state.config.meta.genre); })); });
    select.replaceChildren.apply(select, [known ? '' : el('option', { value: '' }, 'Isian saat ini')].concat(groups, custom.length ? group('Preset saya', custom) : ''));
    select.value = known ? known.id : '';
  }

  function loadPreset(id) {
    var preset = findPreset(id);
    if (preset) openWork(preset.config, 'Preset "' + preset.name + '" dimuat.');
  }

  function savePreset() {
    var list = P.storage.loadPresets();
    var config = copy(P.state.config);
    var name = config.identity.title.trim() || 'Tanpa judul';
    var existing = list.filter(function (p) { return p.name === name; })[0];
    var id = existing ? existing.id : 'custom-' + Date.now();
    Object.assign(config.meta, { presetId: id, presetName: name });
    if (existing) existing.config = config;
    else list.push({ id: id, name: name, config: config });
    if (!P.storage.savePresets(list)) {
      P.dom.toast('Preset gagal disimpan: penyimpanan browser diblokir atau penuh. Pakai Simpan proyek (.json).');
      return;
    }
    Object.assign(P.state.config.meta, config.meta);
    P.state.emit(true);
    P.dom.toast(existing ? 'Preset "' + name + '" diperbarui.' : 'Preset "' + name + '" disimpan di browser ini.');
  }

  function deletePreset() {
    var before = P.storage.loadPresets();
    var id = P.state.config.meta.presetId;
    P.storage.savePresets(before.filter(function (p) { return p.id !== id; }));
    P.state.emit(true);
    byId('preset-save').focus();
    P.dom.toast('Preset dihapus. Isi formulir tetap ada.', { label: 'Urungkan', run: function () { P.storage.savePresets(before); P.state.emit(true); } });
  }

  function exportProject() {
    P.exporter.downloadTextFile(JSON.stringify(P.state.config, null, 2), 'proyek-' + P.format.slugify(P.state.config.identity.title) + '.json', 'application/json');
    P.dom.toast('Proyek disimpan sebagai berkas .json di folder unduhan.');
  }

  P.studio = {
    load: load,
    loadPreset: loadPreset,
    startNew: startNew,
    fill: fill,
    change: change,
    undoable: undoable,
    renderField: renderField,
    renderTabs: renderTabs,
    exportProject: exportProject,

    // Letak kolom wajib di formulir: "A" atau "F4".
    placeOf: function (item) { return IN_A.indexOf(item.fieldId) !== -1 ? 'A' : 'F' + (item.tabIndex + 1); },

    // item: butir daftar periksa ({ step, fieldId }) atau kolom wajib yang kosong ({ fieldId, tabIndex }).
    jumpTo: function (item) {
      if (item.step === 'prompt') item = P.compilePrompt(P.state.config).missingFields[0] || item;
      if (item.tabIndex !== undefined) groups[item.tabIndex] = true;
      goTo(item.step || (IN_A.indexOf(item.fieldId) !== -1 ? 'identitas' : 'prompt'));
      P.studio.showPane('editor');
      var node = byId(item.fieldId) || byId('studio-panel').querySelector('h2');
      if (node.tagName === 'FIELDSET') node = node.querySelector('input, select, button');
      node.focus();
      node.scrollIntoView({ block: 'center' });
    },

    // Ponsel dan tablet hanya menampilkan satu panel.
    showPane: function (pane) {
      byId('studio-layout').dataset.pane = pane;
      ['editor', 'preview'].forEach(function (p) { byId('pane-' + p).setAttribute('aria-pressed', String(p === pane)); });
      P.previewView.reveal();
    },

    // Tanpa izin clipboard, teksnya diunduh supaya tidak hilang.
    copyText: function (text, message, filename) {
      return P.exporter.copyToClipboard(text).then(function (ok) {
        if (!ok) P.exporter.downloadTextFile(text, filename);
        P.dom.toast(ok ? message : 'Browser menolak akses clipboard, jadi teksnya diunduh sebagai ' + filename + '.');
      });
    },

    presetButtons: function () {
      var known = currentPreset();
      function button(id, label, onclick) { return el('button', { id: id, type: 'button', class: 'btn btn-soft', onclick: onclick }, label); }
      return [
        button('preset-save', 'Simpan sebagai preset', savePreset),
        known && button('preset-reload', 'Muat ulang "' + known.name + '"', function () { loadPreset(known.id); }),
        known && !known.group && button('preset-delete', 'Hapus "' + known.name + '"', deletePreset),
      ].filter(Boolean);
    },

    init: function () {
      function options(id, list) { byId(id).append.apply(byId(id), list.map(function (s) { return el('option', { value: s }); })); }
      options('list-subjects', P.school.subjects);
      options('list-departments', P.school.departments.filter(function (d) { return d.code !== 'UMUM'; }).map(function (d) { return d.name; }));
      options('list-models', P.designData.models);
      options('list-image-styles', P.designData.imageStyles);
      options('list-image-sources', P.designData.imageSources);

      var tabs = byId('studio-tabs');
      tabs.append.apply(tabs, STEPS.map(function (step, i) {
        return el('button', { id: 'step-' + step.id, type: 'button', role: 'tab', class: 'step', title: step.label, 'aria-controls': 'studio-panel', onclick: function () { goTo(i); } },
          el('span', { class: 'step-no' }, step.no), ' ', el('span', { class: 'step-label' }, step.label), el('span', { class: 'sr-only' }));
      }));
      function step(by) { goTo(active + by); focus('step-' + STEPS[active].id); }
      tabs.addEventListener('keydown', function (e) {
        var by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (by) { e.preventDefault(); step(by); }
      });
      byId('studio-prev').addEventListener('click', function () { step(-1); tabs.scrollIntoView({ block: 'nearest' }); });
      byId('studio-next').addEventListener('click', function () { step(1); tabs.scrollIntoView({ block: 'nearest' }); });

      byId('pane-editor').addEventListener('click', function () { P.studio.showPane('editor'); });
      byId('pane-preview').addEventListener('click', function () { P.studio.showPane('preview'); });

      byId('preset-select').addEventListener('change', function (e) { loadPreset(e.target.value); });
      byId('studio-new').addEventListener('click', startNew);
      byId('word-quick').addEventListener('click', function () { P.exporter.downloadWord(P.state.config, P.state.config.design.format); });
      byId('preset-file').addEventListener('change', function (e) {
        var file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        P.exporter.importConfigJson(file).then(function (config) { openWork(config, 'Proyek dibuka.'); }, function (err) { P.dom.toast(err.message); });
      });

      P.state.subscribe(function (config, structural) {
        if (structural) { P.importer.renderTypes(); renderPresets(); renderPanel(); }
        else P.designView.refresh();
      });
      P.importer.init();
      P.aiView.init();
      P.designView.init();
      renderPresets();
      renderPanel();
    },
  };
})(window.Portal = window.Portal || {});
