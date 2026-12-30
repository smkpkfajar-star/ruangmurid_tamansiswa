// Layar: laci komponen (Kenali), perakitan (Rakit), dan soal (Uji).
(function (M) {
  'use strict';

  const D = M.DATA, $ = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HURUF = ['A', 'B', 'C', 'D', 'E'];
  const ARAH = { mesin: 34, tenaga: 200, kemudi: 38, rem: 28, listrik: 40, rangka: 34 }; // arah kamera saat sebuah laci dibuka

  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, val]) => {
      if (val === false || val == null) return;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), val); else el.setAttribute(k, val === true ? '' : val);
    });
    el.append(...kids.flat(5).filter((c) => c !== null && c !== undefined && c !== false));
    return el;
  };
  const store = {
    get(k, other) { try { return JSON.parse(localStorage.getItem('komponen-motor-3d:' + k)) || other; } catch (e) { return other; } },
    set(k, val) { try { localStorage.setItem('komponen-motor-3d:' + k, JSON.stringify(val)); } catch (e) { /* mode privat: progres tidak disimpan */ } },
  };
  const ids = (list) => (Array.isArray(list) ? list.filter((id, i) => M.ID.includes(id) && list.indexOf(id) === i) : []);
  const steps = (list) => (Array.isArray(list) ? list.filter((id, i) => M.LANGKAH.includes(id) && list.indexOf(id) === i) : []);

  /* ---------- Suara ---------- */
  const sound = (() => {
    let on = store.get('suara', 'ya') !== 'tidak', ctx = null, noise = null;
    const play = (fn) => {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!on || !Context) return;
      try {
        ctx = ctx || new Context(); if (ctx.state === 'suspended') Promise.resolve(ctx.resume()).catch(() => {});
        if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        fn(ctx.currentTime);
      } catch (e) { on = false; } // perangkat tanpa keluaran suara
    };
    const env = (t, level, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(ctx.destination); return g; };
    const tone = (t, f, level, len, type = 'sine') => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(env(t, level, len)); o.start(t); o.stop(t + len); return o; };
    const hiss = (t, f, level, len) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.4; s.connect(b); b.connect(env(t, level, len)); s.start(t); s.stop(t + len); };
    return {
      get on() { return on; },
      toggle() { on = !on; store.set('suara', on ? 'ya' : 'tidak'); if (on) this.klik(); },
      laci: () => play((t) => { hiss(t, 900, 0.16, 0.16); hiss(t + 0.13, 2200, 0.2, 0.04); }),
      klik: () => play((t) => hiss(t, 3200, 0.22, 0.03)),
      pasang: () => play((t) => { tone(t, 140, 0.32, 0.16).frequency.exponentialRampToValueAtTime(60, t + 0.15); hiss(t, 1800, 0.3, 0.05); [2430, 3710].forEach((f) => tone(t, f, 0.05, 0.3)); [0.16, 0.22, 0.28].forEach((d) => hiss(t + d, 4200, 0.16, 0.02)); }),
      benar: () => play((t) => { tone(t, 784, 0.14, 0.22, 'triangle'); tone(t + 0.1, 1175, 0.14, 0.34, 'triangle'); }),
      salah: () => play((t) => { tone(t, 196, 0.16, 0.2, 'triangle'); tone(t + 0.13, 147, 0.16, 0.28, 'triangle'); }),
      selesai: () => play((t) => [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.12, f, 0.13, 0.5, 'triangle'))),
    };
  })();

  /* ---------- Keadaan ---------- */
  let st, tanpa3d = false, mode = '';
  let laci = null, pilih = null; // Kenali: laci yang terbuka dan komponen yang sedang dibaca
  let dilihat = ids(store.get('dilihat', []));
  const isi = $('isi'), penanda = $('penanda'), garis = $('garis');
  const nama = (id) => D.komponen[id].nama, langkah = (id) => D.rakit.find((r) => r.id === id);
  const kabar = (text) => { $('kabar').textContent = text; };
  const panel = (kelas, ...kids) => {
    const fokus = isi.contains(document.activeElement);
    isi.className = kelas; isi.replaceChildren(...kids.flat(3).filter(Boolean)); isi.scrollTop = 0;
    if (fokus) isi.focus({ preventScroll: true }); // tombol yang tadi ditekan sudah diganti; pengguna papan ketik tidak kembali ke awal halaman
  };
  const tombol = (text, onclick, kelas = 'tombol') => h('button', { type: 'button', class: kelas, onclick }, text);
  const gambar = (src, w = 240, t = 160) => h('img', { src: 'assets/komponen/' + src + '.webp', width: w, height: t, alt: '', loading: 'lazy' });
  const utuh = (az = 35, el = 14) => ({ az, el, urai: 0, ruang: [0, 0, 6, 54] });

  const dariSisi = (kiri) => Object.assign(utuh(), M.arahSisi(kiri), { ruang: [0, 0, 34, 54] });
  const jarakPenanda = () => (parseFloat(getComputedStyle(document.documentElement).fontSize) * parseFloat(getComputedStyle(penanda).getPropertyValue('--pin')) + 8) / st.skala(dariSisi(false)); // supaya lingkaran tidak saling menutupi

  /* ---------- Penanda di atas motor ---------- */
  let tanda = [], tunggu = 0;
  const lebar = () => $('panggung').clientWidth, tinggi = () => $('panggung').clientHeight;
  const titikKini = (t) => (Math.cos(st.view.az * Math.PI / 180) < 0 ? M.cermin(t) : t);
  // jenis "nama": titik kecil dengan nama di tepi. jenis "huruf": lingkaran A sampai D yang bisa ditekan.
  const pasangTanda = (list, jenis) => {
    tanda = tanpa3d ? [] : list.map((o) => {
      const dot = h('button', { type: 'button', tabindex: '-1', class: jenis === 'huruf' ? 'huruf' : 'titik', onclick: o.tekan }, jenis === 'huruf' ? o.teks : '');
      return Object.assign({ dot, label: jenis === 'huruf' ? null : h('button', { type: 'button', tabindex: '-1', class: 'nama', onclick: o.tekan }, o.teks) }, o);
    });
    penanda.replaceChildren(...tanda.flatMap((t) => [t.dot, t.label].filter(Boolean))); garis.replaceChildren();
    penanda.classList.add('gerak'); if (tanda.length) st.gambar();
  };
  const ikutiMotor = () => {
    tanda.forEach((t) => { const p = st.layar(t.tetap ? t.titik : titikKini(t.titik), t.id); t.x = p.x; t.y = p.y; t.dot.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)'; });
    if (!tanda.some((t) => t.label)) return;
    penanda.classList.add('gerak'); garis.replaceChildren(); clearTimeout(tunggu); tunggu = setTimeout(tataNama, 130);
  };
  // Nama ditata di tepi kiri dan kanan setelah motor berhenti bergerak, supaya tidak saling menutupi.
  const tataNama = () => {
    const W = lebar(), H = tinggi() - 60, named = tanda.filter((t) => t.label);
    if (!named.length) return;
    const wide = W >= 600 && H >= 260, size = named.map((t) => t.label.offsetWidth), tall = named[0].label.offsetHeight + 6;
    penanda.classList.toggle('sempit', !wide && named.length > 1);
    const put = (t, x, y) => {
      const w = t.label.offsetWidth, tx = Math.min(W - w - 8, Math.max(8, x)), ty = Math.min(H - tall, Math.max(8, y));
      t.label.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px)';
      if (!wide && named.length > 1) return;
      const right = tx > t.x, line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      Object.entries({ x1: t.x, y1: t.y, x2: right ? tx : tx + w < t.x ? tx + w : tx + w / 2, y2: ty + tall / 2 - 3 }).forEach(([k, val]) => line.setAttribute(k, val.toFixed(1))); garis.append(line);
    };
    const [kiri, kanan] = st.tepi(named.map((t) => t.id));
    if (named.length === 1) { const t = named[0], fits = kanan + 22 + size[0] < W - 8; put(t, fits ? kanan + 14 : kiri - 14 - size[0] > 8 ? kiri - 14 - size[0] : t.x + 46, t.y > 90 ? t.y - 60 : t.y + 36); } else {
      const order = named.slice().sort((a, b) => a.x - b.x), muatan = Math.floor(H / tall), total = order.length;
      // Pembagian terbaik: garis penunjuk pendek, tetapi kedua tepi tetap seimbang.
      const biaya = (n) => order.reduce((sum, t, i) => sum + (i < n ? t.x - kiri : kanan - t.x), 0) + W / 75 * Math.pow(total - 2 * n, 2);
      let cut = Math.ceil(total / 2); for (let n = Math.max(0, total - muatan); n <= Math.min(total, muatan); n++) if (biaya(n) < biaya(cut)) cut = n;
      const sides = [order.slice(0, cut), order.slice(cut)];
      sides.forEach((list, k) => {
        const rows = list.sort((a, b) => a.y - b.y), ys = []; let y = 10;
        rows.forEach((t) => { y = Math.max(y, t.y - tall / 2); ys.push(y); y += tall; });
        let floor = H; for (let i = ys.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], floor - tall); floor = ys[i]; }
        const widest = Math.max(...rows.map((t) => t.label.offsetWidth));
        rows.forEach((t, i) => put(t, k ? Math.min(W - 10 - widest, kanan + 14) : Math.max(10 + widest, kiri - 14) - t.label.offsetWidth, ys[i]));
      });
    }
    penanda.classList.remove('gerak');
  };

  /* ---------- Kenali ---------- */
  const sistemDari = (id) => D.sistem.find((s) => s.komponen.includes(id));
  const petak = (id, tekan, kelas = '') => h('button', { type: 'button', class: 'petak ' + kelas, 'data-id': id, onclick: tekan }, gambar(id), h('span', {}, nama(id)));
  // Membingkai isi laci yang terbuka, atau seluruh motor jika semua laci tertutup.
  const lihatLaci = (az, el, detik) => st.lihat({ az, el, ids: laci && laci.komponen, longgar: laci ? 1.08 : 1.04, ruang: laci && lebar() >= 600 ? [130, 130, 8, 54] : [8, 8, 6, 54] }, detik);
  const bukaLaci = (s) => {
    laci = s; pilih = null;
    isi.querySelectorAll('.laci').forEach((el) => { const open = s && el.dataset.id === s.id; el.classList.toggle('buka', !!open); el.querySelector('h2 button').setAttribute('aria-expanded', String(!!open)); });
    st.warnai(s && s.komponen);
    lihatLaci(ARAH[s ? s.id : ''] || 34, 14, 0.9);
    pasangTanda(s ? s.komponen.map((id) => ({ id, teks: nama(id), titik: M.TITIK[id], tekan: () => baca(id) })) : [], 'nama');
  };
  const daftar = (fokus) => {
    panel('rak', D.sistem.map((s) => {
      const n = s.komponen.filter((id) => dilihat.includes(id)).length, key = 'laci-' + s.id;
      const button = h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': key, onclick: () => {
        const open = laci !== s; sound.laci(); bukaLaci(open ? s : null);
        if (open) setTimeout(() => { if (box.isConnected) box.scrollIntoView({ block: 'nearest' }); }, still ? 0 : 260); // setelah laci selesai terbuka
      } }, h('span', { class: 'slip' }, s.nama), h('span', { class: 'hitung' + (n === s.komponen.length ? ' penuh' : '') }, n + ' dari ' + s.komponen.length, h('span', { class: 'sr' }, ' dikenali')));
      const box = h('section', { class: 'laci', 'data-id': s.id }, h('h2', {}, button), h('div', { class: 'busa', id: key }, h('div', {}, h('div', { class: 'baki' }, s.komponen.map((id) => petak(id, () => baca(id), dilihat.includes(id) ? 'kenal' : ''))))));
      return box;
    }));
    bukaLaci(laci);
    if (fokus) { const el = isi.querySelector('[data-id="' + fokus + '"]'); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); } }
  };
  const baca = (id) => {
    const k = D.komponen[id], s = sistemDari(id), i = s.komponen.indexOf(id), step = (n) => () => baca(s.komponen[(i + n + s.komponen.length) % s.komponen.length]);
    laci = s; pilih = id; sound.klik(); $('petunjuk').hidden = $('nama-tunjuk').hidden = true;
    if (!dilihat.includes(id)) { dilihat = dilihat.concat(id); store.set('dilihat', dilihat); }
    const title = h('h2', { tabindex: '-1' }, k.nama), part = (label, text) => [h('dt', {}, label), h('dd', {}, text)];
    panel('kartu-kerja', tombol('Kembali ke laci ' + s.nama.toLowerCase(), () => { pilih = null; sound.laci(); daftar(id); }, 'kembali'),
      h('article', { class: 'kertas' }, tanpa3d ? gambar(id) : null, title, h('dl', {}, part('Fungsi', k.fungsi), part('Letak', k.letak), part('Perawatan', k.rawat))),
      h('div', { class: 'langkah' }, tombol('Sebelumnya', step(-1)), h('p', {}, (i + 1) + ' dari ' + s.komponen.length), tombol('Berikutnya', step(1))));
    title.focus({ preventScroll: true });
    const t = M.TITIK[id];
    if (st.urai) st.setUrai(0, 0.7).then(() => { $('urai').value = 0; });
    st.warnai([id]); st.kilau((p) => p.id === id); st.lihat({ az: t[3], el: t[4], ids: [id], urai: 0, longgar: 1.55, ruang: [0, 0, 6, 54] });
    pasangTanda([{ id, teks: k.nama, titik: t, tetap: true, tekan: () => {} }], 'nama');
  };

  /* ---------- Rakit ---------- */
  let rakitan = store.get('rakit', {}), tangan = null, keliru = 0, sibuk = false, gulungan = 0;
  rakitan = { selesai: steps(rakitan.selesai), salah: steps(rakitan.salah) };
  const simpanRakit = () => store.set('rakit', rakitan);
  const salahRakit = (id) => { if (!rakitan.salah.includes(id)) { rakitan.salah.push(id); simpanRakit(); } };
  const rakit = (pesan, nada) => {
    const n = rakitan.selesai.length, total = D.rakit.length;
    if (n === total && !sibuk) { selesaiRakit(); return; }
    const opsi = tangan && tangan.opsi;
    panel('perakitan', h('div', { class: 'perintah ' + (nada || '') }, h('p', {}, pesan || (n ? 'Lanjutkan. Ambil komponen berikutnya dari baki.' : 'Rangka sudah berdiri di atas standar. Ambil komponen dari baki, lalu tunjuk tempat pemasangannya di motor.')),
      opsi && h('div', { class: 'abjad', role: 'group', 'aria-label': 'Pilih penanda' }, opsi.map((id, i) => h('button', { type: 'button', class: 'pilih-huruf' + (tangan.bantu && id === tangan.id ? ' bantu' : ''), disabled: tangan.coba.includes(id), onclick: () => tunjuk(id) }, HURUF[i])))),
      h('div', { class: 'maju' }, h('progress', { max: total, value: n, 'aria-label': 'Komponen terpasang' }), h('p', {}, n + ' dari ' + total + ' terpasang')),
      h('div', { class: 'baki' }, D.rakit.slice().sort((a, b) => a.nama.localeCompare(b.nama)).map((r) => { // urut abjad, supaya baki tidak membocorkan urutan pasang
        const done = rakitan.selesai.includes(r.id), active = tangan && tangan.id === r.id;
        return h('button', { type: 'button', class: 'petak' + (done ? ' kosong' : '') + (active ? ' aktif' : ''), 'data-id': r.id, disabled: done, 'aria-pressed': done ? false : String(!!active), onclick: () => ambil(r.id) }, gambar('rakit-' + r.id), h('span', {}, r.nama), done && h('span', { class: 'sr' }, ' sudah terpasang'));
      })), n > 0 && tombol('Ulang dari awal', () => { rakitan = { selesai: [], salah: [] }; simpanRakit(); tangan = null; mulaiRakit(); }, 'tautan'));
    if (pesan) kabar(pesan);
  };
  const fokusBaki = (id) => { const el = isi.querySelector('[data-id="' + id + '"]'); if (el) el.focus({ preventScroll: true }); };
  const ambil = (id) => {
    if (sibuk) return;
    const need = M.kurang(D, rakitan.selesai, id), r = langkah(id);
    if (!tangan) gulungan = isi.scrollTop;
    if (need) { salahRakit(id); sound.salah(); tangan = null; pasangTanda([], 'huruf'); rakit(r.nama + ' belum bisa dipasang. Pasang ' + need.nama.toLowerCase() + ' dulu. ' + need.alasan, 'keliru'); fokusBaki(id); return; }
    sound.klik(); keliru = 0;
    // Penanda lain diambil dari langkah yang belum terpasang, supaya tidak menunjuk tempat yang sudah terisi.
    const kiri = M.TITIK_LANGKAH(id)[5] === -1, semua = D.rakit.map((x) => x.id), cari = (pool) => M.pilihTitik(id, pool, M.TITIK_LANGKAH, kiri, jarakPenanda());
    let opsi = cari(semua.filter((x) => !rakitan.selesai.includes(x))); if (opsi.length < 4) opsi = cari(semua);
    tangan = { id, opsi, coba: [] };
    st.lihat(dariSisi(kiri), 0.6);
    pasangTanda(opsi.map((o, i) => ({ id: null, teks: HURUF[i], titik: kiri ? M.cermin(M.TITIK_LANGKAH(o)) : M.TITIK_LANGKAH(o), tetap: true, tekan: () => tunjuk(o) })), 'huruf');
    rakit('Di mana ' + r.nama.toLowerCase() + ' dipasang? Ketuk salah satu penanda di motor.', 'tanya'); fokusBaki(id);
  };
  const tunjuk = (id) => {
    if (sibuk || !tangan || tangan.coba.includes(id)) return;
    const r = langkah(tangan.id), i = tangan.opsi.indexOf(id);
    if (id !== r.id) {
      keliru++; salahRakit(r.id); sound.salah(); tangan.coba.push(id); tangan.bantu = keliru > 1; tanda[i].dot.classList.add('salah');
      if (tangan.bantu) tanda[tangan.opsi.indexOf(r.id)].dot.classList.add('bantu');
      rakit(tangan.bantu ? 'Penanda ' + HURUF[i] + ' juga bukan. Tempat yang benar ada di penanda ' + HURUF[tangan.opsi.indexOf(r.id)] + '.' : 'Penanda ' + HURUF[i] + ' bukan tempatnya. Coba penanda lain.', 'keliru');
      return;
    }
    const t = M.TITIK_LANGKAH(r.id); sibuk = true; tangan = null;
    rakitan.selesai.push(r.id); simpanRakit(); pasangTanda([], 'huruf');
    rakit(r.nama + ' terpasang.', 'benar'); isi.scrollTop = gulungan; // baki kembali ke tempat terakhir
    st.lihat(utuh(t[3], t[4] + 3), 0.7); st.pasang(rakitan.selesai);
    st.terbang(r.id).then(() => { sibuk = false; if (mode !== 'rakit') return; sound.pasang(); st.kilau((p) => p.langkah === r.id, 0.7); if (rakitan.selesai.length === D.rakit.length) selesaiRakit(true); });
  };
  const selesaiRakit = (baru) => {
    const total = D.rakit.length, ok = total - rakitan.salah.length, title = h('h2', { tabindex: '-1' }, 'Motor selesai dirakit');
    st.pasang(null); st.nyalakanLampu(true);
    if (baru) { sound.selesai(); st.putar(5); } else st.lihat(utuh());
    panel('hasil', h('article', { class: 'kertas' }, title, h('p', { class: 'angka' }, ok + ' dari ' + total), h('p', {}, 'terpasang tanpa salah.'),
      rakitan.salah.length ? [h('p', {}, 'Yang sempat keliru:'), h('ul', {}, D.rakit.filter((r) => rakitan.salah.includes(r.id)).map((r) => h('li', {}, r.nama)))] : h('p', {}, 'Semua komponen langsung tepat di percobaan pertama.')),
      h('div', { class: 'dua' }, tombol('Rakit lagi', () => { rakitan = { selesai: [], salah: [] }; simpanRakit(); mulaiRakit(); }), tombol('Lanjut ke Uji', () => buka('uji'), 'tombol utama')));
    title.focus({ preventScroll: true });
  };
  const mulaiRakit = () => { st.nyalakanLampu(false); st.pasang(rakitan.selesai); st.lihat(utuh()); rakit(); };

  /* ---------- Uji ---------- */
  let ujian = null, terbaik = Number(store.get('nilai', 0)) || 0;
  const mulaiUji = () => {
    const soal = M.soal(D, tanpa3d, tanpa3d ? 0 : jarakPenanda());
    ujian = null; st.warnai(null); st.lihat(utuh()); pasangTanda([], 'huruf');
    panel('hasil', h('article', { class: 'kertas' }, h('h2', { tabindex: '-1' }, 'Uji pemahaman'), h('p', {}, soal.length + ' soal tentang letak, fungsi, dan masalah pada komponen motor. Nilai lulus ' + D.lulus + '.'), terbaik ? h('p', {}, 'Nilai terbaikmu ' + terbaik + '.') : null),
      tombol('Mulai', () => { ujian = { soal, i: 0, benar: 0, ulang: [] }; soalKini(); }, 'tombol utama'));
  };
  const soalKini = () => {
    const q = ujian.soal[ujian.i], title = h('h2', { tabindex: '-1' }, q.tanya), feed = h('div', { class: 'umpan' });
    st.warnai(null); st.lihat(q.jenis === 'letak' ? dariSisi(q.kiri) : utuh(), 0.7);
    const jawab = (i) => {
      if (ujian.dijawab) return;
      ujian.dijawab = true;
      const ok = i === q.benar, last = ujian.i + 1 === ujian.soal.length, t = M.TITIK[q.komponen];
      if (ok) { ujian.benar++; sound.benar(); } else { ujian.ulang.push(q.komponen); sound.salah(); }
      buttons.forEach((b, j) => { b.setAttribute('aria-disabled', 'true'); if (j === q.benar) b.classList.add('benar'); else if (j === i) b.classList.add('salah'); });
      if (q.jenis === 'letak') tanda.forEach((m, j) => m.dot.classList.add(j === q.benar ? 'benar' : j === i ? 'salah' : 'redup'));
      const next = tombol(last ? 'Lihat hasil' : 'Soal berikutnya', () => { ujian.dijawab = false; ujian.i++; if (last) hasilUji(); else soalKini(); }, 'tombol utama'), verdict = ok ? 'Benar.' : 'Belum tepat.';
      feed.classList.add(ok ? 'benar' : 'salah'); feed.append(h('p', {}, h('strong', {}, verdict), ' ' + q.alasan), next);
      kabar(verdict + ' ' + q.alasan);
      st.warnai([q.komponen]); st.kilau((p) => p.id === q.komponen);
      if (q.jenis !== 'letak') { st.lihat({ az: t[3], el: t[4], ids: [q.komponen], longgar: 2, ruang: [0, 0, 6, 54] }); pasangTanda([{ id: q.komponen, teks: nama(q.komponen), titik: t, tetap: true, tekan: () => {} }], 'nama'); }
      next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest' });
    };
    const letters = q.jenis === 'letak', buttons = q.opsi.map((o, i) => h('button', { type: 'button', class: letters ? 'pilih-huruf' : 'opsi', onclick: () => jawab(i) }, letters ? HURUF[i] : o));
    panel('ujian', h('div', { class: 'maju' }, h('progress', { max: ujian.soal.length, value: ujian.i, 'aria-label': 'Soal selesai' }), h('p', {}, 'Soal ' + (ujian.i + 1) + ' dari ' + ujian.soal.length)),
      h('div', { class: 'perintah tanya' }, title), h('div', { class: letters ? 'abjad' : 'pilihan', role: 'group', 'aria-label': letters ? 'Pilih penanda' : 'Pilihan jawaban' }, buttons), feed);
    pasangTanda(letters ? q.opsi.map((o, i) => ({ id: null, teks: HURUF[i], titik: q.kiri ? M.cermin(M.TITIK[o]) : M.TITIK[o], tetap: true, tekan: () => jawab(i) })) : [], 'huruf');
    title.focus({ preventScroll: true });
  };
  const hasilUji = () => {
    const score = M.nilai(ujian.benar, ujian.soal.length), pass = score >= D.lulus, again = ujian.ulang.filter((id, i, all) => all.indexOf(id) === i), title = h('h2', { tabindex: '-1' }, pass ? 'Tuntas' : 'Belum tuntas');
    if (score > terbaik) { terbaik = score; store.set('nilai', score); }
    if (pass) { sound.selesai(); st.nyalakanLampu(true); }
    st.warnai(null); pasangTanda([], 'huruf'); if (pass) st.putar(5); else st.lihat(utuh());
    panel('hasil', h('article', { class: 'kertas' + (pass ? ' tuntas' : '') }, title, h('p', { class: 'angka' }, String(score)), h('p', {}, ujian.benar + ' dari ' + ujian.soal.length + ' jawaban benar. Nilai lulus ' + D.lulus + '.')),
      again.length ? [h('h3', {}, 'Pelajari lagi'), h('div', { class: 'baki' }, again.map((id) => petak(id, () => { buka('kenali', true); baca(id); })))] : null,
      tombol('Ulangi dengan soal lain', mulaiUji, 'tombol utama'));
    title.focus({ preventScroll: true });
  };

  /* ---------- Pindah kegiatan ---------- */
  const buka = (to, diam) => {
    mode = to; tangan = null; laci = null; pilih = null; keliru = 0;
    document.querySelectorAll('#tab button').forEach((b) => { if (b.dataset.mode === to) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('alat-urai').hidden = to !== 'kenali'; $('petunjuk').hidden = to !== 'kenali' || dilihat.length > 0; $('nama-tunjuk').hidden = true;
    $('urai').value = 0; st.setUrai(0); st.nyalakanLampu(false); pasangTanda([], 'huruf');
    if (to !== 'rakit') st.pasang(null);
    st.warnai(null);
    if (diam) return;
    if (to === 'kenali') daftar(); else if (to === 'rakit') mulaiRakit(); else mulaiUji();
  };

  /* ---------- Mulai ---------- */
  const gagal = (judul, lines) => { $('muat-teks').textContent = judul; $('muat').classList.add('galat'); $('muat').append(h('ul', {}, lines.map((l) => h('li', {}, l)))); };
  const mulai = async () => {
    const wrong = M.check(D);
    if (wrong.length) { gagal('data.js perlu diperbaiki', wrong.slice(0, 8)); return; }
    $('judul').textContent = D.judul;
    // Tulisan pada tangki dan speedometer digambar dengan huruf yang sama, jadi tunggu hurufnya dulu.
    try { await Promise.race([Promise.all([document.fonts.load('700 20px "Barlow Condensed"'), document.fonts.load('500 16px "Barlow"')]), new Promise((r) => setTimeout(r, 3000))]); } catch (e) { /* pakai huruf bawaan */ }
    await new Promise((r) => setTimeout(r, 30)); // beri kesempatan tulisan "Menyiapkan motor" tampil
    $('aplikasi').hidden = false;
    try {
      st = M.stage($('kanvas'), {
        still, bisaTunjuk: () => mode === 'kenali', onFrame: ikutiMotor, onUse: () => { if (mode === 'kenali') $('petunjuk').hidden = true; },
        onTap: (id) => { if (mode === 'kenali' && id && id !== pilih) baca(id); },
        onHover: (id, p) => { const tip = $('nama-tunjuk'); $('kanvas').style.cursor = id ? 'pointer' : ''; tip.hidden = !id || id === pilih; if (tip.hidden) return; tip.textContent = nama(id); tip.style.transform = 'translate(' + Math.min(p.x + 14, lebar() - tip.offsetWidth - 6) + 'px,' + Math.max(6, p.y - 34) + 'px)'; },
        onLost: (lost) => { $('muat').hidden = !lost; $('muat-teks').textContent = 'Kartu grafis berhenti sebentar. Menunggu tampilan pulih…'; },
      });
    } catch (e) {
      // Tanpa WebGL: materi dan soal tetap bisa dipakai, komponen ditampilkan sebagai gambar.
      console.warn('3D tidak tersedia:', e.message);
      tanpa3d = true; st = new Proxy({}, { get: (_, k) => (k === 'urai' ? 0 : () => Promise.resolve(true)) });
      document.body.classList.add('tanpa3d'); $('panggung').prepend(h('figure', { class: 'pengganti' }, h('img', { src: 'assets/motor.webp', alt: 'Sepeda motor dengan mesin, roda, tangki, dan jok terpasang', width: 1050, height: 700 }), h('figcaption', {}, 'Perangkat ini tidak dapat menampilkan 3D. Materi dan soal tetap bisa dipakai. Untuk versi 3D, buka di perangkat lain atau aktifkan akselerasi grafis di pengaturan browser.')));
      document.querySelector('[data-mode="rakit"]').hidden = true;
    }
    document.querySelectorAll('#tab button').forEach((b) => b.addEventListener('click', () => { sound.klik(); buka(b.dataset.mode); }));
    const mute = $('suara'); mute.setAttribute('aria-pressed', String(sound.on)); mute.addEventListener('click', () => { sound.toggle(); mute.setAttribute('aria-pressed', String(sound.on)); });
    if (!tanpa3d) {
      new ResizeObserver(() => st.ukuran(lebar(), tinggi())).observe($('panggung')); st.ukuran(lebar(), tinggi());
      const sisi = (az) => () => {
        sound.klik();
        if (pilih) st.lihat({ az, el: 14, ids: [pilih], longgar: 1.55, ruang: [0, 0, 6, 54] }); else if (mode === 'kenali') lihatLaci(az, 14); else st.lihat(utuh(az));
      };
      $('sisi-kanan').addEventListener('click', sisi(35)); $('sisi-kiri').addEventListener('click', sisi(215));
      $('urai').addEventListener('input', (e) => { $('petunjuk').hidden = true; st.setUrai(e.target.value / 100); if (pilih) st.lihat({ az: st.view.az, el: st.view.el, ruang: [8, 8, 6, 54] }, 0); else lihatLaci(st.view.az, st.view.el, 0); });
    }
    await Promise.race([st.siap(), new Promise((r) => setTimeout(r, 8000))]); // bahan siap dulu, supaya gerakan pertama tidak tersendat
    $('muat').hidden = true;
    buka('kenali');
    if (!tanpa3d && !still) { st.setUrai(1); st.lihat(utuh(8, 10), 0); st.setUrai(0, 2.4); st.lihat(utuh(), 2.6); }
  };
  mulai().catch((e) => { console.error(e); $('aplikasi').hidden = true; $('muat').hidden = false; gagal('Media gagal dibuka', [String(e.message || e)]); });
})(window.Motor);
