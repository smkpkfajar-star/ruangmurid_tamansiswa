// Aturan skor, nyawa, checkpoint, dan pemeriksa data.js. Tidak menyentuh tampilan, jadi bisa diuji dengan Node.
window.Misi = window.Misi || {};
(function (M) {
  'use strict';
  const PLACES = ['balai', 'kolam', 'sawah', 'kandang', 'produksi', 'pasar', 'klinik', 'koperasi', 'keuangan', 'panggung'];

  M.missions = (data) => data.level.flatMap((level, li) => level.misi.map((m, mi) =>
    Object.assign({}, m, { level: li + 1, levelTitle: level.judul, last: mi === level.misi.length - 1 })));

  M.newSave = (rules) => ({ prolog: false, skor: [], penalti: 0, nyawa: rules.nyawa });
  M.percent = (right, total) => Math.round(100 * right / total);
  M.stars = (score, rules) => rules.bintang.filter((min) => score >= min).length;
  M.total = (save) => Math.max(0, save.skor.reduce((a, b) => a + b, 0) - save.penalti);

  // Hasil satu misi. "back" berarti nyawa habis dan pemain kembali ke misi sebelumnya.
  M.finish = (save, missions, score, rules) => {
    const i = save.skor.length;
    const next = Object.assign({}, save, { skor: save.skor.slice() });
    const out = { save: next, passed: score >= rules.lulus, last: missions[i].last, before: M.total(save), penalty: 0, back: false };
    if (out.passed) {
      next.skor.push(score);
    } else {
      if (out.last) out.penalty = Math.min(rules.penalti, out.before);
      next.penalti += out.penalty;
      next.nyawa -= 1;
    }
    out.after = M.total(next);
    out.lives = next.nyawa;
    if (next.nyawa < 1) {
      out.back = true;
      next.nyawa = rules.nyawa;
      next.skor.pop();
    }
    return out;
  };

  // Simpanan bisa rusak atau berasal dari jumlah misi yang berbeda, jadi setiap nilai diperiksa.
  M.readSave = (raw, missions, rules) => {
    let s;
    try { s = JSON.parse(raw); } catch (e) { return null; }
    if (!s || typeof s !== 'object' || !Array.isArray(s.skor)) return null;
    const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
    if (!s.skor.every((v) => whole(v, rules.lulus, 100)) || s.skor.length > missions.length) return null;
    return {
      prolog: s.prolog === true || s.skor.length > 0,
      skor: s.skor,
      penalti: whole(s.penalti, 0, 1e6) ? s.penalti : 0,
      nyawa: whole(s.nyawa, 1, rules.nyawa) ? s.nyawa : rules.nyawa,
    };
  };

  // Guru mengubah data.js dengan tangan, jadi kesalahan dijelaskan dengan kalimat biasa.
  M.check = (data) => {
    const bad = [];
    const text = (v) => typeof v === 'string' && v.trim() !== '';
    const list = (v, min, max) => Array.isArray(v) && v.length >= min && v.length <= (max || Infinity);
    const need = (ok, where, what) => { if (!ok) bad.push(where + ': ' + what); };
    if (!data) return ['data.js tidak terbaca. Biasanya ada koma, kurung, atau tanda kutip yang terhapus.'];
    const r = data.aturan || {};
    need(Number.isInteger(r.nyawa) && r.nyawa >= 1 && r.nyawa <= 5, 'aturan', 'nyawa harus angka 1 sampai 5.');
    need(r.lulus > 0 && r.lulus <= 100 && list(r.bintang, 3, 3), 'aturan', 'lulus harus 1 sampai 100, bintang harus tiga angka.');
    PLACES.forEach((id) => {
      const p = (data.lokasi || {})[id] || {};
      need(['nama', 'tokoh', 'peran', 'belum', 'sudah'].every((k) => text(p[k])), 'lokasi ' + id, 'nama, tokoh, peran, belum, dan sudah wajib diisi.');
    });

    const kinds = {
      pilihan: (a, w) => {
        need(list(a.soal, 1), w, 'soal masih kosong.');
        (a.soal || []).forEach((q, i) => {
          const at = w + ', soal ' + (i + 1);
          need(text(q.tanya) && text(q.alasan), at, 'tanya dan alasan wajib diisi.');
          need(list(q.opsi, 2, 5) && q.opsi.every(text), at, 'opsi harus 2 sampai 5 teks.');
          need(Number.isInteger(q.benar) && !!(q.opsi || [])[q.benar], at, 'benar harus nomor urut opsi, dimulai dari 0.');
        });
      },
      benarSalah: (a, w) => need(list(a.pernyataan, 1) && a.pernyataan.every((q) => text(q.teks) && text(q.alasan) && typeof q.benar === 'boolean'),
        w, 'setiap pernyataan perlu teks, alasan, dan benar: true atau false.'),
      cocokkan: (a, w) => need(list(a.pasangan, 2, 5) && a.pasangan.every((p) => list(p, 2, 2) && p.every(text)), w, 'pasangan harus 2 sampai 5, masing-masing berisi dua teks.'),
      urutkan: (a, w) => need(list(a.langkah, 2, 6) && a.langkah.every(text), w, 'langkah harus 2 sampai 6 teks.'),
      kelompokkan: (a, w) => {
        need(list(a.wadah, 2, 4) && a.wadah.every(text), w, 'wadah harus 2 sampai 4 teks.');
        need(list(a.benda, 2) && a.benda.every((b) => list(b, 2, 2) && text(b[0]) && !!(a.wadah || [])[b[1]]), w, 'setiap benda perlu teks dan nomor wadah, dimulai dari 0.');
      },
      hitung: (a, w) => ['biaya', 'pendapatan'].forEach((k) =>
        need(list(a[k], 1, 5) && a[k].every((b) => list(b, 2, 2) && text(b[0]) && Number.isInteger(b[1]) && b[1] > 0), w, k + ' harus 1 sampai 5 baris berisi teks dan angka tanpa titik.')),
    };
    const stage = (m, w) => {
      need(PLACES.includes(m.lokasi), w, 'lokasi "' + m.lokasi + '" tidak dikenal. Pilih: ' + PLACES.join(', ') + '.');
      need(['judul', 'instruksi', 'hasil'].every((k) => text(m[k])), w, 'judul, instruksi, dan hasil wajib diisi.');
      need(list(m.dialog, 1) && m.dialog.every(text), w, 'dialog harus berisi minimal satu teks.');
      need([].concat(m.dialog || []).every((d) => String(d).length <= 200), w, 'satu teks dialog paling banyak 200 huruf. Bagi menjadi dua teks.');
      need((m.materi || []).every((p) => text(p.judul) && text(p.teks)), w, 'setiap materi perlu judul dan teks.');
      const a = m.aktivitas || {};
      if (kinds[a.jenis]) kinds[a.jenis](a, w);
      else bad.push(w + ': jenis aktivitas "' + a.jenis + '" tidak dikenal. Pilih: ' + Object.keys(kinds).join(', ') + '.');
    };
    stage(data.prolog || {}, 'prolog');
    need(list(data.level, 1) && data.level.every((l) => text(l.judul) && list(l.misi, 1)), 'level', 'setiap level perlu judul dan minimal satu misi.');
    if (!bad.length) M.missions(data).forEach((m, i) => stage(m, 'misi ' + (i + 1)));
    return bad;
  };
})(window.Misi);
