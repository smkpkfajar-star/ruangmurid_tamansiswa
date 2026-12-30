// Rancangan bahan ajar (Studio langkah A-E). Kolom yang kosong disusun otomatis dari identitas, tipe media, dan daftar misi,
// jadi dokumen dan prompt selalu utuh. Teks yang ditulis guru dipakai apa adanya.
(function (P) {
  var D = P.designData;
  var clean = P.text.clean;
  var cap = P.text.cap;
  var join = P.text.join;
  var sentence = P.text.sentence;
  var CONTENT = { scope: '', audience: '', description: '', outline: '', outlineNote: '', implementation: '', schedule: [], scenes: [] };
  var AUDIO = [['sfx', 'SFX'], ['music', 'Musik'], ['ambience', 'Suasana']];
  var ACTIONS = [['normal', 'Normal'], ['hover', 'Hover'], ['hit', 'Hit (klik/ketuk)'], ['swipe', 'Swipe'], ['show', 'Show'], ['drag', 'Drag/drop']];

  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  // Dangkal saja: gambar scene berukuran besar dan teksnya tidak pernah diubah di tempat.
  function rows(list) { return list.map(function (row) { return Object.assign({}, row); }); }
  function typeOf(c) { return P.mediaTypes[c.meta.genre]; }
  // Token yang tidak dikenal menjadi kosong, supaya tidak ada {kurung} yang tercetak.
  function fill(text, values) { return text.replace(/\{(\w+)\}/g, function (all, k) { return values[k] == null ? '' : values[k]; }); }
  function murid(text) { return text.replace(/pemain/g, 'murid').replace(/Pemain/g, 'Murid'); }
  // Untuk dipakai di tengah kalimat. Nama dan judul seperti "Hukum Ohm" dibiarkan utuh.
  function low(s) { return /^[A-Z][a-z]/.test(s) && !/\s[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

  // "Penanganan surat (jenis surat, agenda, dan arsip)" → isi kurungnya. Tanpa koma berarti satu topik utuh.
  function splitTopics(text) {
    var inside = /\(([^()]*,[^()]*)\)/.exec(text);
    return (inside ? inside[1] : clean(text)).split(/[\n;]+|,(?!\d)/).map(function (s) {
      return cap(clean(s).replace(/^([-•*]|\d+[.)])\s+/, '').replace(/^(dan|serta)\s+/i, '').replace(/[.:]+$/, ''));
    }).filter(Boolean);
  }

  // "Misi 2 — Pasar Desa" → "Pasar Desa"
  P.bareTitle = bare;
  function bare(title, unit) { return clean(title).replace(new RegExp('^(misi|tahap|kegiatan|' + unit + ')\\s*\\d+\\s*[—–:.-]+\\s*', 'i'), ''); }

  P.topicsOf = function (c) {
    var titles = c.flow.levels.flatMap(function (l) { return l.missions; }).map(function (m) { return bare(m.title, typeOf(c).unit); })
      .filter(function (s) { return s && s !== P.finalMission; });
    if (titles.length) return titles;
    var scope = splitTopics(c.design.scope);
    return scope.length ? scope : (c.curriculum.material.match(/^## .+$/gm) || []).map(function (s) { return s.slice(3).trim(); });
  };

  // Misi yang sudah berjudul. Selama belum ada, topik di cakupan materi dipakai, paling sedikit tiga.
  function plan(c) {
    var t = typeOf(c);
    var mentor = clean(c.flow.prologMentor) || P.starterMentor;
    var activities = c.flow.activityTypes.map(clean).filter(Boolean);
    function mission(level, title, i, m) {
      return {
        level: level, title: title, topic: bare(title, t.unit), location: clean(m.location) || t.spots[i % t.spots.length], npc: clean(m.npc) || mentor,
        activity: clean(m.activityType) || activities[i % activities.length] || 'latihan', goal: clean(m.goal),
      };
    }
    var list = c.flow.levels.flatMap(function (l, li) {
      return l.missions.filter(function (m) { return clean(m.title); }).map(function (m, i) { return mission(clean(l.levelTitle) || t.level + ' ' + (li + 1), clean(m.title), i, m); });
    });
    if (list.length) return list;
    var topics = P.topicsOf(c);
    return (topics.length ? topics : ['', '', '']).map(function (topic, i) {
      return mission(t.level + ' 1', cap(t.unit) + ' ' + (i + 1) + (topic ? ' — ' + topic : ''), i, {});
    });
  }

  function values(c, d) {
    var t = typeOf(c);
    var title = clean(c.identity.title);
    var intro = /^([^:]+): ([\s\S]*)$/.exec(t.intro);
    var topics = P.topicsOf(c);
    var goal = c.flow.levels.map(function (l) { return clean(l.goal); }).filter(Boolean)[0];
    var v = {
      judul: title ? '"' + title + '"' : 'Media ini', nama: title || 'Judul media', produk: t.product, unit: t.unit,
      mapel: clean(c.identity.subject) ? ' untuk mata pelajaran ' + clean(c.identity.subject) : '',
      sasaran: d.audience.replace(/^(Murid|Siswa|Peserta)/, function (w) { return w.toLowerCase(); }), cakupan: d.scope, tujuan: goal && low(P.text.paragraph(goal)),
      tempat: clean(c.flow.prologLocation) || t.start, mentor: clean(c.flow.prologMentor) || P.starterMentor,
      bagian: intro[1], topik: topics.length ? low(topics[0]) : 'materi ini',
      tombol: join(c.flow.titleScreenButtons.map(clean).filter(Boolean), 'atau') || 'Mulai',
      tokoh: t.hero ? ' dan karakter utama di sisi kanan' : '', halaman: clean(c.flow.prologDialogPages) || 3,
      pilihan: join(c.flow.prologEndChoices.map(clean).filter(Boolean).map(function (s) { return '"' + s + '"'; }), 'atau') || '"Mulai"',
      panel: clean(c.flow.activityPanelTitle) || 'Aktivitas', petunjuk: clean(c.gameplay.interactionHint) || 'Ketuk untuk mencoba',
      laporan: clean(c.flow.finalReportTitle) || 'Laporan Akhir', rasio: clean(c.identity.aspectRatio) || 'landscape 16:9',
    };
    v.mulai = c.flow.titleScreenButtons.map(clean).filter(Boolean)[0] || 'Mulai';
    v.pembuka = fill('{bagian} di {tempat}', v);
    v.pengantar = cap(murid(fill(intro[2], v)));
    return v;
  }

  function description(c, v) {
    var T = D.description;
    var each = /^Setiap ([^:]+): ([\s\S]*)$/.exec(murid(typeOf(c).each));
    var mechanics = murid(clean(c.gameplay.mechanics)).replace(/\.\s+/g, '.\n').split('\n').filter(Boolean).slice(0, 2).map(sentence);
    var note = clean(c.identity.description);
    return [
      [fill(T.open, v), v.cakupan && fill(T.scope, v), note && sentence(note), v.tujuan && fill(T.goal, v)],
      [fill(T.each, { unit: each[1], langkah: each[2] })].concat(mechanics, c.scoringAndAudio.useLives ? T.lives : T.retry),
      [fill(T.close, v)],
    ].map(function (part) { return part.filter(Boolean).join(' '); }).join('\n');
  }

  function outline(c, v, missions) {
    var lines = ['Layar Judul', '  Menu Awal'];
    c.flow.titleScreenButtons.map(clean).filter(Boolean).forEach(function (button) {
      var label = button.replace(/\s*\([^)]*\)\s*$/, '');
      var known = D.menu.filter(function (m) { return m.match.test(label); })[0];
      lines.push('    ' + label + (known ? ' -> ' + fill(known.target, v) : ''));
    });
    missions.forEach(function (m, i) {
      if (!i || missions[i - 1].level !== m.level) lines.push('  ' + m.level);
      lines.push('    ' + m.title + ' -> ' + cap(m.activity));
    });
    return lines.concat('  ' + v.laporan, '    Skor dan bintang', '    Pertanyaan refleksi', '    Mulai Ulang -> Layar Judul').join('\n');
  }

  function schedule(weeks, unit) {
    return D.schedule.map(function (row) {
      var list = [];
      row.weeks.forEach(function (w) {
        for (var n = Math.floor((w - 1) * weeks / D.weeks) + 1; n <= Math.ceil(w * weeks / D.weeks); n += 1) if (list.indexOf(n) === -1) list.push(n);
      });
      return { activity: fill(row.activity, { unit: unit }), weeks: list };
    });
  }

  function scenes(c, v, missions) {
    var each = murid(typeOf(c).each).replace(/^Setiap [^:]+: /, '');
    function make(template, extra) {
      var values = Object.assign({}, v, extra);
      var scene = { image: '', imageSource: '' };
      Object.keys(template).forEach(function (k) { scene[k] = fill(template[k], values); });
      if (!c.scoringAndAudio.bgMusicLoop) scene.music = '';
      return scene;
    }
    var T = D.scenes;
    return [make(T.title), make(T.opening)].concat(missions.map(function (m, i) {
      var action = D.interactions.filter(function (x) { return x.match.test(m.activity); })[0];
      return Object.assign(make(T.mission, {
        misi: m.title, langkah: cap(each.replace(/\b(lokasi|stasiun kerja|ruang tantangan|latar) tujuan/, m.location).replace(/\bNPC\b/, m.npc)), indikator: m.goal ? ' Indikatornya: ' + low(P.text.paragraph(m.goal)) : '', tempat: m.location, tokohMisi: m.npc,
        aktivitas: low(m.activity), nomor: i + 1, jumlah: missions.length, topik: m.topic === P.finalMission ? 'aturan uji akhir' : low(m.topic) || 'materinya',
      }), { hit: action.hit || '', swipe: action.swipe || '', drag: action.drag || '' });
    }), make(T.report)).map(function (s) {
      var out = {};
      P.sceneKeys.forEach(function (k) { out[k] = s[k] || ''; });
      return out;
    });
  }

  P.sceneKeys = ['title', 'treatment', 'visual', 'image', 'imageSource', 'narration'].concat(AUDIO.concat(ACTIONS).map(function (x) { return x[0]; }));
  P.sceneAudio = AUDIO;
  P.sceneActions = ACTIONS;
  P.maxWeeks = 18; // satu semester; lebih dari itu kolom jadwal terlalu sempit di kertas
  // Pasangan [label, isi] yang terisi saja.
  P.sceneParts = function (scene, list) {
    return list.map(function (x) { return [x[1], clean(scene[x[0]])]; }).filter(function (x) { return x[1]; });
  };

  // Isi lengkap: tulisan guru, atau teks otomatis jika kolomnya kosong. auto menandai kolom yang otomatis.
  P.designOf = function (c) {
    var d = Object.assign({}, c.design, { auto: {} });
    var category = D.categories[P.categoryOf(c.meta.genre).id];
    var missions = plan(c);
    function own(key, make) {
      var mine = c.design[key];
      d.auto[key] = Array.isArray(mine) ? !mine.length : !clean(mine);
      d[key] = d.auto[key] ? make() : Array.isArray(mine) ? rows(mine) : mine;
    }
    own('scope', function () { return join(P.topicsOf(c), 'dan'); });
    own('audience', function () {
      var grade = clean(c.identity.grade);
      return /^(siswa|murid|peserta)/i.test(grade) ? grade : 'Murid ' + (grade || 'SMK');
    });
    own('model', function () { return category.model; });
    own('target', function () { return P.school.defaultKkm; });
    own('weeks', function () { return D.weeks; });
    own('imageStyle', function () { return D.imageStyles[0]; });
    d.weeks = Math.min(Math.max(Math.round(Number(d.weeks)) || D.weeks, 1), P.maxWeeks);
    var v = values(c, d);
    own('description', function () { return description(c, v); });
    own('outline', function () { return outline(c, v, missions); });
    own('outlineNote', function () { return P.flow.describe(P.flow.parse(d.outline)); });
    own('implementation', function () {
      return D.implementation.map(function (line) { return fill(line, Object.assign({ model: d.model, target: d.target, jumlah: missions.length, lanjutan: category.next }, v, { mapel: clean(c.identity.subject) ? ' pada mata pelajaran ' + clean(c.identity.subject) : '' })); }).join('\n');
    });
    own('schedule', function () { return schedule(d.weeks, typeOf(c).unit); });
    var mine = c.design.scenes;
    d.auto.scenes = !mine.some(written);
    d.scenes = d.auto.scenes ? scenes(c, v, missions).map(function (s, i) { return mine[i] ? Object.assign(s, { image: mine[i].image, imageSource: mine[i].imageSource }) : s; }) : rows(mine);
    return d;
  };

  P.blankScene = function () { return P.sceneKeys.reduce(function (s, k) { s[k] = ''; return s; }, {}); };

  // Selama teks scene masih otomatis, yang disimpan hanya gambarnya. Jadi judul dan misi yang berubah tetap diikuti.
  P.setSceneImage = function (c, i, image, source) {
    while (c.design.scenes.length <= i) c.design.scenes.push(P.blankScene());
    Object.assign(c.design.scenes[i], { image: image, imageSource: source });
  };

  P.resetScenes = function (c) {
    var list = c.design.scenes;
    c.design.scenes = list.some(function (s) { return s.image; }) ? list.map(function (s) { return Object.assign(P.blankScene(), { image: s.image, imageSource: s.imageSource }); }) : [];
  };

  // Mengembalikan langkah A-E ke teks otomatis, misalnya setelah materi berganti.
  P.clearDesign = function (c) { Object.assign(c.design, copy(CONTENT)); return c; };

  function written(scene) { return P.sceneKeys.some(function (k) { return k !== 'image' && k !== 'imageSource' && clean(scene[k]); }); }
  function empty(v) { return Array.isArray(v) ? !v.some(clean) : !clean(v) || v === 0; }

  // "Isi Semua dengan Templat": kolom wajib yang kosong memakai bawaan tipe, dan misi disusun dari cakupan materi atau TP.
  P.fillBlanks = function (config) {
    var c = copy(config);
    var blank = P.clonePreset('preset-kosong-' + c.meta.genre);
    P.formTabs.forEach(function (tab) {
      tab.fields.forEach(function (f) {
        if (!f.req || f.type === 'levels' || !empty(P.getPath(c, f.path))) return;
        var keys = f.path.split('.');
        keys.slice(0, -1).reduce(function (o, k) { return o[k]; }, c)[keys[keys.length - 1]] = copy(P.getPath(blank, f.path));
      });
    });
    if (c.flow.levels.some(function (l) { return l.missions.some(function (m) { return clean(m.title); }); })) return P.planMissions(c);
    var topics = P.topicsOf(c);
    var goals = c.flow.levels.map(function (l) { return clean(l.goal); }).filter(Boolean);
    if (!topics.length && !goals.length) topics = [clean(c.identity.title).split(' — ')[0] || 'Materi Inti'];
    return P.planMissions(c, (goals.length ? goals : ['']).map(function (text, i) { return { text: text, element: '', hours: '', indicators: [], topics: i ? [] : topics }; }));
  };

  function titlesOf(c) { return c.flow.levels.flatMap(function (l) { return l.missions; }).map(function (m) { return clean(m.title); }).filter(Boolean).join('|'); }

  // Misi disusun ulang dari cakupan yang ditulis guru. Tujuan pertama, tempat, dan aktivitasnya tetap dipakai.
  P.missionsFromScope = function (config) {
    var c = copy(config);
    return P.planMissions(c, [{ text: clean((c.flow.levels[0] || {}).goal), element: '', hours: '', indicators: [], topics: splitTopics(c.design.scope) }]);
  };
  // Dihitung di setiap ketikan, jadi gambar scene tidak ikut disalin.
  P.scopeDiffers = function (c) {
    var light = Object.assign({}, c, { design: Object.assign({}, c.design, { scenes: [] }) });
    return !!splitTopics(c.design.scope).length && !!titlesOf(c) && titlesOf(P.missionsFromScope(light)) !== titlesOf(c);
  };

  P.checkDesign = function (c) {
    var d = P.designOf(c);
    var required = P.compilePrompt(c);
    var filled = required.totalRequired - required.missingFields.length;
    var words = P.format.stats(d.description).words;
    var boxes = P.flow.count(P.flow.parse(d.outline));
    var active = d.scenes.filter(function (s) { return clean(s.hit) || clean(s.drag) || clean(s.swipe); }).length;
    var pictures = d.scenes.filter(function (s) { return s.image; });
    var list = [];
    function check(ok, text, step, path) { list.push({ ok: !!ok, text: text, step: step, fieldId: path ? P.inputId(path) : '' }); }
    check(clean(c.identity.title), 'Judul bahan ajar', 'identitas', 'identity.title');
    check(clean(c.identity.subject), 'Mata pelajaran', 'identitas', 'identity.subject');
    check(clean(c.hud.credits.author), 'Nama penyusun', 'identitas', 'hud.credits.author');
    check(d.scope, 'Cakupan materi', 'identitas', 'design.scope');
    check(c.flow.levels.some(function (l) { return clean(l.goal); }), 'Tujuan pembelajaran, sebaiknya satu saja', 'identitas', 'flow.levels.0.goal');
    check(words >= 50, 'Deskripsi umum (' + words + ' kata, sebaiknya 50 atau lebih)', 'deskripsi', 'design.description');
    check(boxes >= 6, 'Bagan alur (' + boxes + ' kotak, sebaiknya 6 atau lebih)', 'flowchart', 'design.outline');
    check(d.schedule.every(function (r) { return r.weeks.length && clean(r.activity); }), 'Jadwal: setiap kegiatan punya minggu', 'implementasi');
    check(d.scenes.length >= 4, 'Storyboard (' + d.scenes.length + ' scene, sebaiknya 4 atau lebih)', 'storyboard');
    check(active >= 3, 'Sedikitnya 3 scene berisi interaksi, syarat Ruang Murid (' + active + ')', 'storyboard');
    check(pictures.length === d.scenes.length, 'Gambar tiap scene (' + pictures.length + ' dari ' + d.scenes.length + ')', 'storyboard');
    if (pictures.length) check(pictures.every(function (s) { return clean(s.imageSource); }), 'Sumber setiap gambar ditulis', 'storyboard');
    [['identitas', [d.scope, c.flow.levels]], ['deskripsi', d.description], ['flowchart', [d.outline, d.outlineNote]], ['implementasi', d.implementation], ['storyboard', d.scenes.map(function (s) { return Object.assign({}, s, { image: '' }); })]].forEach(function (x) {
      var marks = (JSON.stringify(x[1]).match(/\[PERIKSA\b/g) || []).length;
      if (marks) check(false, 'Tanda [PERIKSA: …] dari AI yang belum dicek (' + marks + ')', x[0]);
    });
    check(filled === required.totalRequired, 'Kolom wajib prompt (' + filled + ' dari ' + required.totalRequired + ')', 'prompt');
    return list;
  };
})(window.Portal = window.Portal || {});
