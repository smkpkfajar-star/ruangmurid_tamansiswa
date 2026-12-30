// Pembuka Studio: memilih kategori dan tipe media, lalu mengisi formulir dari berkas mengajar.
(function (P) {
  var el = P.dom.el;
  var byId = P.dom.byId;
  var category = ''; // kategori yang sedang dilihat; kosong = kategori tipe yang dipakai
  var files = []; // { name, note, error, doc }
  var result = null; // hasil P.analyzeFiles
  var goals = [];
  var sections = [];
  var touched = false; // guru sudah mengubah centang materi, jadi jangan ditimpa saran

  function fill(id, children) { var box = byId(id); box.replaceChildren.apply(box, children); }
  function genre(id) { return P.school.genres.filter(function (g) { return g.id === id; })[0]; }

  /* ---------- Kategori dan tipe ---------- */

  function renderTypes() {
    var used = P.state.config.meta.genre;
    var open = category || genre(used).category;
    fill('type-categories', P.mediaCategories.map(function (c) {
      return el('button', { id: 'category-' + c.id, type: 'button', class: 'chip', 'aria-pressed': String(c.id === open), onclick: function () { category = c.id; renderTypes(); byId('category-' + c.id).focus(); } }, c.label);
    }));
    byId('type-note').textContent = P.mediaCategories.filter(function (c) { return c.id === open; })[0].desc;
    fill('type-list', P.school.genres.filter(function (g) { return g.category === open; }).map(function (g) {
      return el('button', { id: 'type-' + g.id, type: 'button', class: 'choice', 'aria-pressed': String(g.id === used), onclick: function () { pickType(g); } }, el('strong', {}, g.label), el('span', {}, g.desc));
    }));
  }

  // Contoh atau formulir kosong yang belum disentuh diganti templat kosong tipe baru; isian guru dipertahankan.
  function pickType(g) {
    var config = P.state.config;
    if (g.id === config.meta.genre) return;
    var original = P.clonePreset(config.meta.presetId);
    var untouched = original && JSON.stringify(original) === JSON.stringify(config);
    var mine = JSON.parse(JSON.stringify(config));
    P.studio.load(untouched ? P.clonePreset('preset-kosong-' + g.id) : P.changeType(mine, g.id) || mine, 'Tipe media: ' + g.label + '.');
    byId('type-' + g.id).focus();
  }

  /* ---------- Berkas ---------- */

  function addFiles(list) {
    Array.from(list).forEach(function (file) {
      var item = { name: file.name, note: 'Membaca…' };
      files.push(item);
      renderFiles();
      P.readFile(file, function (n, all) { item.note = 'Membaca halaman ' + n + ' dari ' + all + '…'; renderFiles(); })
        .then(function (doc) { item.doc = doc; item.note = 'Terbaca'; }, function (err) { item.error = err.message; })
        .then(function () { renderFiles(); if (files.indexOf(item) !== -1) analyze(); });
    });
  }

  function renderFiles() {
    fill('import-files', files.map(function (item) {
      return el('li', {}, el('span', {}, el('strong', {}, item.name), ' ', item.error || item.note),
        el('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Hapus ' + item.name, onclick: function () { files.splice(files.indexOf(item), 1); renderFiles(); analyze(); byId('import-pick').focus(); } }, '✕'));
    }));
  }

  function analyze() {
    var docs = files.map(function (f) { return f.doc; }).filter(Boolean);
    result = docs.length ? P.analyzeFiles(docs) : null;
    goals = result && result.goals.length ? [0] : [];
    sections = result ? P.suggestSections(result, goals) : [];
    touched = false;
    byId('import-status').textContent = result ? summary() : '';
    renderResult();
  }

  function summary() {
    var id = result.identity;
    var facts = [id.subject, id.phase && 'Fase ' + id.phase, id.author].filter(Boolean).join(', ');
    if (!result.goals.length && !result.sections.length) return 'TP dan materi tidak dikenali di berkas ini. Pakai templat Word di atas, atau isi formulir di bawah langsung.';
    return 'Ditemukan ' + result.goals.length + ' tujuan dan ' + result.sections.length + ' bagian materi' + (facts ? ' (' + facts + ')' : '') + '. Periksa pilihannya, lalu jadikan prompt.';
  }

  function pickList(id, title, note, items, picked, onPick) {
    if (!items.length) return null;
    return el('fieldset', { id: id, class: 'repeater' }, el('legend', {}, title), el('p', { class: 'muted' }, note),
      el('div', { class: 'pick-list' }, items.map(function (item, i) {
        return el('label', { class: 'pick' }, el('input', {
          type: 'checkbox', checked: picked.indexOf(i) !== -1,
          onchange: function (e) {
            var next = picked.filter(function (n) { return n !== i; }).concat(e.target.checked ? i : []).sort(function (a, b) { return a - b; });
            onPick(next);
            renderResult();
            byId(id).querySelectorAll('input')[i].focus();
          },
        }), el('span', {}, item));
      })));
  }

  function renderResult() {
    if (!result) { fill('import-result', []); return; }
    var top = byId('import-result').querySelectorAll('.pick-list');
    var scrolls = Array.from(top).map(function (n) { return n.scrollTop; });
    fill('import-result', [
      pickList('import-goals', 'Tujuan Pembelajaran', 'Pilih satu saja jika bisa. Satu media sebaiknya untuk satu tujuan.', result.goals.map(function (g) {
        return [g.code, g.text || g.element || g.topics.join(', '), g.hours && '(' + g.hours + ' JP)'].filter(Boolean).join(' ');
      }), goals, function (next) { goals = next; if (!touched) sections = P.suggestSections(result, goals); }),
      pickList('import-sections', 'Materi yang dipakai', 'Bagian yang cocok dengan tujuan terpilih sudah dicentang.', result.sections.map(function (s) {
        return s.title + ' (' + s.text.length.toLocaleString('id-ID') + ' huruf)';
      }), sections, function (next) { sections = next; touched = true; }),
      result.goals.length || result.sections.length ? el('button', { id: 'import-apply', type: 'button', class: 'btn btn-primary', disabled: !goals.length && !sections.length, onclick: apply }, 'Jadikan prompt') : null,
    ].filter(Boolean));
    byId('import-result').querySelectorAll('.pick-list').forEach(function (n, i) { n.scrollTop = scrolls[i] || 0; });
  }

  function apply() {
    P.studio.load(P.configFromFiles(P.state.config, result, goals, sections), 'Formulir, dokumen, dan prompt terisi dari ' + result.files.length + ' berkas.');
    P.previewView.show('prompt');
    P.studio.showPane('preview');
    byId('studio-layout').scrollIntoView({ block: 'start' });
  }

  P.importer = {
    // Formulir berganti dari luar panel ini: kategori kembali mengikuti tipe yang dipakai.
    renderTypes: function () { category = ''; renderTypes(); },
    init: function () {
      byId('import-pick').addEventListener('click', function () { byId('import-file').click(); });
      byId('import-file').addEventListener('change', function (e) { var list = Array.from(e.target.files); e.target.value = ''; addFiles(list); });
      var zone = byId('import-zone');
      zone.addEventListener('dragover', function (e) { e.preventDefault(); });
      zone.addEventListener('drop', function (e) { e.preventDefault(); addFiles(e.dataTransfer.files); });
      renderTypes();
    },
  };
})(window.Portal = window.Portal || {});
