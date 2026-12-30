(function (P) {
  var byId = P.dom.byId;
  var VIEWS = { katalog: 'Katalog Media', studio: 'Studio Prompt', panduan: 'Panduan' };

  function route(event) {
    var name = location.hash.slice(1);
    if (!VIEWS[name]) name = 'katalog';
    Object.keys(VIEWS).forEach(function (v) {
      byId('view-' + v).hidden = v !== name;
      var link = document.querySelector('.nav a[href="#' + v + '"]');
      if (v === name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = VIEWS[name] + ' — ' + P.school.portalTitle;
    toggleMenu(false);
    if (event) {
      window.scrollTo(0, 0);
      byId('view-' + name).querySelector('h1').focus({ preventScroll: true });
    }
  }

  function toggleMenu(open) {
    byId('nav').classList.toggle('open', open);
    byId('menu-toggle').setAttribute('aria-expanded', String(open));
  }

  function initTheme() {
    var root = document.documentElement;
    var button = byId('theme-toggle');
    function label() { button.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'); }
    button.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      P.storage.saveTheme(root.dataset.theme);
      label();
    });
    label();
  }

  var SAVED = {
    'lengkap': 'Tersimpan otomatis di browser ini.',
    'tanpa gambar': 'Tulisan tersimpan otomatis, tetapi gambar scene tidak muat di browser ini. Simpan proyeknya supaya gambar tidak hilang.',
    '': 'Tidak tersimpan otomatis: penyimpanan browser diblokir atau penuh. Simpan proyeknya sebelum menutup halaman.',
  };

  function initAutosave() {
    var dirty = false;
    var last = 'lengkap';
    function save() {
      if (!dirty) return;
      dirty = false;
      var saved = P.storage.saveDraft(P.state.config);
      if (saved === last) return;
      last = saved;
      byId('save-status').textContent = SAVED[saved];
      if (saved !== 'lengkap') P.dom.toast(SAVED[saved], { label: 'Simpan proyek', run: P.studio.exportProject });
    }
    var later = P.dom.debounce(save, 400);
    P.state.subscribe(function () { dirty = true; later(); });
    window.addEventListener('pagehide', save);
  }

  document.querySelectorAll('[data-school]').forEach(function (node) { node.textContent = P.school[node.dataset.school]; });
  P.catalogView.init();
  P.studio.init();
  P.previewView.init();
  P.guideView.init();
  initAutosave();
  initTheme();
  byId('menu-toggle').addEventListener('click', function () { toggleMenu(!byId('nav').classList.contains('open')); });
  // Mengetuk menu halaman yang sedang aktif tidak memicu hashchange.
  byId('nav').addEventListener('click', function () { toggleMenu(false); });
  byId('hero-browse').addEventListener('click', function () { byId('catalog-tools').scrollIntoView(); byId('catalog-title').focus({ preventScroll: true }); });
  // Berkas yang jatuh di luar kotaknya tidak boleh membuka diri dan menggantikan halaman ini.
  ['dragover', 'drop'].forEach(function (type) {
    document.addEventListener(type, function (e) { if (Array.from(e.dataTransfer.types).indexOf('Files') !== -1) e.preventDefault(); });
  });
  window.addEventListener('hashchange', route);
  route();
})(window.Portal = window.Portal || {});
