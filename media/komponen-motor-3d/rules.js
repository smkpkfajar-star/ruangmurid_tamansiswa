// Aturan tanpa tampilan: pemeriksa data.js, urutan perakitan, penyusunan soal, dan nilai.
window.Motor = window.Motor || {};
(function (M) {
  'use strict';

  // Titik tunjuk tiap komponen pada motor (meter), lalu arah pandang terbaik: azimut dan elevasi kamera (derajat).
  // sisi: 1 = tampak dari kanan, -1 = dari kiri, 2 = dari kedua sisi, 0 = tersembunyi di dalam mesin.
  M.TITIK = {
    busi: [0.163, 0.572, 0.105, 38, 18, 1], kepalaSilinder: [0.155, 0.612, 0.058, 38, 22, 2], blokSilinder: [0.13, 0.49, 0.072, 38, 14, 2],
    piston: [0.129, 0.485, 0, 30, 10, 0], porosEngkol: [0.105, 0.318, 0, 30, 10, 0], bakMesin: [0.15, 0.31, 0.092, 30, 14, 2],
    karburator: [-0.006, 0.575, 0.03, 22, 16, 2], saringanUdara: [-0.162, 0.6, 0.064, 18, 16, 2], knalpot: [-0.56, 0.238, 0.218, 24, 14, 1],
    kopling: [0, 0.345, 0.095, 24, 12, 0], girDepan: [-0.085, 0.345, -0.092, 196, 12, -1], rantai: [-0.36, 0.383, -0.09, 192, 12, -1], girBelakang: [-0.6, 0.356, -0.088, 200, 12, -1],
    setang: [0.26, 1.003, 0.29, -42, 24, 2], garpu: [0.467, 0.654, 0.1, 42, 10, 2], peredamKejut: [-0.5, 0.54, 0.168, 14, 12, 2], lenganAyun: [-0.42, 0.323, 0.128, 24, 24, 2],
    rodaDepan: [0.858, 0.147, 0.04, 36, 12, 2], cakram: [0.73, 0.246, 0.06, 24, 8, 1], kaliper: [0.539, 0.299, 0.094, 16, 10, 1], rodaBelakang: [-0.862, 0.154, 0.045, -30, 14, 2], tromol: [-0.622, 0.352, 0.062, -8, 14, 1],
    aki: [-0.33, 0.6, 0.042, 12, 18, 2], koil: [0.215, 0.7, 0.05, 40, 12, 1], lampuDepan: [0.5, 0.79, 0.06, 62, 10, 2], lampuSein: [0.45, 0.79, 0.182, 52, 14, 2], lampuBelakang: [-0.885, 0.7, 0.04, -52, 14, 2], speedometer: [0.375, 0.965, 0.03, -72, 42, 2],
    rangka: [0.342, 0.58, 0.014, 34, 14, 2], tangki: [0.09, 0.86, 0.112, 34, 22, 2], jok: [-0.45, 0.832, 0.09, 26, 26, 2], spakbor: [0.73, 0.615, 0.03, 40, 18, 2], standar: [-0.18, 0.06, 0.115, 22, 10, 2],
  };
  M.ID = Object.keys(M.TITIK);
  M.LANGKAH = ['lenganAyun', 'peredamKejut', 'garpu', 'setang', 'rodaDepan', 'kaliper', 'rodaBelakang', 'mesin', 'rantai', 'karburator', 'knalpot', 'aki', 'lampuDepan', 'lampuBelakang', 'tangki', 'jok'];
  M.TITIK_LANGKAH = (id) => M.TITIK[id === 'mesin' ? 'blokSilinder' : id];

  // Titik yang sama dilihat dari sisi kiri motor.
  M.cermin = (t) => (t[5] === 2 ? [t[0], t[1], -t[2]].concat(t.slice(3)) : t);
  // Soal dan perakitan dilihat hampir tegak lurus dari kanan (20) atau kiri (200).
  M.arahSisi = (kiri) => ({ az: kiri ? 200 : 20, el: 10 });
  M.tampakDari = (t, kiri) => (kiri ? [-1, 2] : [1, 2]).includes(t[5]);
  // Letak titik pada layar untuk arah itu, dalam meter: ke kanan dan ke atas.
  const datar = (t, kiri) => {
    const p = kiri ? M.cermin(t) : t, w = M.arahSisi(kiri), a = w.az * Math.PI / 180, e = w.el * Math.PI / 180;
    return [p[0] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.cos(e) - (p[0] * Math.sin(a) + p[2] * Math.cos(a)) * Math.sin(e)];
  };

  /* ---------- Pemeriksa data.js ---------- */
  M.check = (d) => {
    if (!d || typeof d !== 'object') return ['data.js tidak terbaca. Biasanya ada koma, tanda kutip, atau kurung yang terhapus.'];
    const out = [], text = (v) => typeof v === 'string' && v.trim() !== '', list = (v) => (Array.isArray(v) ? v : []), obj = (v) => (v && typeof v === 'object' ? v : {});
    const quoted = (v) => '"' + v + '"';
    if (!text(d.judul)) out.push('judul belum diisi.');
    if (!(d.lulus >= 0 && d.lulus <= 100)) out.push('lulus harus angka 0 sampai 100.');
    ['letak', 'fungsi', 'kasus'].forEach((k) => { if (!Number.isInteger(obj(d.soal)[k]) || d.soal[k] < 0) out.push('soal.' + k + ' harus angka bulat, minimal 0.'); });
    if (M.jumlah(d) < 1) out.push('soal: jumlah soal minimal 1.');
    if (obj(d.soal).kasus > list(d.kasus).length) out.push('soal.kasus meminta ' + d.soal.kasus + ' soal, tetapi hanya ada ' + list(d.kasus).length + ' kasus.');

    const komponen = obj(d.komponen);
    M.ID.forEach((id) => {
      const k = komponen[id];
      if (!k) { out.push('komponen ' + quoted(id) + ' tidak ada.'); return; }
      ['nama', 'fungsi', 'letak', 'rawat'].forEach((f) => { if (!text(k[f])) out.push('komponen ' + quoted(id) + ': ' + f + ' belum diisi.'); });
      if (text(k.nama) && text(k.fungsi) && k.fungsi.toLowerCase().includes(k.nama.toLowerCase())) out.push('komponen ' + quoted(id) + ': fungsi menyebut namanya sendiri, sehingga soal fungsi membocorkan jawaban.');
    });
    Object.keys(komponen).forEach((id) => { if (!M.ID.includes(id)) out.push('komponen ' + quoted(id) + ' tidak ada di model 3D.'); });

    const placed = [];
    if (!list(d.sistem).length) out.push('sistem belum diisi.');
    list(d.sistem).forEach((s, i) => {
      if (!text(obj(s).nama) || !text(obj(s).id)) out.push('sistem ' + (i + 1) + ': id dan nama harus diisi.');
      list(obj(s).komponen).forEach((id) => {
        if (!M.ID.includes(id)) out.push('sistem ' + (i + 1) + ': komponen ' + quoted(id) + ' tidak dikenal.');
        else if (placed.includes(id)) out.push('sistem ' + (i + 1) + ': komponen ' + quoted(id) + ' sudah dipakai sistem lain.');
        placed.push(id);
      });
    });
    M.ID.forEach((id) => { if (!placed.includes(id)) out.push('sistem: komponen ' + quoted(id) + ' belum masuk sistem mana pun.'); });

    const steps = list(d.rakit).map((r) => obj(r).id);
    M.LANGKAH.forEach((id) => { if (!steps.includes(id)) out.push('rakit: langkah ' + quoted(id) + ' tidak ada.'); });
    list(d.rakit).forEach((r, i) => {
      if (!M.LANGKAH.includes(obj(r).id)) { out.push('rakit ' + (i + 1) + ': langkah ' + quoted(obj(r).id) + ' tidak dikenal.'); return; }
      if (steps.indexOf(r.id) !== i) out.push('rakit ' + (i + 1) + ': langkah ' + quoted(r.id) + ' ditulis dua kali.');
      if (!text(r.nama)) out.push('rakit ' + (i + 1) + ': nama belum diisi.');
      Object.entries(obj(r.butuh)).forEach(([id, why]) => {
        if (!steps.includes(id)) out.push('rakit ' + (i + 1) + ': butuh menyebut langkah ' + quoted(id) + ' yang tidak dikenal.');
        if (!text(why)) out.push('rakit ' + (i + 1) + ': alasan untuk ' + quoted(id) + ' belum diisi.');
      });
    });
    // Langkah yang saling menunggu tidak akan pernah bisa dipasang.
    if (!out.length) {
      const done = [];
      for (let again = true; again;) { again = false; d.rakit.forEach((r) => { if (!done.includes(r.id) && !M.kurang(d, done, r.id)) { done.push(r.id); again = true; } }); }
      d.rakit.forEach((r) => { if (!done.includes(r.id)) out.push('rakit: langkah ' + quoted(r.id) + ' tidak bisa dipasang karena syaratnya saling menunggu.'); });
    }

    list(d.kasus).forEach((k, i) => {
      const n = 'kasus ' + (i + 1) + ': ', p = list(obj(k).pilihan);
      if (!text(obj(k).tanya)) out.push(n + 'tanya belum diisi.');
      if (p.length < 2 || p.length > 5 || !p.every(text)) out.push(n + 'pilihan harus 2 sampai 5 teks.');
      if (!Number.isInteger(obj(k).jawab) || k.jawab < 0 || k.jawab >= p.length) out.push(n + 'jawab harus nomor pilihan, dihitung dari 0.');
      if (!text(obj(k).alasan)) out.push(n + 'alasan belum diisi.');
      if (!M.ID.includes(obj(k).komponen)) out.push(n + 'komponen ' + quoted(obj(k).komponen) + ' tidak dikenal.');
    });
    return out;
  };

  /* ---------- Rakit ---------- */
  // Syarat pertama yang belum terpenuhi untuk memasang satu langkah, atau null jika sudah boleh dipasang.
  M.kurang = (d, done, id) => {
    const need = Object.entries(d.rakit.find((r) => r.id === id).butuh || {}).find(([k]) => !done.includes(k));
    return need ? { id: need[0], nama: d.rakit.find((r) => r.id === need[0]).nama, alasan: need[1] } : null;
  };

  /* ---------- Penanda dan soal ---------- */
  M.acak = (list, rnd = Math.random) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // Satu titik yang benar dan paling banyak tiga titik lain, dalam urutan acak. "jarak" = lebar kepala pin di layar, dalam meter.
  // Kepala pin berada di atas ujungnya, jadi ujung pin lain juga tidak boleh tertutup kepala itu.
  M.pilihTitik = (id, others, titik, kiri, jarak, rnd) => {
    const lega = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1]; return Math.hypot(x, y) >= jarak && Math.hypot(x, Math.abs(y) - jarak * 0.8) >= jarak * 0.6; };
    const at = (o) => datar(titik(o), kiri), pool = others.filter((o) => o !== id && M.tampakDari(titik(o), kiri)); let best = [id];
    for (let i = 0; i < 30 && best.length < 4; i++) {
      const out = [id];
      M.acak(pool, rnd).forEach((o) => { if (out.length < 4 && out.every((p) => lega(at(p), at(o)))) out.push(o); });
      if (out.length > best.length) best = out;
    }
    return M.acak(best, rnd);
  };

  const kecil = (text) => text[0].toLowerCase() + text.slice(1);
  M.jumlah = (d) => ['letak', 'fungsi', 'kasus'].reduce((n, k) => n + ((d.soal && d.soal[k]) || 0), 0);

  // Menyusun soal sekali main. Tanpa 3D, soal letak diganti soal fungsi karena tidak ada motor yang bisa ditunjuk.
  M.soal = (d, tanpa3d, jarak, rnd) => {
    const out = [], used = [], systemOf = (id) => d.sistem.find((s) => s.komponen.includes(id));
    // Komponen diambil bergiliran dari tiap sistem supaya soal tidak menumpuk di satu sistem.
    const take = (n, ok) => {
      const queues = M.acak(d.sistem, rnd).map((s) => M.acak(s.komponen.filter((id) => ok(id) && !used.includes(id)), rnd)), got = [];
      while (got.length < n && queues.some((q) => q.length)) queues.forEach((q) => { if (got.length < n && q.length) got.push(q.pop()); });
      used.push(...got);
      return got;
    };
    const cases = M.acak(d.kasus, rnd).slice(0, d.soal.kasus);
    used.push(...cases.map((k) => k.komponen));

    if (!tanpa3d) take(d.soal.letak, (id) => M.TITIK[id][5] !== 0).forEach((id) => {
      const left = M.TITIK[id][5] === -1, opsi = M.pilihTitik(id, M.ID, (o) => M.TITIK[o], left, jarak, rnd);
      out.push({ jenis: 'letak', komponen: id, kiri: left, tanya: 'Penanda mana yang menunjuk ' + d.komponen[id].nama.toLowerCase() + '?', opsi, benar: opsi.indexOf(id), alasan: 'Letaknya ' + kecil(d.komponen[id].letak) });
    });
    take(d.soal.fungsi + (tanpa3d ? d.soal.letak : 0), () => true).forEach((id) => {
      const near = M.acak(systemOf(id).komponen.filter((o) => o !== id), rnd), rest = M.acak(M.ID.filter((o) => o !== id && !near.includes(o)), rnd);
      const opsi = M.acak([id].concat(near.concat(rest).slice(0, 3)), rnd);
      out.push({ jenis: 'fungsi', komponen: id, tanya: 'Komponen mana yang tugasnya ' + kecil(d.komponen[id].fungsi).replace(/\.$/, '') + '?', opsi: opsi.map((o) => d.komponen[o].nama), benar: opsi.indexOf(id), alasan: 'Jawabannya ' + d.komponen[id].nama.toLowerCase() + '. Letaknya ' + kecil(d.komponen[id].letak) });
    });
    cases.forEach((k) => {
      const order = M.acak(k.pilihan.map((_, i) => i), rnd);
      out.push({ jenis: 'kasus', komponen: k.komponen, tanya: k.tanya, opsi: order.map((i) => k.pilihan[i]), benar: order.indexOf(k.jawab), alasan: k.alasan });
    });
    return out;
  };

  M.nilai = (benar, total) => (total ? Math.round(benar / total * 100) : 0);
})(window.Motor);
