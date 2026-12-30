// State tunggal + pub/sub. Semua data dari luar (draft, preset tersimpan, impor) lewat sanitizeConfig.
(function (P) {
  var DEFAULT_ID = 'preset-misi-agripreneur';

  function isObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function isScalar(v) { return typeof v === 'string' || typeof v === 'number'; }

  function number(v) {
    var n = Number(v);
    return v === '' || v === null || !isFinite(n) || n < 0 ? '' : n;
  }

  function levels(list) {
    return list.filter(isObject).map(function (l, li) {
      return {
        levelNumber: li + 1,
        levelTitle: isScalar(l.levelTitle) ? String(l.levelTitle) : 'Level ' + (li + 1),
        goal: isScalar(l.goal) ? String(l.goal) : '',
        missions: (Array.isArray(l.missions) ? l.missions : []).filter(isObject).map(function (m, mi) {
          var out = { missionNumber: mi + 1 };
          ['title', 'location', 'npc', 'activityType', 'goal'].forEach(function (k) { out[k] = isScalar(m[k]) ? String(m[k]) : ''; });
          return out;
        }),
      };
    });
  }

  // Baris berisi objek. Kunci di luar daftar dibuang.
  function rows(list, keys) {
    return list.filter(isObject).map(function (row) {
      var out = {};
      keys.forEach(function (k) { out[k] = isScalar(row[k]) ? String(row[k]) : ''; });
      return out;
    });
  }

  var ROWS = {
    levels: levels,
    extras: function (list) { return rows(list, ['label', 'value']); },
    schedule: function (list) {
      return list.filter(isObject).map(function (r) {
        var weeks = (Array.isArray(r.weeks) ? r.weeks : []).map(Number).filter(function (n, i, all) { return n % 1 === 0 && n > 0 && n <= P.maxWeeks && all.indexOf(n) === i; });
        return { activity: isScalar(r.activity) ? String(r.activity) : '', weeks: weeks };
      });
    },
    // Gambar hanya boleh tertanam: alamat luar bisa melacak pembuka berkas dan gagal tanpa internet.
    scenes: function (list) {
      return rows(list, P.sceneKeys).map(function (s) { if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(s.image)) s.image = ''; return s; });
    },
  };

  // Hanya kunci yang ada di template yang diambil; tipe yang salah diganti nilai template.
  function fit(input, template, key) {
    if (Array.isArray(template)) {
      if (!Array.isArray(input)) return copy(template);
      return ROWS[key] ? ROWS[key](input) : input.filter(isScalar).map(String);
    }
    if (isObject(template)) {
      var src = isObject(input) ? input : {};
      var out = {};
      Object.keys(template).forEach(function (k) {
        out[k] = fit(Object.prototype.hasOwnProperty.call(src, k) ? src[k] : undefined, template[k], k);
      });
      return out;
    }
    if (typeof template === 'boolean') return typeof input === 'boolean' ? input : template;
    if (input === undefined) return template;
    if (typeof template === 'number') return number(input);
    return isScalar(input) ? String(input) : template;
  }

  P.toNumber = number;

  P.sanitizeConfig = function (input) {
    var genre = input && input.meta && input.meta.genre;
    if (!Object.prototype.hasOwnProperty.call(P.mediaTypes, genre)) genre = 'rpg-2d';
    // Data yang hilang diisi dari preset bawaan bergenre sama.
    var template = P.clonePreset(P.presets.filter(function (p) { return p.genre === genre; })[0].id);
    // Adegan preset contoh tidak boleh menempel ke karya lain yang belum punya isian thumbnail.
    template.thumbnail = { title: '', scene: '', colors: '' };
    var out = fit(input, template, '');
    out.meta.genre = genre;
    return out;
  };

  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  // Bagian khas tipe berganti hanya jika guru belum mengubahnya, yaitu masih sama dengan preset asal atau bawaan tipe lama.
  function swap(current, origin, before, after) {
    Object.keys(after).forEach(function (k) {
      if (k === 'levels') return;
      if (isObject(after[k])) swap(current[k], origin[k], before[k], after[k]);
      else if (!same(before[k], after[k]) && (same(current[k], origin[k]) || same(current[k], before[k]))) current[k] = copy(after[k]);
    });
  }

  function reword(text, from, to) {
    return text.replace(/^([^\d]*\S) (\d+)/, function (all, word, no) { return word.toLowerCase() === from ? to.charAt(0).toUpperCase() + to.slice(1) + ' ' + no : all; });
  }

  // Isian guru (judul, misi, lokasi, kurikulum) tetap; kata, kontrol, dan aktivitas mengikuti tipe baru.
  P.changeType = function (config, genre) {
    var before = P.clonePreset('preset-kosong-' + config.meta.genre);
    var after = P.clonePreset('preset-kosong-' + genre);
    var from = P.mediaTypes[config.meta.genre];
    var to = P.mediaTypes[genre];
    var out = copy(config);
    // Tempat bawaan hasil impor ikut tipe barunya; tempat yang ditulis guru tetap.
    var places = [from.start].concat(from.spots);
    var known = same(out.gameplay.locations, places);
    function place(name) { return known && places.indexOf(name) !== -1 ? [to.start].concat(to.spots)[places.indexOf(name)] : name; }
    swap(out, P.clonePreset(config.meta.presetId) || before, before, after);
    out.gameplay.locations = out.gameplay.locations.map(place);
    out.flow.prologLocation = place(out.flow.prologLocation);
    out.meta = { presetId: '', presetName: '', genre: genre, version: config.meta.version };
    out.flow.levels.forEach(function (level) {
      level.levelTitle = reword(level.levelTitle, from.level.toLowerCase(), to.level);
      level.missions.forEach(function (m, i) {
        var activities = out.flow.activityTypes;
        m.title = reword(m.title, from.unit, to.unit);
        m.location = place(m.location);
        if (m.activityType && activities.length && activities.indexOf(m.activityType) === -1) m.activityType = activities[i % activities.length];
      });
    });
    return out;
  };

  var listeners = [];
  var draft = P.storage.loadDraft();

  P.state = {
    config: draft ? P.sanitizeConfig(draft) : P.clonePreset(DEFAULT_ID),
    subscribe: function (fn) { listeners.push(fn); },
    emit: function (structural) { listeners.forEach(function (fn) { fn(P.state.config, structural); }); },
    updatePromptConfig: function (path, value) {
      var keys = path.split('.');
      var last = keys.pop();
      var target = keys.reduce(function (o, k) { return o[k]; }, P.state.config);
      target[last] = value;
      P.state.emit(false);
    },
    // Mengganti seluruh formulir; mengembalikan isi lama untuk tombol Urungkan.
    replaceConfig: function (config) {
      var previous = P.state.config;
      P.state.config = config;
      P.state.emit(true);
      return previous;
    },
    defaultId: DEFAULT_ID,
  };
})(window.Portal = window.Portal || {});
