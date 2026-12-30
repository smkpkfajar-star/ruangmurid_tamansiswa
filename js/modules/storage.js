// localStorage bisa diblokir (mode privat, kebijakan lab): semua akses dibungkus try/catch.
(function (P) {
  var KEYS = {
    draft: 'portal_media_draft_v1',
    presets: 'portal_media_custom_presets_v1',
    theme: 'portal_media_theme_v1',
  };

  function get(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Gambar scene bisa melebihi jatah penyimpanan browser. Teksnya tetap diselamatkan.
  // Hasilnya 'lengkap', 'tanpa gambar', atau '' jika gagal.
  function keep(save, config) {
    if (save(config)) return 'lengkap';
    if (!config.design.scenes.some(function (s) { return s.image; })) return '';
    var scenes = config.design.scenes.map(function (s) { return Object.assign({}, s, { image: '' }); });
    return save(Object.assign({}, config, { design: Object.assign({}, config.design, { scenes: scenes }) })) ? 'tanpa gambar' : '';
  }

  P.storage = {
    keep: keep,
    loadDraft: function () { return get(KEYS.draft, null); },
    saveDraft: function (config) { return keep(function (c) { return set(KEYS.draft, c); }, config); },
    loadPresets: function () {
      var list = get(KEYS.presets, []);
      return Array.isArray(list) ? list.filter(function (p) { return p && p.id && p.name && p.config; }) : [];
    },
    savePresets: function (list) { return set(KEYS.presets, list); },
    saveTheme: function (theme) { return set(KEYS.theme, theme); },
  };
})(window.Portal = window.Portal || {});
