(function (P) {
  var el = P.dom.el;
  var byId = P.dom.byId;
  var EMPTY = { q: '', department: '', grade: '', genre: '', kind: '' };
  var filters = Object.assign({}, EMPTY);

  function department(code) {
    return P.school.departments.filter(function (d) { return d.code === code; })[0] || { code: code, name: code };
  }

  // Hanya media yang sudah bisa dimainkan yang tampil. Entri dengan playUrl kosong adalah draf.
  function ready() { return (P.CATALOG_ITEMS || []).filter(function (item) { return item.playUrl; }); }

  // Pilihan filter tanpa media tidak ditawarkan, supaya tidak berujung hasil kosong.
  function inUse(key, value) { return ready().some(function (item) { return item[key] === value; }); }

  // Guru kadang menulis satu teks, bukan daftar; keduanya diterima.
  function asList(v) { return [].concat(v || []); }

  function matches(item) {
    var words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
    var haystack = [item.title, item.subject, item.author, item.summary, P.format.genreLabel(item.genre), item.department, asList(item.tags).join(' ')].join(' ').toLowerCase();
    return words.every(function (w) { return haystack.indexOf(w) !== -1; }) &&
      ['department', 'grade', 'genre'].every(function (k) { return !filters[k] || item[k] === filters[k]; }) &&
      (filters.kind !== 'template' || item.promptPresetId);
  }

  function badges(item) {
    var d = department(item.department);
    return el('div', { class: 'badges' },
      el('span', { class: 'badge', style: 'background:' + d.colorBg + ';color:' + d.colorText, title: d.name }, d.code),
      el('span', { class: 'badge' }, 'Kelas ' + item.grade),
      el('span', { class: 'badge' }, P.format.genreLabel(item.genre)));
  }

  function playControl(item, label) {
    var name = label + ': ' + item.title;
    return item.embeddable
      ? el('button', { type: 'button', class: 'btn btn-primary', 'aria-label': name, onclick: function () { openPlayer(item); } }, label)
      : el('a', { class: 'btn btn-primary', href: item.playUrl, target: '_blank', rel: 'noopener', 'aria-label': name }, label);
  }

  function card(item) {
    return el('article', { class: 'media-card' },
      el('img', { class: 'media-thumb', src: item.thumbnail, alt: '', width: 640, height: 360, loading: 'lazy' }),
      el('div', { class: 'media-body' },
        badges(item),
        el('h3', {}, item.title),
        el('p', { class: 'muted' }, item.subject),
        el('p', { class: 'media-author' }, 'Oleh ' + item.author),
        el('div', { class: 'media-actions' },
          playControl(item, 'Mainkan'),
          el('button', { type: 'button', class: 'btn btn-soft', 'aria-label': 'Detail: ' + item.title, onclick: function () { openDetail(item); } }, 'Detail'))));
  }

  function renderGrid() {
    var all = ready();
    var items = all.filter(matches);
    byId('catalog-count').textContent = items.length + ' dari ' + all.length + ' media';
    byId('catalog-reset').hidden = Object.keys(EMPTY).every(function (k) { return !filters[k]; });
    byId('catalog-grid').replaceChildren.apply(byId('catalog-grid'), items.map(card));
    byId('catalog-empty').hidden = items.length > 0;
  }

  function renderTools() {
    var chips = [{ code: '', name: 'Semua Jurusan' }].concat(P.school.departments.filter(function (d) { return inUse('department', d.code); })).map(function (d) {
      return el('button', {
        type: 'button', class: 'chip', title: d.name, 'aria-pressed': String(filters.department === d.code),
        onclick: function () { filters.department = d.code; sync(); },
      }, d.code || d.name);
    });
    byId('catalog-chips').replaceChildren.apply(byId('catalog-chips'), chips);
    byId('catalog-search').value = filters.q;
    ['grade', 'genre', 'kind'].forEach(function (k) { byId('catalog-' + k).value = filters[k]; });
  }

  function sync() {
    var focused = document.activeElement && document.activeElement.title;
    renderTools();
    renderGrid();
    // Chip dibuat ulang, jadi fokus keyboard dikembalikan.
    byId('catalog-chips').childNodes.forEach(function (chip) { if (focused && chip.title === focused) chip.focus(); });
  }

  function openDetail(item) {
    var dialog = byId('detail-dialog');
    var goals = asList(item.learningObjectives);
    byId('detail-title').textContent = item.title;
    byId('detail-body').replaceChildren(
      badges(item),
      el('p', {}, item.summary),
      goals.length ? el('h3', {}, 'Tujuan Pembelajaran') : '',
      goals.length ? el('ul', {}, goals.map(function (o) { return el('li', {}, o); })) : '',
      el('dl', { class: 'facts' }, [
        ['Mata pelajaran', item.subject],
        ['Kelas', item.grade + (item.phase ? ' (' + item.phase + ')' : '')],
        ['KKM', item.kkm || P.school.defaultKkm],
        ['Durasi', item.duration],
        ['Kontrol', item.controls],
        ['Pembuat', item.author],
        ['Diperbarui', item.updatedAt && P.format.date(item.updatedAt)],
      ].filter(function (row) { return row[1]; }).map(function (row) { return el('div', {}, el('dt', {}, row[0]), el('dd', {}, row[1])); })),
      el('div', { class: 'dialog-actions' },
        playControl(item, 'Mainkan Media'),
        el('a', { class: 'btn btn-soft', href: item.playUrl, target: '_blank', rel: 'noopener' }, 'Buka di Tab Baru'),
        item.promptPresetId ? el('button', {
          type: 'button', class: 'btn btn-accent',
          onclick: function () { dialog.close(); P.studio.loadPreset(item.promptPresetId); P.previewView.show('prompt'); location.hash = '#studio'; },
        }, 'Gunakan sebagai Basis Prompt') : ''));
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function openPlayer(item) {
    byId('detail-dialog').close();
    var dialog = byId('player-dialog');
    // Token sandbox tidak mengenal layar penuh; izinnya lewat atribut allow.
    var frame = el('iframe', {
      src: item.playUrl, title: item.title, class: 'player-frame',
      sandbox: 'allow-scripts allow-same-origin allow-pointer-lock', allow: 'fullscreen; autoplay',
      onload: function () { frame.focus(); }, // supaya WASD/Spasi langsung masuk ke game, bukan ke tombol Tutup
    });
    var hint = el('span', { class: 'muted' }, 'Media tidak tampil? Buka di tab baru.');
    byId('player-title').textContent = item.title;
    byId('player-body').replaceChildren(
      frame,
      el('div', { class: 'dialog-actions' },
        document.fullscreenEnabled ? el('button', { type: 'button', class: 'btn btn-primary', onclick: function () {
          frame.requestFullscreen().catch(function () { hint.textContent = 'Browser menolak layar penuh. Buka di tab baru.'; });
        } }, 'Layar Penuh') : '',
        el('a', { class: 'btn btn-soft', href: item.playUrl, target: '_blank', rel: 'noopener' }, 'Buka di Tab Baru'),
        hint));
    dialog.showModal();
  }

  function options(select, first, list) {
    select.append.apply(select, [el('option', { value: '' }, first)].concat(list.map(function (o) { return el('option', { value: o[0] }, o[1]); })));
  }

  P.catalogView = {
    init: function () {
      byId('catalog-error').hidden = !!P.CATALOG_ITEMS;
      options(byId('catalog-grade'), 'Semua kelas', P.school.grades.filter(function (g) { return inUse('grade', g); }).map(function (g) { return [g, 'Kelas ' + g]; }));
      options(byId('catalog-genre'), 'Semua genre', P.school.genres.filter(function (g) { return inUse('genre', g.id); }).map(function (g) { return [g.id, g.label]; }));
      options(byId('catalog-kind'), 'Semua media', [['template', 'Punya template prompt']]);
      byId('catalog-search').addEventListener('input', function (e) { filters.q = e.target.value; renderGrid(); });
      ['grade', 'genre', 'kind'].forEach(function (k) {
        byId('catalog-' + k).addEventListener('change', function (e) { filters[k] = e.target.value; renderGrid(); });
      });
      byId('catalog-reset').addEventListener('click', function () {
        filters = Object.assign({}, EMPTY);
        sync();
        byId('catalog-title').focus();
      });
      // Kosongkan iframe agar suara game berhenti.
      byId('player-dialog').addEventListener('close', function () { byId('player-body').replaceChildren(); });
      sync();
    },
  };
})(window.Portal = window.Portal || {});
