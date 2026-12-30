// Mengenali identitas, CP, TP, ATP, KKTP, dan materi di berkas guru, lalu mengubahnya menjadi isian formulir.
(function (P) {
  var LIMIT = 12000; // huruf materi yang dicentang otomatis, kira-kira 3.000 token

  function flat(s) { return s.replace(/\s+/g, ' ').trim(); }
  function clean(s) { return flat(s).replace(/[\s.;]+$/, ''); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function unique(list) { return list.filter(function (v, i) { return v && list.indexOf(v) === i; }); }
  function letters(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

  // Tanda butir atau kode di depan baris: "1.1 ", "2. ", "TP 3: ", "a) ", "- ".
  var MARK = /^(?:[-–•*●▪]|(?:(?:KKTP|IKTP|ATP|TP)[ .-]*|[A-FX]\.)(\d[\d.]*)[):]?|(\d+(?:\.\d+)+)[.)]?|(\d+)[.)]|[a-zA-Z][.)]|[IVX]+[.)])\s+/;
  function split(line) {
    var code = '';
    var marked = false;
    var m;
    while ((m = MARK.exec(line))) {
      marked = true;
      code = code || (m[1] || m[2] || m[3] || '').replace(/\.$/, '');
      line = line.slice(m[0].length);
    }
    return { code: code, text: line, marked: marked };
  }
  function label(s) { return flat(split(flat(s)).text).toLowerCase().replace(/[ :.,]+$/, ''); }

  function meaningful(s) { return (s.match(/[a-z]{3,}/gi) || []).length > 1 && !/^(tahap|fase|semester|pekan|minggu|pertemuan)\b/i.test(s); }

  // Isi sel atau bagian menjadi butir. Di daftar bernomor, baris berhuruf kecil menyambung butir sebelumnya dan
  // catatan seperti "Ketuntasan: …" dilewati.
  // "Murid mampu:" disambungkan ke tiap butir sesudahnya supaya kalimatnya utuh.
  function items(text, anyLength) {
    var lines = text.split('\n').map(flat).filter(Boolean);
    var lead = '';
    var marked = lines.some(function (l, i) { return split(l).marked && (i || !/:$/.test(l)); });
    var out = [];
    lines.forEach(function (l, i) {
      var part = split(l);
      if (lines.length > 1 && /:$/.test(l) && (!i || !part.marked)) {
        var able = /\b(murid|siswa|peserta didik)\b.*?\b(mampu|dapat|bisa)\b/i.exec(l);
        if (able) lead = cap(able[1]) + ' ' + able[2] + ' ';
      } else if (part.marked || !marked || !out.length) out.push({ code: part.code, text: part.text, lead: lead });
      else if (/^[a-z]/.test(l)) out[out.length - 1].text += ' ' + l;
      else if (!/^[^:]{2,30}:/.test(l)) out.push({ code: '', text: l, lead: lead });
    });
    return out.map(function (x) {
      var body = x.lead && /^[A-Z][a-z]/.test(x.text) ? x.text.charAt(0).toLowerCase() + x.text.slice(1) : x.text;
      return { code: x.code, text: clean(x.lead + body) };
    }).filter(function (x) { return anyLength ? /[a-z]/i.test(x.text) : meaningful(x.text); });
  }

  /* ---------- Kecocokan kata ---------- */

  var COMMON = /^(yang|dengan|untuk|pada|dari|dalam|secara|serta|murid|siswa|peserta|didik|mampu|dapat|sesuai|agar|melalui|berdasarkan|tujuan|materi|pembelajaran|tersebut|adalah|sebagai|atau|akan|oleh|ini|itu)$/;
  function stems(text) {
    return unique((text.toLowerCase().match(/[a-z]{4,}/g) || []).filter(function (w) { return !COMMON.test(w); }).map(function (w) {
      return w.replace(/^(meng|meny|mem|men|me|peng|peny|pem|pen|pe|ber|ter|di)(?=[a-z]{4})/, '').replace(/([a-z]{4})nya$/, '$1').replace(/([a-z]{4})(kan|an|i)$/, '$1');
    }));
  }
  function overlap(words, text) {
    var other = stems(text);
    return words.filter(function (w) { return other.indexOf(w) !== -1; }).length;
  }

  /* ---------- Tujuan ---------- */

  function goal(text, code, common) { return Object.assign({ code: code, text: text, element: '', cp: '', hours: '', topics: [], indicators: [] }, common); }

  // Kode 1.1.1 di bawah 1.1 adalah kriteria ketercapaiannya, bukan tujuan baru.
  function parentOf(goals, code) { return code && goals.filter(function (g) { return g.code && code.indexOf(g.code + '.') === 0; })[0]; }
  function goalsFrom(list, common) {
    var goals = [];
    list.forEach(function (x) {
      var parent = parentOf(goals, x.code);
      if (parent) parent.indicators.push(x.text);
      else goals.push(goal(x.text, x.code, common));
    });
    return goals;
  }

  // Pasangan dicari lewat kode, lalu urutan jika jumlahnya sama, lalu kata yang paling mirip.
  function distribute(goals, list, key) {
    if (!goals.length) return;
    list.forEach(function (x, i) {
      var target = parentOf(goals, x.code) || (goals.length === list.length && goals[i]);
      if (!target) {
        var words = stems(x.text);
        target = goals.reduce(function (best, g) { return overlap(words, g.text) > overlap(words, best.text) ? g : best; });
      }
      if (target[key].indexOf(x.text) === -1) target[key].push(x.text);
    });
  }

  function sameGoal(a, b) {
    var x = letters(a.text || a.element + a.topics.join());
    var y = letters(b.text || b.element + b.topics.join());
    return x === y || (Math.min(x.length, y.length) >= 40 && (x.indexOf(y) === 0 || y.indexOf(x) === 0));
  }
  function addGoals(goals, more) {
    more.forEach(function (g) {
      var known = goals.filter(function (k) { return sameGoal(k, g); })[0];
      if (!known) { goals.push(g); return; }
      ['element', 'cp', 'hours', 'code'].forEach(function (k) { known[k] = known[k] || g[k]; });
      ['topics', 'indicators'].forEach(function (k) { known[k] = unique(known[k].concat(g[k])); });
    });
  }

  /* ---------- Tabel ATP, analisis CP-TP, dan silabus ---------- */

  var ROLES = [
    ['atp', /^(alur( tujuan pembelajaran)?|atp)\b/],
    ['cp', /^(capaian( pembelajaran)?|cp)\b/],
    ['tp', /^((rumusan )?tujuan( kegiatan)? pembelajaran|tp|kompetensi dasar|kd)\b/],
    ['kktp', /^(kriteria|kktp|iktp|ipk|indikator)\b/],
    ['topic', /^((ruang )?lingkup materi|konten|materi|topik|pokok bahasan|sub ?materi|sub ?topik)\b/],
    ['element', /^((sub ?)?elemen|domain)\b/],
    ['hours', /^(alokasi waktu|jumlah jp|jp|jpl|jam|waktu)\b/],
  ];

  function columnsOf(row) {
    var cols = {};
    row.forEach(function (cell, i) {
      var name = label(cell);
      var role = name.length <= 80 && ROLES.filter(function (r) { return r[1].test(name); })[0];
      if (role) cols[role[0]] = (cols[role[0]] || []).concat(i);
    });
    return Object.keys(cols).length > 1 && (cols.tp || cols.atp || cols.cp || cols.kktp) ? cols : null;
  }

  // Mengembalikan null jika bukan tabel rencana. carried = kolom tabel sebelumnya, untuk tabel yang bersambung tanpa kepala.
  function readPlan(rows, carried) {
    var width = rows[0].length;
    var headed = rows.some(columnsOf);
    if (!headed && !(carried && carried.width === width)) return null;
    var plan = { cols: headed ? null : carried.cols, width: width, before: [], goals: [] };
    var last = { element: '', cp: '', goals: null };
    rows.forEach(function (row) {
      var head = columnsOf(row);
      if (head) { plan.cols = Object.assign(plan.cols || {}, head); return; }
      if (!plan.cols) { plan.before.push(row); return; }
      function cell(role) {
        return unique((plan.cols[role] || []).map(function (i) { return /^\s*(contoh\s*:|\[)/i.test(row[i]) ? '' : row[i].trim(); })).join(' ');
      }
      // Baris pemisah, misalnya "Semester 1" yang digabung selebar tabel.
      if (unique(row.map(flat)).length < 2 && (row.filter(Boolean).length > 1 || !(cell('tp') || cell('atp')))) return;
      var element = clean(split(flat(cell('element'))).text);
      var cp = cell('cp') || (!element || element === last.element ? last.cp : '');
      element = element || last.element;
      var time = cell('hours');
      var hours = (/(\d+)\s*jp/i.exec(time) || /(\d+)/.exec(time) || [])[1] || '';
      var tp = items(cell('atp'));
      if (!tp.length) tp = items(cell('tp'));
      var kktp = items(cell('kktp'));
      var topics = items(cell('topic'), true);
      var common = { element: element, cp: cp, hours: tp.length > 1 ? '' : hours };
      var found;
      if (tp.length) found = goalsFrom(tp, common);
      else if (plan.cols.tp || plan.cols.atp) {
        if (!last.goals || !(kktp.length || topics.length)) return;
        found = last.goals; // baris lanjutan TP di atasnya
      } else if (kktp.length) {
        found = [goal(kktp.map(function (k) { return k.text; }).join('. '), '', common)];
        if (kktp.length === 1) kktp = [];
      } else if (topics.length || cp) found = [goal('', '', common)];
      else return;
      distribute(found, kktp, 'indicators');
      distribute(found, topics, 'topics');
      if (found !== last.goals) addGoals(plan.goals, found);
      last = { element: element, cp: cp, goals: found };
    });
    return plan;
  }

  /* ---------- Identitas ---------- */

  var IDENTITY = [
    ['subject', /^(nama )?(mata pelajaran|mapel)$/],
    ['level', /^(fase|kelas|tingkat|jenjang)\b.{0,30}$/],
    ['author', /^(nama )?(guru|penyusun|penulis|pembuat|pengampu)( pengampu| mata pelajaran| mapel| modul)?$|^(disusun|dibuat) oleh$/],
    ['department3', /^(program ?\/ ?)?konsentrasi keahlian$/],
    ['department2', /^(program|kompetensi|paket) keahlian$|^jurusan$/],
    ['element', /^elemen( ?\/ ?sub ?elemen)?( cp)?$/],
    ['title', /^(judul( modul| materi| bab)?|topik|tema|materi pokok|pokok bahasan)$/],
  ];
  function identityKey(name) {
    var found = IDENTITY.filter(function (k) { return k[1].test(label(name)); })[0];
    return found && found[0];
  }
  function filledValue(s) { return /[a-z0-9]/i.test(s) && !/^\s*(contoh\s*:|\[)/i.test(s); }

  function identityLine(line) {
    var m = /^([^:]{2,60}?)\s*:\s*(.+)$/.exec(line);
    var key = m && identityKey(m[1]);
    return key && filledValue(m[2]) ? { key: key, value: m[2] } : null;
  }
  // Satu baris tabel bisa berisi "Label | : | nilai", dua pasang bersebelahan, atau "Label : nilai" di dalam satu sel.
  function identityCells(row) {
    var cells = row.map(flat);
    var found = [];
    for (var i = 0; i < cells.length; i++) {
      var key = identityKey(cells[i]);
      if (!key) { found = found.concat(row[i].split('\n').map(flat).map(identityLine).filter(Boolean)); continue; }
      var j = i + 1;
      while (j < cells.length && (/^:?$/.test(cells[j]) || cells[j] === cells[i])) j++;
      if (j < cells.length && !identityKey(cells[j])) {
        var value = cells[j].replace(/^: ?/, '');
        found.push({ key: key, value: filledValue(value) ? value : '' });
        i = j;
      }
    }
    return found;
  }

  function identityStore() {
    var values = {};
    var open = '';
    return {
      set: function (f) {
        if (f.key === 'level') {
          var grade = /\b(XII|XI|X|1[0-2])\b/.exec(f.value);
          var phase = /(?:^|[^A-Za-z])([EF])(?![A-Za-z])/.exec(f.value);
          if (grade && !values.grade) values.grade = { 10: 'X', 11: 'XI', 12: 'XII' }[grade[1]] || grade[1];
          if (phase && !values.phase) values.phase = phase[1];
        } else if (f.value && !values[f.key]) {
          // "A. Rahman, S.Pd." dan "B. Inggris" bukan butir bernomor; titik di akhir gelar juga dipertahankan.
          if (f.key === 'author' && /[a-z]/i.test(f.value)) values.author = flat(f.value);
          else values[f.key] = clean(f.key === 'subject' ? f.value : split(f.value).text);
          open = /^department/.test(f.key) ? f.key : '';
        }
      },
      // Jurusan lebih dari satu ditulis sebagai baris bernomor di bawah labelnya.
      more: function (line) {
        var part = split(line);
        if (!open || !part.marked || line.indexOf(':') !== -1 || line.length > 80) { open = ''; return false; }
        values[open] += ', ' + clean(part.text);
        return true;
      },
      result: function (allText, fileName) {
        var phase = values.phase || (/\bfase ([EF])\b/i.exec(allText) || [])[1] || '';
        var grade = values.grade || (/kelas[ _-]*(XII|XI|X)(?![A-Za-z])/i.exec(fileName) || [])[1] || (phase.toUpperCase() === 'E' ? 'X' : '');
        return {
          subject: values.subject || '', author: values.author || '', element: values.element || '', title: values.title || '',
          department: values.department3 || values.department2 || '',
          phase: phase.toUpperCase() || (grade ? (grade.toUpperCase() === 'X' ? 'E' : 'F') : ''),
          grade: grade ? 'SMK kelas ' + grade.toUpperCase() : '',
        };
      },
    };
  }

  /* ---------- Bagian dokumen ---------- */

  var KINDS = [
    ['cp', /^(capaian pembelajaran|cp$)/],
    ['tp', /^(tujuan( kegiatan)? pembelajaran|tp$)/],
    ['aim', /^tujuan( khusus| umum)?$/],
    ['atp', /^(alur tujuan pembelajaran|atp\b)/],
    ['kktp', /^(kktp|iktp|kriteria ketercapaian( tujuan pembelajaran)?|indikator (ketercapaian|pencapaian|keberhasilan|tujuan|kompetensi)|indikator$)/],
    ['topic', /^(topik|sub ?topik|materi pokok|pokok bahasan|lingkup materi)( pembelajaran| materi)?$/],
    ['material', /^materi\b|^(rangkuman|ringkasan|glosarium)\b|^lampiran\b.*\bmateri\b|\b(uraian|penjelasan) materi\b|\bbahan (ajar|bacaan)\b|^bacaan\b/],
    ['never', /^(daftar (pustaka|isi|rujukan|gambar|tabel)|referensi|rujukan|pustaka|kata pengantar|mengetahui)\b/],
    ['teaching', /^(identitas|informasi umum|identifikasi|karakteristik|kompetensi awal|profil|dimensi|sarana|target|model|metode|pendekatan|strategi|praktik pedagogis|kemitraan|lingkungan|pemanfaatan digital|lintas disiplin|desain pembelajaran|pengalaman belajar|langkah(-langkah)?( pembelajaran)?|kegiatan( pembelajaran| pendahuluan| inti| penutup| awal| akhir)?|pertemuan|pendahuluan|apersepsi|pertanyaan pemantik|pemahaman bermakna|asesmen|penilaian|rubrik|instrumen|remedial|pengayaan|refleksi|lkpd|lembar kerja|lampiran|media|sumber belajar|jadwal|catatan)\b/],
  ];
  // Dua judul seperti ini cukup untuk menyebut dokumennya rencana mengajar, bukan bahan materi.
  var PLAN_WORDS = /^(langkah-langkah|kegiatan (pembelajaran|pendahuluan|inti|penutup|awal)|pertemuan|asesmen|penilaian|praktik pedagogis|profil (pelajar|lulusan)|dimensi profil|kompetensi awal|model pembelajaran|sarana|target peserta|(rasional|karakteristik( mata pelajaran| peserta didik)?)$)/;

  // whole: baris biasa hanya dianggap judul jika seluruh isinya nama bagian, misalnya "Tujuan Pembelajaran".
  function kindOf(name, whole) {
    name = label(name);
    if (name.split(' ').length > 8) return '';
    var found = KINDS.filter(function (k) { var m = k[1].exec(name); return m && (!whole || m[0].length === name.length); })[0];
    return found ? found[0] : '';
  }
  function startsPart(line) {
    var colon = line.indexOf(':');
    var kind = kindOf(colon > 0 ? line.slice(0, colon) : line, colon < 1);
    return kind === 'teaching' && colon > 0 && line.slice(colon + 1).trim() ? '' : kind;
  }

  function isHead(b) {
    return b.type === 'heading' || (b.text.length <= 90 && !/[.,;\n]$|\n/.test(b.text) && (b.bold || (/[A-Z]{4}/.test(b.text) && b.text === b.text.toUpperCase())));
  }

  var SMALL = /^(dan|di|ke|dari|yang|pada|untuk|dengan|atau|dalam|serta|sebagai|oleh|per|bagi|and|or|of|the|a|an|in|on|at|to|for|with|from|by)$/;
  function titleCase(s) {
    var shout = s === s.toUpperCase();
    return cap(s.split(' ').map(function (w) {
      if (shout && /[AIUEO]/.test(w) && !/\d/.test(w)) w = w.toLowerCase();
      return SMALL.test(w) ? w : w.replace(/[a-z]/i, function (ch) { return ch.toUpperCase(); });
    }).join(' '));
  }
  function sectionTitle(s) {
    s = clean(split(flat(s).replace(/^(bab|unit|modul|bagian|materi|topik|lampiran) +([\divx]+)\b[ .:–—-]*/i, '')).text).replace(/ ?:$/, '');
    return s && s === s.toUpperCase() ? titleCase(s) : s;
  }
  function nameOf(file) { return flat(file.replace(/\.\w+$/, '').replace(/[_-]+/g, ' ')); }

  function analyzeFile(doc) {
    var identity = identityStore();
    var parts = [{ kind: 'other', title: nameOf(doc.name), lines: [] }];
    var goals = [];
    var carried = null;

    function current() { return parts[parts.length - 1]; }
    function open(kind, title) { parts.push({ kind: kind, title: title, lines: [] }); }
    function push(line, listed) {
      // "Tujuan Pembelajaran: 1.1 …" hanya berlaku sebaris; sesudahnya kembali ke bagian semula, kecuali kodenya berlanjut.
      var back = current().back;
      if (back && current().lines.length && !(split(line).code && split(current().lines[0]).code)) open(back.kind, back.title);
      current().lines.push(listed && !split(line).marked ? '- ' + line : line);
    }

    function feed(line, head, listed) {
      if (/^\[.*\]$/.test(line)) return; // petunjuk isian di templat
      if (/\bmengetahui[ ,:]*$/i.test(line)) { open('never', line); return; } // mulai kolom tanda tangan
      // "Pertemuan 1" di bawah TP mengelompokkan tujuannya, bukan memulai langkah mengajar.
      if (head && current().kind === 'tp' && /^pertemuan( ke)?[ -]*\w{1,9}$/.test(label(line))) { push(line); return; }
      var colon = line.indexOf(':');
      var kind = head ? kindOf(colon > 0 ? line.slice(0, colon) : line) : startsPart(line);
      if (kind) {
        var from = current().back || current();
        var rest = colon > 0 ? line.slice(colon + 1).trim() : '';
        open(kind, colon > 0 ? line.slice(0, colon) : line);
        if (rest) push(rest);
        if (rest && !/^(material|teaching)$/.test(kind)) current().back = from;
      } else if (head) {
        // Judul tak dikenal di bawah CP menyebut fase atau elemennya.
        open(/^(material|teaching|cp)$/.test(current().kind) ? current().kind : 'other', line);
      } else push(line, listed);
    }

    function paragraph(b) {
      var head = isHead(b);
      b.text.split('\n').map(flat).filter(Boolean).forEach(function (line) {
        var field = identityLine(line);
        // "Topik: …" atau "Elemen: …" di tengah isi dokumen bukan identitasnya.
        var late = field && /^(title|element)$/.test(field.key) && parts.some(function (s) {
          return s.lines.length && !/^(identitas|informasi umum)\b/.test(label(s.title)) && (field.key === 'title' || s.kind !== 'other');
        });
        if (field && !late) identity.set(field);
        else if (!identity.more(line)) feed(line, head, b.list);
      });
    }

    function table(rows) {
      var plan = readPlan(rows, carried);
      if (plan) {
        carried = plan;
        plan.before.forEach(function (row) { identityCells(row).forEach(identity.set); });
        addGoals(goals, plan.goals);
        return;
      }
      var fields = rows.map(identityCells);
      var isIdentity = fields.filter(function (f) { return f.length; }).length > 1;
      if (isIdentity) {
        fields.forEach(function (f) { f.forEach(identity.set); });
        rows = rows.filter(function (row, i) { return !fields[i].length; });
      } else if (/\b(mengetahui|kepala sekolah|NI[PY])\b/i.test(rows.join(' '))) return; // tanda tangan
      var form = rows.some(function (row) { return row.some(function (cell) { return startsPart(flat(cell.split('\n')[0])); }); });
      if (!form && isIdentity) return;
      rows.forEach(function (row, r) {
        if (!form) { push(unique(row.map(flat)).join(' | ')); return; }
        row.forEach(function (cell, c) {
          if (cell === row[c - 1] || (r && cell === rows[r - 1][c])) return; // sel gabungan
          if (!c && row.length > 1 && cell.length <= 60 && /[a-z]/i.test(cell)) {
            // Label tak dikenal sesudah CP, misalnya "Kata Kunci", bukan nama elemennya.
            if (current().kind === 'cp' && !kindOf(cell)) open('other', flat(cell));
            else feed(flat(cell), true);
          }
          else cell.split('\n').map(flat).filter(function (l) { return /[a-z0-9]/i.test(l); }).forEach(function (l) { feed(l, false); });
        });
      });
    }

    doc.blocks.forEach(function (b) { if (b.type === 'table') table(b.rows); else paragraph(b); });

    function text(s) { return s.lines.join('\n'); }
    function of(kind) { return parts.filter(function (s) { return s.kind === kind && s.lines.length; }); }
    function forElement(s) { return !/^(capaian|cp\b|fase\b)/.test(label(s.title)); }
    of('tp').forEach(function (s) { addGoals(goals, goalsFrom(items(text(s)))); });
    // Judul "Tujuan" saja bisa berarti tujuan asesmen, jadi hanya dipakai jika tidak ada TP yang jelas.
    ['atp', 'aim'].forEach(function (kind) { if (!goals.length) of(kind).forEach(function (s) { addGoals(goals, goalsFrom(items(text(s)))); }); });
    of('kktp').forEach(function (s) { distribute(goals, items(text(s)), 'indicators'); });
    of('topic').forEach(function (s) { distribute(goals, items(text(s), true), 'topics'); });

    addGoals(goals, of('cp').filter(forElement).map(function (s) { return goal('', '', { element: sectionTitle(s.title), cp: text(s) }); }));

    var isPlan = !!carried || parts.filter(function (s) { return PLAN_WORDS.test(label(s.title)); }).length > 1;
    var sections = [];
    parts.forEach(function (s) {
      if (!s.lines.length || (isPlan ? s.kind !== 'material' : !/^(other|material|teaching)$/.test(s.kind))) return;
      var title = sectionTitle(s.title);
      var body = s.lines;
      if (!title) { // judulnya hanya "BAB I", nama babnya di baris berikut
        title = shorten(clean(split(body[0]).text), 80);
        if (body.length > 1) body = body.slice(1);
      }
      var previous = sections[sections.length - 1];
      if (previous && previous.title === title) previous.text += '\n' + body.join('\n');
      else sections.push({ title: title, text: body.join('\n') });
    });

    var out = identity.result(doc.blocks.map(function (b) { return b.type === 'table' ? b.rows.join('\n') : b.text; }).join('\n'), doc.name);
    if (!isPlan && !out.title) {
      var titled = parts.slice(1).filter(function (s) { return s.kind === 'other' && sectionTitle(s.title); })[0];
      out.title = titled ? sectionTitle(titled.title) : cap(nameOf(doc.name));
    }
    // "Capaian Pembelajaran: Fase E" hanya menyebut fasenya.
    var general = of('cp').filter(function (s) { return !forElement(s) && text(s).length > 20; })[0];
    return { identity: out, cp: general ? text(general) : '', goals: goals, sections: sections };
  }

  // docs: hasil P.readFile. Beberapa berkas digabung; yang lebih dulu dipilih diutamakan.
  P.analyzeFiles = function (docs) {
    var out = { identity: { subject: '', phase: '', grade: '', author: '', department: '', element: '', title: '' }, cp: '', goals: [], sections: [], files: docs.map(function (d) { return d.name; }) };
    docs.map(analyzeFile).forEach(function (d) {
      Object.keys(out.identity).forEach(function (k) { out.identity[k] = out.identity[k] || d.identity[k]; });
      out.cp = out.cp || d.cp;
      addGoals(out.goals, d.goals);
      out.sections = out.sections.concat(d.sections);
    });
    // CP per elemen dari dokumen CP melengkapi ATP yang tidak memuatnya.
    var written = out.goals.filter(function (g) { return g.text; });
    written.forEach(function (g) {
      var source = !g.cp && g.element && out.goals.filter(function (o) { return !o.text && o.cp && letters(o.element) === letters(g.element); })[0];
      if (source) g.cp = source.cp;
    });
    if (written.length) out.goals = written;
    return out;
  };

  // Bagian yang judulnya sama dengan materi pokok TP terpilih. Tanpa itu: semua bagian jika muat,
  // atau yang paling banyak memuat kata dari TP terpilih.
  P.suggestSections = function (a, picked) {
    var size = function (i) { return a.sections[i].text.length; };
    var all = a.sections.map(function (s, i) { return i; });
    var topics = picked.flatMap(function (i) { return a.goals[i].topics; }).map(letters);
    var linked = all.filter(function (i) { return topics.indexOf(letters(a.sections[i].title)) !== -1; });
    if (linked.length) return linked;
    if (all.reduce(function (n, i) { return n + size(i); }, 0) <= LIMIT) return all;
    var words = stems(picked.map(function (i) { var g = a.goals[i]; return [g.text].concat(g.topics, g.indicators).join(' '); }).join(' '));
    var score = all.map(function (i) { return 3 * overlap(words, a.sections[i].title) + overlap(words, a.sections[i].text); });
    var ranked = all.slice().sort(function (x, y) { return score[y] - score[x] || x - y; });
    var best = score[ranked[0]];
    var left = LIMIT;
    var chosen = ranked.filter(function (i) {
      if (size(i) > left || (best && !score[i])) return false;
      left -= size(i);
      return true;
    });
    return (chosen.length ? chosen : ranked.slice(0, 1)).sort(function (x, y) { return x - y; });
  };

  /* ---------- Menjadi isian formulir ---------- */

  // Kalimat dipendekkan di batas anak kalimat, lalu koma, lalu kata.
  function shorten(s, max) {
    if (s.length <= max) return s;
    var head = s.slice(0, max + 1);
    var at = [/ (untuk|melalui|dengan|sesuai|berdasarkan|secara|sehingga|agar|pada|menggunakan|memakai|dalam|di|yang|minimal)(?= )/g, /,| dan | serta /g, / /g].reduce(function (cut, re) {
      if (cut) return cut;
      var m;
      while ((m = re.exec(head))) if (m.index > max / 4) cut = m.index;
      return cut;
    }, 0);
    return s.slice(0, at || max).replace(/([\s,]+(dan|atau|yang|serta|pada|untuk|dengan|dalam|dari|di|ke|secara|sesuai|agar))*[\s,]*$/, '');
  }
  // "Murid mampu menjelaskan …" → "Menjelaskan …"
  function deed(s) { return cap(s.replace(/^(.*?\b(murid|siswa|peserta didik)\b.*?\b(mampu|dapat|bisa)|murid|siswa|peserta didik) +/i, '')); }
  // "Menjelaskan dan membandingkan alat ukur" → "Alat Ukur"
  function subjectOf(s, max) {
    var words = deed(s).split(' ');
    while (words.length > 1 && (/^me(m|n|ng|ny|l|r|w|y)[a-z]{3,},?$/i.test(words[0]) || /^(dan|serta|lalu|kemudian|atau|kembali)$/.test(words[0]))) words.shift();
    return titleCase(shorten(words.join(' '), max));
  }

  P.finalMission = 'Uji Akhir dan Refleksi';

  // 2-4 bagian dari KKTP atau topik, ditutup uji akhir. Tidak ada KKTP yang dibuang: jika banyak, digabung per misi.
  function missionPlan(g) {
    var topic = subjectOf(g.text || g.topics[0] || g.element, 40);
    var list = g.indicators.length > 1 ? g.indicators.map(function (k) { return { title: shorten(deed(k), 55), goal: k }; })
      : g.topics.length > 1 ? g.topics.map(function (k) { return { title: shorten(k, 55), goal: '' }; })
      : [{ title: cap('Memahami ' + topic), goal: '' }, { title: 'Menerapkan ' + topic, goal: '' }];
    var per = Math.ceil(list.length / 4);
    var groups = [];
    list.forEach(function (x, i) {
      if (i % per === 0) groups.push({ title: x.title, goal: x.goal });
      else if (x.goal) groups[groups.length - 1].goal += '\n' + x.goal;
      else groups[groups.length - 1].title = shorten(groups[groups.length - 1].title + ', ' + x.title, 60);
    });
    return groups.concat({ title: P.finalMission, goal: g.indicators.length === 1 ? g.indicators[0] : '' });
  }

  // Tempat, pembimbing, dan aktivitas yang kosong memakai bawaan tipe. Misi disusun ulang hanya jika goals diberikan.
  P.planMissions = function (out, goals) {
    var type = P.mediaTypes[out.meta.genre];
    if (!out.gameplay.locations.some(function (l) { return l.trim(); })) out.gameplay.locations = [type.start].concat(type.spots);
    out.flow.prologLocation = out.flow.prologLocation || out.gameplay.locations[0];
    out.flow.prologMentor = out.flow.prologMentor || P.starterMentor;
    var places = out.gameplay.locations.filter(function (l) { return l.trim() && l !== out.flow.prologLocation; });
    if (!places.length) places = [out.flow.prologLocation];
    var activities = out.flow.activityTypes.filter(function (t) { return t.trim(); });
    function mission(x, i, all) {
      // Uji akhir memakai tempat dan aktivitas terakhir, biasanya kuis atau penarikan kesimpulan.
      function pick(list) { return list[i === all.length - 1 ? list.length - 1 : i % list.length] || ''; }
      return {
        missionNumber: i + 1, title: x.title.trim() ? x.title : cap(type.unit) + ' ' + (i + 1) + ' — ' + (i === all.length - 1 ? P.finalMission : 'Latihan ' + (i + 1)),
        location: x.location || pick(places), npc: x.npc || out.flow.prologMentor, activityType: x.activityType || pick(activities), goal: x.goal,
      };
    }
    if (goals) {
      out.flow.levels = goals.map(function (g, li) {
        return {
          levelNumber: li + 1,
          levelTitle: type.level + ' ' + (li + 1),
          goal: g.text && g.hours ? g.text + ' (' + g.hours + ' JP)' : g.text,
          missions: missionPlan(g).map(function (x, i) { return { title: cap(type.unit) + ' ' + (i + 1) + ' — ' + x.title, goal: x.goal }; }).map(mission),
        };
      });
    } else out.flow.levels.forEach(function (l) { l.missions = l.missions.map(mission); });
    return out;
  };

  // Contoh bawaan diganti templat kosong lebih dulu. Formulir milik guru dipertahankan, kecuali yang memang datang dari berkas.
  P.configFromFiles = function (config, a, picked, chosen) {
    var genre = config.meta.genre;
    var blankId = 'preset-kosong-' + genre;
    var demo = config.meta.presetId !== blankId && P.presets.some(function (p) { return p.id === config.meta.presetId; });
    var out = demo ? P.clonePreset(blankId) : JSON.parse(JSON.stringify(config));
    var goals = picked.map(function (i) { return a.goals[i]; });
    var sections = chosen.map(function (i) { return a.sections[i]; });
    if (!goals.length) goals = [goal('', '', { topics: sections.map(function (s) { return s.title; }) })];

    out.meta = { presetId: '', presetName: '', genre: genre, version: out.meta.version };
    ['subject', 'department', 'grade'].forEach(function (k) { out.identity[k] = a.identity[k] || out.identity[k]; });
    out.hud.credits.author = a.identity.author || out.hud.credits.author;
    var elements = unique(goals.map(function (g) { return g.element; }));
    var first = goals[0];
    out.identity.title = goals.length > 1 && elements.length === 1 ? titleCase(shorten(elements[0], 55))
      : first.text ? (first.topics.length === 1 ? titleCase(shorten(first.topics[0], 55)) : subjectOf(first.text, 55))
      : titleCase(shorten((picked.length && (first.topics[0] || first.element)) || a.identity.title || out.identity.title, 55));

    var titles = sections.map(function (s) { return letters(s.title); });
    var points = unique(goals.flatMap(function (g) { return g.topics; })).filter(function (t) { return titles.indexOf(letters(t)) === -1; });
    out.curriculum = {
      phase: a.identity.phase,
      element: elements.join('; ') || a.identity.element,
      cp: unique(goals.map(function (g) { return g.cp; })).join('\n') || a.cp,
      files: a.files.join(', '),
      material: (picked.length && points.length ? ['Pokok materi: ' + points.join('; ')] : [])
        .concat(sections.map(function (s) { return '## ' + s.title + '\n' + s.text; })).join('\n\n'),
    };

    // Rancangan lama membahas materi sebelumnya, jadi disusun ulang dari berkas ini.
    return P.planMissions(P.clearDesign(out), goals);
  };
})(window.Portal = window.Portal || {});
