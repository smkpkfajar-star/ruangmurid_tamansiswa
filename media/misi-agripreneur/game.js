// Mesin game: layar, kontrol, kamera, dialog, panel aktivitas, dan penyimpanan. Isi materi ada di data.js.
(function (M) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { h, art: A, world: W, audio: sound, DATA: D } = M;
  const { E, R, L, INK } = A;
  const VW = 1280, VH = 720;
  const world = $('world'), ctx = world.getContext('2d');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const btn = (text, act, look) => h('button', { type: 'button', class: 'btn ' + (look || ''), onclick: () => { sound.play('klik'); act(); } }, text);

  const G = M.game = {
    mode: 'title', // title | walk | dialog | panel | cut
    scale: 1, k: 0, time: 0, touch: window.matchMedia('(pointer: coarse)').matches,
    save: null, player: { x: W.start[0], y: W.start[1], dir: 'up', step: 0, moving: false },
    cam: { x: 0, y: 0 }, done: {}, sparks: [], cut: null, talk: null,
  };

  /* ---------- Ukuran layar ---------- */
  function fit() {
    const area = $('area'), css = getComputedStyle(area);
    const left = parseFloat(css.paddingLeft), top = parseFloat(css.paddingTop);
    const w = area.clientWidth - left - parseFloat(css.paddingRight), t = area.clientHeight - top - parseFloat(css.paddingBottom);
    const s = G.scale = Math.max(0.1, Math.min(w / VW, t / VH));
    const stage = $('stage');
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = left + (w - VW * s) / 2 + 'px';
    stage.style.top = top + (t - VH * s) / 2 + 'px';
    // Tombol ikon tetap nyaman disentuh walaupun panggung mengecil.
    stage.style.setProperty('--tap', Math.round(Math.max(64, Math.min(92, 44 / s))) + 'px');
    stage.style.setProperty('--grip', Math.round(Math.max(150, 58 / s)) + 'px');
    $('rotate').hidden = !(G.touch && t > w * 1.05 && !G.uprightOk);
    const k = Math.min(2, Math.max(0.5, s * (window.devicePixelRatio || 1)));
    if (Math.abs(k - G.k) > 0.01) {
      G.k = k; world.width = Math.round(VW * k); world.height = Math.round(VH * k);
      if (G.ready) { clearTimeout(fit.timer); fit.timer = setTimeout(() => { if (Math.abs(G.res - wantedRes()) > 0.2) buildCache(); }, 250); }
    }
  }
  const wantedRes = () => Math.min(2, Math.max(1, G.k));

  /* ---------- Data dan simpanan ---------- */
  const store = {
    ok: true,
    get(k) { try { return localStorage.getItem('misi-agripreneur:' + k); } catch (e) { this.ok = false; return null; } },
    set(k, v) { try { localStorage.setItem('misi-agripreneur:' + k, v); } catch (e) { this.ok = false; } },
  };
  let rules, missions, prolog;
  const stageNow = () => (G.save.prolog ? missions[G.save.skor.length] || null : prolog);
  const finished = (id) => (G.save.prolog && prolog.lokasi === id) || missions.slice(0, G.save.skor.length).some((m) => m.lokasi === id);
  const syncDone = () => Object.keys(W.places).forEach((id) => { G.done[id] = finished(id) ? 1 : 0; });
  function persist() {
    store.set('progres', JSON.stringify(G.save));
    store.set('posisi', JSON.stringify([Math.round(G.player.x), Math.round(G.player.y)]));
  }

  /* ---------- Gambar yang disimpan di memori ---------- */
  const SIZE = { balai: [520, 430, 26], produksi: [420, 330, 26], pasar: [560, 290, 26], klinik: [380, 300, 24], koperasi: [500, 270, 30], keuangan: [440, 250, 22], panggung: [440, 320, 18], kandang: [410, 300, 20] };
  const TREE = { mangga: [150, 176, 18], kelapa: [270, 250, 14], pisang: [170, 156, 14], beringin: [340, 310, 34], semak: [90, 72, 14], lampu: [50, 160, 12], jerami: [90, 76, 14], orangan: [96, 134, 12], papan: [330, 90, 10], gapura: [390, 226, 14], saung: [186, 160, 20], kompos: [120, 80, 18], kotoran: [90, 60, 14] };
  const sprites = new Map();
  let ground, field, groundRes = 1;
  function canvas(w, h2, res) { const c = document.createElement('canvas'); c.width = Math.ceil(w * res); c.height = Math.ceil(h2 * res); const x = c.getContext('2d'); x.scale(res, res); x.lineJoin = x.lineCap = 'round'; return [c, x]; }
  function sprite(key, size, draw, dull) {
    let s = sprites.get(key);
    if (s) return s;
    const [c, x] = canvas(size[0], size[1], G.res);
    x.translate(size[0] / 2, size[1] - size[2]);
    draw(x);
    if (dull) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(120,112,96,.32)'; x.fillRect(0, 0, c.width, c.height); }
    sprites.set(key, s = { c, w: size[0], h: size[1], foot: size[2] });
    return s;
  }
  const upper = (id) => D.lokasi[id].nama.toUpperCase();
  const building = (id, done) => sprite(id + done, SIZE[id], (x) => A.building[id](x, done, upper(id)), !done);
  const tree = (p) => sprite(p[0] + (p[3] || ''), TREE[p[0]], (x) => A.tree[p[0]](x, p[0] === 'papan' ? upper(p[3]) : p[0] === 'gapura' ? D.namaDesa.toUpperCase() : p[3]));
  function stamp(c, s, x, y, alpha) {
    if (alpha <= 0) return;
    c.globalAlpha = alpha; c.drawImage(s.c, x - s.w / 2, y - s.h + s.foot, s.w, s.h); c.globalAlpha = 1;
  }
  function buildCache() {
    G.res = wantedRes(); sprites.clear();
    groundRes = G.touch ? 1 : Math.min(1.5, G.res);
    let x; [ground, x] = canvas(W.w, W.h, groundRes); W.paintGround(x);
    field = [false, true].map((done) => { const [c, fx] = canvas(W.w - 1540, 520, groundRes); fx.translate(-1540, 0); W.paintField(fx, done); return c; });
    let t; [G.titleBack, t] = canvas(VW, VH, G.res); A.titleBack(t);
    let l; [G.titleLogo, l] = canvas(700, 330, G.res); A.titleLogo(l, 48, 120, 1);
    // Browser menunda kerja kanvas sampai gambarnya dipakai. Membaca satu piksel menyelesaikannya sekarang, bukan saat pemain mulai berjalan.
    W.props.forEach(tree); Object.keys(SIZE).forEach((id) => building(id, finished(id)));
    const [, probe] = canvas(1, 1, 1);
    [ground, field[0], field[1]].concat(Array.from(sprites.values(), (s) => s.c)).forEach((q) => probe.drawImage(q, 0, 0, 1, 1));
    probe.getImageData(0, 0, 1, 1);
  }

  /* ---------- Benda yang digambar berurutan dari belakang ke depan ---------- */
  const WALKS = [[[130, 1148], [1150, 1148]], [[1250, 1568], [2250, 1568]], [[1200, 690], [1200, 1470]], [[1720, 650], [1720, 1148], [2230, 1148]], [[570, 1480], [570, 628], [1130, 628]]];
  const CROWD = [[700, 1052, 0], [772, 1070, 1], [846, 1056, 3], [918, 1070, 4]];
  const KOMPOS = [352, 1074];
  const walkers = WALKS.map((path, i) => ({ path, i, x: path[0][0], y: path[0][1], at: 1, dir: 'down', step: 0, wait: i }));
  const isDone = (id) => G.done[id] > 0.5;

  function statics() {
    const list = W.props.map((p) => ({ y: p[2], x: p[1], w: TREE[p[0]][0], h: TREE[p[0]][1], tall: !['semak', 'papan', 'jerami', 'orangan'].includes(p[0]), draw: (c, a) => stamp(c, tree(p), p[1], p[2], a) }));
    Object.entries(W.places).forEach(([id, p]) => {
      if (!A.building[id]) return;
      list.push({ y: id === 'kandang' ? 884 : p.y, x: p.x, w: SIZE[id][0], h: SIZE[id][1], tall: true, draw: (c, a) => { const d = G.done[id]; if (d < 1) stamp(c, building(id, false), p.x, p.y, a); stamp(c, building(id, true), p.x, p.y, a * d); } });
    });
    list.push({ y: 1010, x: 300, w: 420, h: 60, draw: (c) => { c.save(); c.translate(300, 1010); W.fence(c); c.restore(); } });
    return list;
  }
  const still = statics();

  // Tokoh disimpan per langkah, jadi tidak digambar ulang sebagai garis pada setiap bingkai.
  const TURN = Math.PI * 2, LOOK = Object.assign({}, A.LOOKS, A.WALKERS);
  function actor(c, look, x, y, o) {
    const left = o.dir === 'left', dir = left ? 'right' : o.dir, seed = o.seed || 0;
    const pose = o.moving ? Math.floor((o.step % TURN) / TURN * 12) : (G.time + seed) % 3.4 < 0.13 ? 'kedip' : 'diam';
    const s = sprite([look, dir, pose].join(), [110, 140, 16], (q) => A.person(q, LOOK[look], { dir, moving: o.moving, step: pose / 12 * TURN, t: pose === 'kedip' ? 0 : 1 }));
    c.save(); c.translate(Math.round(x * G.k) / G.k, Math.round(y * G.k) / G.k);
    c.scale(left ? -1 : 1, o.moving ? 1 : 1 + Math.sin(G.time * 2.2 + seed) * 0.01);
    c.drawImage(s.c, -s.w / 2, s.foot - s.h, s.w, s.h); c.restore();
  }
  function moving() {
    const t = G.time, p = G.player, now = stageNow();
    const list = [{ y: p.y, x: p.x, w: 90, h: 120, draw: (c) => actor(c, 'pemain', p.x, p.y, p) }];
    Object.entries(W.places).forEach(([id, place], i) => {
      const [x, y] = place.npc;
      const dx = p.x - x, dy = p.y - y, close = Math.hypot(dx, dy) < 150;
      const dir = !close ? 'down' : Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down';
      list.push({ y, x, w: 100, h: 190, draw: (c) => { actor(c, id, x, y, { dir, seed: i * 1.3 }); if (now && now.lokasi === id && !(id === G.talk && bubble())) star(c, x, y - 128 + Math.sin(t * 3) * 6, 21); } });
    });
    [[205, 964, false], [392, 952, true]].forEach(([x, y, flip]) => list.push({ y, x, w: 150, h: 100, draw: (c) => A.cow(c, x, y, t, flip) }));
    [[392, 716, false, '#fff'], [446, 732, true, '#d98a3b'], [1896, 1288, false, '#d98a3b'], [1962, 1300, true, '#fff']].forEach(([x, y, flip, col]) => list.push({ y, x, w: 60, h: 60, draw: (c) => A.chicken(c, x, y, t, flip, col) }));
    if (isDone('kandang')) list.push({ y: KOMPOS[1], x: KOMPOS[0], w: 120, h: 80, draw: (c) => stamp(c, tree(['kompos']), KOMPOS[0], KOMPOS[1], 1) });
    else [[150, 992], [292, 1000], [448, 990]].forEach(([x, y]) => list.push({ y, x, w: 90, h: 80, draw: (c) => { stamp(c, tree(['kotoran']), x, y, 1); for (let i = 0; i < 3; i++) E(c, x + Math.sin(t * 5 + i * 2) * 26, y - 48 + Math.cos(t * 7 + i * 3) * 11, 2.4, 2.4, INK); } }));
    if (isDone('panggung')) CROWD.forEach(([x, y, n]) => list.push({ y, x, w: 90, h: 120, draw: (c) => actor(c, n, x, y - Math.abs(Math.sin(t * 5 + n)) * 5, { dir: 'up' }) }));
    walkers.slice(0, Math.ceil(G.save.skor.length / 2)).forEach((w) => list.push({ y: w.y, x: w.x, w: 90, h: 120, draw: (c) => actor(c, w.i, w.x, w.y, { dir: w.dir, moving: w.wait <= 0, step: w.step }) }));
    return list;
  }

  const bubble = () => G.talk && G.mode === 'walk' && !G.touch;
  function star(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); A.paint(c, '#ffc83d', 4);
  }

  function drawScene(c, box, marks) {
    const t = G.time;
    c.drawImage(ground, box.x * groundRes, box.y * groundRes, box.w * groundRes, box.h * groundRes, box.x, box.y, box.w, box.h);
    W.paintPond(c, t, G.done.kolam);
    if (G.done.sawah < 1) c.drawImage(field[0], 1540, 0, W.w - 1540, 520);
    if (G.done.sawah > 0) { c.globalAlpha = G.done.sawah; c.drawImage(field[1], 1540, 0, W.w - 1540, 520); c.globalAlpha = 1; }
    const p = G.player;
    still.concat(marks ? moving() : [])
      .filter((o) => o.x + o.w / 2 > box.x && o.x - o.w / 2 < box.x + box.w && o.y + 40 > box.y && o.y - o.h < box.y + box.h)
      .sort((a, b) => a.y - b.y)
      // Bangunan dan pohon menjadi tembus pandang ketika pemain berdiri di belakangnya.
      .forEach((o) => o.draw(c, marks && o.tall && o.y > p.y + 4 && Math.abs(o.x - p.x) < o.w * 0.42 && p.y > o.y - o.h * 0.95 ? 0.5 : 1));
    if (isDone('produksi')) for (let i = 0; i < 5; i++) { const q = (t * 0.22 + i / 5) % 1; E(c, 408 + Math.sin(q * 5 + i) * 10, 1138 - q * 96, 9 + q * 17, 8 + q * 15, 'rgba(255,255,255,' + (0.75 - q * 0.7) + ')'); }
    if (marks) [[760, 640, '#ff9ab5'], [1500, 1010, '#ffd152'], [980, 1262, '#8fd0ff']].forEach(([x, y, col], i) => {
      const bx = x + Math.sin(t * 0.6 + i * 2) * 90, by = y + Math.sin(t * 1.1 + i) * 34, f = 4 + Math.abs(Math.sin(t * 9 + i)) * 8;
      [-1, 1].forEach((q) => { E(c, bx + q * f * 0.8, by + 6, f * 0.7, 6, col, 2.6, INK, q * -0.5); E(c, bx + q * f, by - 5, f, 8.5, col, 2.6, INK, q * 0.5); });
      L(c, [[bx, by - 8], [bx, by + 9]], 4);
    });
  }

  function drawWorld(c) {
    const x = Math.round(G.cam.x * G.k) / G.k, y = Math.round(G.cam.y * G.k) / G.k;
    c.save(); c.translate(-x, -y); c.lineJoin = c.lineCap = 'round';
    drawScene(c, { x, y, w: Math.min(VW, W.w - x), h: Math.min(VH, W.h - y) }, true);
    G.sparks.forEach((s) => { c.globalAlpha = Math.min(1, s.life * 2); star(c, s.x, s.y, s.r); c.globalAlpha = 1; });
    if (bubble()) {
      const [nx, ny] = W.places[G.talk].npc, by = ny - 140, fill = stageNow() && stageNow().lokasi === G.talk ? '#ffc83d' : '#fffaf0';
      R(c, nx - 62, by - 24, 124, 44, 14, fill, 4);
      c.beginPath(); c.moveTo(nx - 9, by + 18); c.lineTo(nx, by + 31); c.lineTo(nx + 9, by + 18); A.paint(c, fill); L(c, [[nx - 10, by + 20], [nx, by + 32], [nx + 10, by + 20]], 4);
      A.label(c, 'Tekan E', nx, by, 24);
    }
    c.restore();
  }

  function drawTitle(c) {
    const t = calm.matches ? 1 : G.time;
    c.drawImage(G.titleBack, 0, 0, VW, VH);
    [[180, 84, 1.3, 9], [760, 66, 1, 6], [1180, 60, 0.8, 7]].forEach((q) => A.cloud(c, ((q[0] + t * q[3] + 120) % 1520) - 120, q[1], q[2]));
    A.titleCast(c, t);
    c.drawImage(G.titleLogo, 0, 0, 700, 330);
  }

  /* ---------- Gerak ---------- */
  const keys = new Set(), stick = { id: null, x: 0, y: 0 };
  const DIRS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const people = () => Object.values(W.places).map((p) => [p.npc[0], p.npc[1], 20])
    .concat(isDone('kandang') ? [[KOMPOS[0], KOMPOS[1] - 14, 40]] : [], isDone('panggung') ? CROWD.map((q) => [q[0], q[1], 18]) : []);

  function step(dt) {
    const p = G.player;
    let x = stick.x, y = stick.y;
    keys.forEach((k) => { x += DIRS[k][0]; y += DIRS[k][1]; });
    const len = Math.hypot(x, y);
    p.moving = len > 0.15;
    if (p.moving) {
      const v = Math.min(1, len) * 285 * dt / len, before = p.step;
      const [nx, ny] = W.push(p.x + x * v, p.y + y * v, 17, people());
      p.step += Math.max(Math.hypot(nx - p.x, ny - p.y), 1) * 0.052;
      if (Math.floor(p.step / Math.PI) !== Math.floor(before / Math.PI)) sound.play('langkah');
      p.x = nx; p.y = ny;
      p.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
    }
    let best = 104, near = null;
    Object.entries(W.places).forEach(([id, q]) => { const d = Math.hypot(q.npc[0] - p.x, q.npc[1] - p.y); if (d < best) { best = d; near = id; } });
    if (near !== G.talk) { G.talk = near; $('talk').hidden = !(near && G.touch); }
  }

  function stroll(dt) {
    walkers.forEach((w) => {
      if (w.wait > 0) { w.wait -= dt; return; }
      const [tx, ty] = w.path[w.at], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy);
      if (d < 3) { w.at++; if (w.at === w.path.length) { w.path.reverse(); w.at = 1; w.wait = 2.5; } return; }
      const v = Math.min(d, 62 * dt); w.x += dx / d * v; w.y += dy / d * v; w.step += v * 0.075;
      w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    });
  }

  function follow(dt) {
    const at = G.cut ? G.cut.at : [G.player.x, G.player.y + (G.mode === 'dialog' ? 46 : -62)];
    const x = Math.max(0, Math.min(W.w - VW, at[0] - VW / 2)), y = Math.max(0, Math.min(W.h - VH, at[1] - VH / 2));
    const q = dt === null || (calm.matches && G.cut) ? 1 : 1 - Math.exp(-6 * dt);
    G.cam.x += (x - G.cam.x) * q; G.cam.y += (y - G.cam.y) * q;
  }

  function guide() {
    const s = stageNow();
    if (!s) return;
    const [x, y] = W.places[s.lokasi].npc;
    $('needle').setAttribute('transform', 'rotate(' + Math.round(Math.atan2(x - G.player.x, G.player.y - y) * 180 / Math.PI) + ' 36 36)');
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    G.time += dt;
    if (G.mode === 'panel') return;
    ctx.setTransform(G.k, 0, 0, G.k, 0, 0);
    if (G.mode === 'title') { drawTitle(ctx); return; }
    if (G.mode === 'walk' && $('modal').hidden) step(dt); else G.player.moving = false;
    if (G.cut) cutscene(dt);
    if (G.mode === 'dialog') typing(dt);
    G.sparks = G.sparks.filter((s) => { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 190 * dt; return s.life > 0; });
    stroll(dt); follow(dt); guide();
    drawWorld(ctx);
  }

  /* ---------- Lapisan layar ---------- */
  function layers() {
    const m = G.mode, modal = !$('modal').hidden;
    $('title').hidden = m !== 'title';
    $('hud').hidden = m === 'title' || m === 'cut';
    $('dialog').hidden = m !== 'dialog';
    $('panel').hidden = m !== 'panel';
    $('stick').hidden = !(G.touch && m === 'walk');
    if (m !== 'walk') { $('talk').hidden = true; G.talk = null; keys.clear(); stick.id = null; stick.x = stick.y = 0; $('stick-knob').style.transform = ''; }
    $('title').inert = $('dialog').inert = $('panel').inert = modal;
    $('hud').inert = $('stick').inert = $('talk').inert = modal || m !== 'walk';
  }
  function setMode(m) { G.mode = m; layers(); }

  function hud() {
    const s = G.save, now = stageNow();
    $('lives').replaceChildren(...Array.from({ length: rules.nyawa }, (_, i) => h('span', { class: 'heart' + (i < s.nyawa ? '' : ' empty'), 'aria-hidden': 'true' }, '♥')), h('span', { class: 'sr' }, 'Nyawa '), h('b', {}, s.nyawa + '/' + rules.nyawa));
    $('score').replaceChildren(h('span', { class: 'medal', 'aria-hidden': 'true' }, '★'), h('span', { class: 'sr' }, 'Skor '), h('b', {}, String(M.total(s))));
    $('banner-chip').textContent = !now ? 'Selesai' : now.prolog ? 'Prolog' : 'Level ' + now.level + ' · Misi ' + (s.skor.length + 1);
    $('banner-title').textContent = now ? now.judul : D.namaDesa + ' maju dan mandiri';
    if (now) $('banner-info').textContent = now.instruksi; else $('banner-info').replaceChildren(btn('Buka Laporan Akhir', report, 'small'));
    $('compass').toggleAttribute('hidden', !now);
    $('banner').classList.remove('pop'); void $('banner').offsetWidth; $('banner').classList.add('pop');
  }

  let noticeTimer; const notices = [];
  function notify(text) { notices.push(text); if (!noticeTimer) nextNotice(); }
  function nextNotice() {
    const text = notices.shift();
    $('notice').replaceChildren(...(text ? [h('div', {}, h('strong', {}, 'Pemberitahuan'), h('p', {}, text))] : []));
    if (text) sound.play('notifikasi');
    noticeTimer = text ? setTimeout(nextNotice, 3200 + text.length * 38) : null;
  }
  function clearNotices() { notices.length = 0; clearTimeout(noticeTimer); noticeTimer = null; $('notice').replaceChildren(); }

  /* ---------- Modal ---------- */
  let opener = null, byKey = false;
  function openModal(name, title, nodes, wide) {
    if ($('modal').hidden) opener = document.activeElement;
    sound.play('klik');
    $('modal-title').textContent = title;
    $('modal-card').className = (wide ? 'wide ' : '') + name;
    $('modal-body').replaceChildren(...[].concat(nodes));
    $('modal').hidden = false; $('modal').dataset.name = name; keys.clear(); layers();
    $('modal-close').focus();
  }
  function closeModal() {
    if ($('modal').hidden) return;
    $('modal').hidden = true; sound.play('klik'); layers();
    if (byKey && opener && opener.isConnected && opener !== document.body) opener.focus(); else if (document.activeElement) document.activeElement.blur();
  }
  function confirm(title, text, yes, act) {
    openModal('confirm', title, [h('p', {}, text), h('div', { class: 'row' }, btn('Batal', closeModal, 'cream'), btn(yes, () => { closeModal(); act(); }, 'red'))]);
  }

  const starRow = (n) => h('span', { class: 'stars', role: 'img', 'aria-label': n + ' dari 3 bintang' }, [1, 2, 3].map((i) => h('i', { class: i <= n ? 'on' : '' }, '★')));

  function openMap() {
    const w = 760, scale = w / W.w, [c, x] = canvas(w, W.h * scale, Math.max(1, G.k));
    x.scale(scale, scale); drawScene(x, { x: 0, y: 0, w: W.w, h: W.h }, false);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Peta ' + D.namaDesa);
    const at = (px, py) => 'left:' + px / W.w * 100 + '%;top:' + py / W.h * 100 + '%';
    const now = stageNow();
    const pins = Object.entries(W.places).map(([id, p]) => h('span', { class: 'pin' + (now && now.lokasi === id ? ' target' : ''), style: at(p.x, id === 'kolam' || id === 'sawah' ? p.y + 20 : p.y - 60) }, now && now.lokasi === id ? '★ ' : '', D.lokasi[id].nama));
    const rows = missions.map((m, i) => h('li', { class: i === G.save.skor.length && G.save.prolog ? 'now' : '' }, h('span', {}, 'Misi ' + (i + 1)), i < G.save.skor.length ? starRow(M.stars(G.save.skor[i], rules)) : h('small', {}, i === G.save.skor.length && G.save.prolog ? 'sekarang' : 'terkunci')));
    openModal('map', D.namaDesa, h('div', { class: 'map-grid' }, h('div', { class: 'map-box' }, c, pins, h('span', { class: 'you', style: at(G.player.x, G.player.y - 30) }, '●')),
      h('div', {}, h('p', { class: 'legend' }, h('b', { class: 'gold' }, '★'), ' Tujuan misi', h('br'), h('b', { class: 'red' }, '●'), ' Posisimu'), h('ol', { class: 'progress' }, rows))), true);
  }

  function openGuide() {
    const key = (...k) => k.map((x) => h('kbd', {}, x));
    openModal('guide', 'Cara Bermain', [
      h('table', { class: 'controls' }, h('tbody', {}, [
        [key('W', 'A', 'S', 'D'), 'atau panah', 'Berjalan'], [key('E'), '', 'Bicara dengan warga terdekat'], [key('M'), '', 'Membuka peta desa'], [key('Spasi'), 'atau klik', 'Mempercepat dan melanjutkan dialog'],
        ['Layar sentuh', '', 'Joystick di kiri, tombol Bicara di kanan'],
      ].map((r) => h('tr', {}, h('th', { scope: 'row' }, r[0], ' ', r[1]), h('td', {}, r[2]))))),
      h('ul', { class: 'rules' },
        h('li', {}, 'Temui warga bertanda ', h('b', { class: 'gold' }, '★'), ', baca materinya, lalu kerjakan aktivitasnya.'),
        h('li', {}, 'Skor misi di bawah ' + rules.lulus + ' mengurangi 1 dari ' + rules.nyawa + ' nyawamu, lalu misi diulang.'),
        h('li', {}, 'Gagal di misi terakhir sebuah level juga mengurangi total skor ' + rules.penalti + '.'),
        h('li', {}, 'Jika nyawa habis, kamu kembali ke misi sebelumnya dengan nyawa penuh.'),
        h('li', {}, 'Bintang: ' + rules.bintang.map((b, i) => (i + 1) + ' untuk skor ' + b).join(', ') + ' ke atas.')),
    ], true);
  }

  function openSettings() {
    const toggle = (label, value, act) => {
      const b = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(value), onclick: () => { value = !value; b.setAttribute('aria-checked', String(value)); state.textContent = value ? 'Nyala' : 'Mati'; act(value); sound.play('klik'); } });
      const state = h('span', { class: 'switch-state' }, value ? 'Nyala' : 'Mati');
      b.append(h('span', {}, label), state, h('i', { 'aria-hidden': 'true' }));
      return b;
    };
    const setSound = (kind) => (v) => { sound.set(kind, v); store.set('suara', JSON.stringify(sound.on)); };
    const more = [];
    if (document.fullscreenEnabled) more.push(btn('Layar Penuh', () => { closeModal(); fullscreen(); }, 'cream'));
    more.push(btn('Info Materi dan Kredit', openCredits, 'cream'));
    if (G.mode === 'walk') more.push(btn('Kembali ke Layar Judul', () => { closeModal(); persist(); clearNotices(); showTitle(); }, 'cream'));
    openModal('settings', 'Pengaturan', [
      toggle('Musik Latar', sound.on.musik, setSound('musik')), toggle('Efek Suara', sound.on.efek, setSound('efek')),
      toggle('Joystick di Layar', G.touch, (v) => { G.touch = v; store.set('joystick', String(v)); layers(); }), h('div', { class: 'stack' }, more)]);
  }

  function openCredits() {
    openModal('credits', 'Info Materi dan Kredit', [
      h('dl', {}, [['Mata pelajaran', D.mapel]].concat(D.kredit).map((r) => [h('dt', {}, r[0]), h('dd', {}, r[1])])), h('p', { class: 'note' }, D.catatan),
      h('div', { class: 'row' }, btn('Mulai Ulang Game', askReset, 'red'))], true);
  }
  const askReset = () => confirm('Mulai dari awal?', 'Semua skor, bintang, dan progres akan dihapus dari perangkat ini.', 'Hapus dan Mulai Ulang', begin);

  function fullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    document.documentElement.requestFullscreen().then(() => { if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => {});
  }

  /* ---------- Layar judul ---------- */
  function showTitle() {
    setMode('title');
    const played = G.save.prolog;
    $('title-menu').replaceChildren(...[
      played && btn('Lanjutkan', resume, 'green'),
      btn('Mulai', () => (played ? askReset() : begin()), played ? 'cream' : 'green'),
      btn('Panduan', openGuide, 'cream'), btn('Pengaturan', openSettings, 'cream')].filter(Boolean));
    if (byKey) $('title-menu').firstChild.focus();
  }
  function enter(x, y, dir) {
    [G.player.x, G.player.y] = W.push(x, y, 17, people()); G.player.dir = dir;
    clearNotices(); setMode('walk'); follow(null); hud();
  }
  function begin() {
    G.save = M.newSave(rules); syncDone(); enter(W.start[0], W.start[1], 'up'); persist();
    notify((G.touch ? 'Geser joystick di kiri bawah untuk berjalan.' : 'Berjalanlah dengan tombol WASD atau panah.') + ' Ikuti Panduan Arah ke ' + D.lokasi[prolog.lokasi].nama + '.');
    if (!store.ok) notify('Browser ini tidak mengizinkan penyimpanan, jadi progres hilang saat halaman ditutup.');
  }
  function resume() {
    let at = null; try { at = JSON.parse(store.get('posisi')); } catch (e) { /* posisi rusak: mulai dari gerbang */ }
    if (!Array.isArray(at) || !at.every(Number.isFinite) || at.length !== 2) at = W.start;
    enter(at[0], at[1], 'down');
  }

  /* ---------- Dialog ---------- */
  const talk = { id: null, pages: [], i: 0, shown: 0, choices: [] };
  function openDialog(id, pages, choices) {
    Object.assign(talk, { id, pages, i: 0, choices });
    const p = D.lokasi[id];
    $('dialog-name').textContent = p.tokoh; $('dialog-role').textContent = p.peran;
    clearNotices(); setMode('dialog'); page(); if (document.activeElement) document.activeElement.blur();
  }
  function page() {
    talk.shown = calm.matches ? Infinity : 0;
    $('dialog-text').textContent = ''; $('dialog-read').textContent = talk.pages[talk.i];
    $('dialog-page').textContent = talk.i + 1 + ' / ' + talk.pages.length;
    $('dialog-choices').replaceChildren();
  }
  function typing(dt) {
    const text = talk.pages[talk.i], done = talk.shown >= text.length;
    if (!done) talk.shown += dt * 46;
    if (!done || $('dialog-text').textContent.length < text.length) $('dialog-text').textContent = text.slice(0, Math.floor(talk.shown));
    if (talk.shown >= text.length && !$('dialog-choices').childNodes.length) {
      const final = talk.i === talk.pages.length - 1;
      $('dialog-choices').replaceChildren(...(final ? talk.choices.map((q) => btn(q[0], q[1], q[2])) : [h('button', { type: 'button', class: 'btn small', onclick: (e) => { e.stopPropagation(); advance(); } }, 'Lanjut')]));
      if (byKey) $('dialog-choices').lastChild.focus();
    }
    const c = $('portrait'), k = Math.max(1, G.k), pw = 250, ph = 290;
    if (c.width !== Math.round(pw * k)) { c.width = Math.round(pw * k); c.height = Math.round(ph * k); }
    const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, pw, ph); x.translate(pw / 2, 372); x.scale(2.95, 2.95);
    A.person(x, A.LOOKS[talk.id], { t: G.time, lw: 2, noShadow: true, talk: talk.shown < text.length ? Math.abs(Math.sin(G.time * 13)) : 0 });
  }
  function advance() {
    if (talk.shown < talk.pages[talk.i].length) { talk.shown = Infinity; return; }
    if (talk.i < talk.pages.length - 1) { talk.i++; sound.play('klik'); page(); }
  }
  function speak(id) {
    const now = stageNow();
    if (!now || now.lokasi !== id) { openDialog(id, [finished(id) ? D.lokasi[id].sudah : D.lokasi[id].belum], [['Baik', () => setMode('walk'), 'green']]); return; }
    openDialog(id, now.dialog, [['Nanti', () => setMode('walk'), 'cream'], ['Mulai Aktivitas', () => openPanel(now), 'green']]);
  }

  /* ---------- Panel aktivitas ---------- */
  let ui = {};
  const foot = (...nodes) => $('panel-foot').replaceChildren(...nodes);
  const body = (node) => { $('panel-body').replaceChildren(node); $('panel-body').scrollTop = 0; const f = node.querySelector('[tabindex="-1"]'); if (f) f.focus({ preventScroll: true }); };
  function openPanel(stage) {
    setMode('panel');
    $('panel-title').replaceChildren(D.panelAktivitas, h('small', {}, stage.judul));
    if ((stage.materi || []).length) lesson(stage, 0); else activity(stage);
  }
  function closePanel() { ui = {}; $('panel-body').replaceChildren(); foot(); setMode('walk'); hud(); }

  // "gambar" boleh nama ilustrasi bawaan atau path berkas, misalnya "assets/foto-kolam.jpg".
  function picture(name) {
    if (A.scene[name]) { const [c, x] = canvas(520, 440, Math.max(1, G.k)); A.scene[name](x); c.className = 'figure'; c.setAttribute('aria-hidden', 'true'); return c; }
    return name ? h('img', { class: 'figure', src: name, alt: '' }) : null;
  }
  function lesson(stage, i) {
    const p = stage.materi[i], n = stage.materi.length;
    $('panel-back').hidden = false; ui = {};
    $('panel-step').textContent = 'Materi ' + (i + 1) + ' dari ' + n;
    body(h('div', { class: 'lesson' }, picture(p.gambar), h('div', { class: 'lesson-text' }, h('h3', { tabindex: '-1' }, p.judul), h('p', {}, p.teks))));
    foot(i ? btn('Sebelumnya', () => lesson(stage, i - 1), 'cream') : h('span'), i < n - 1 ? btn('Lanjut', () => lesson(stage, i + 1)) : btn('Mulai Aktivitas', () => activity(stage), 'green'));
  }
  function activity(stage) {
    const say = h('p', { class: 'say', role: 'status' }), next = h('span', { class: 'next' });
    const clear = () => { say.className = 'say'; say.textContent = stage.aktivitas.petunjuk || ''; next.replaceChildren(); };
    $('panel-back').hidden = false;
    foot(say, next); clear();
    ui = {
      busy: true, body, clear, play: sound.play,
      step: (t) => { $('panel-step').textContent = t; },
      say: (good, text) => { say.className = 'say ' + (good ? 'ok' : 'no'); say.replaceChildren(h('b', { 'aria-hidden': 'true' }, good ? '✓' : '✗'), text); sound.play(good ? 'benar' : 'salah'); },
      next: (label, act) => { const b = btn(label, act, 'green'); next.replaceChildren(b); b.focus({ preventScroll: true }); },
      finish: (right, total) => conclude(stage, right, total),
    };
    M.activities[stage.aktivitas.jenis](stage.aktivitas, ui);
  }
  function leave() {
    if (ui.busy) confirm('Kembali ke desa?', 'Jawaban pada aktivitas ini belum selesai dan tidak disimpan.', 'Kembali ke Desa', closePanel);
    else closePanel();
  }

  function outcome(look, title, nodes, buttons) {
    ui = {}; $('panel-back').hidden = true; $('panel-step').textContent = '';
    body(h('div', { class: 'outcome ' + look }, h('h3', { tabindex: '-1' }, title), nodes));
    foot(...(buttons.length > 1 ? buttons : [h('span'), buttons[0]]));
    if (byKey) buttons[buttons.length - 1].focus();
  }
  function conclude(stage, right, total) {
    const got = right + ' dari ' + total + ' tepat pada percobaan pertama.';
    if (stage.prolog) {
      G.save = Object.assign({}, G.save, { prolog: true }); persist(); sound.play('bintang');
      outcome('good', 'Prolog selesai!', [h('p', { class: 'big' }, stage.hasil), h('p', {}, got)], [btn('Kembali ke Desa', () => celebrate(stage), 'green')]);
      return;
    }
    const score = M.percent(right, total), r = M.finish(G.save, missions, score, rules), stars = M.stars(score, rules);
    const lives = r.lives + 1 + '/' + rules.nyawa + ' → ' + r.lives + '/' + rules.nyawa;
    G.save = r.save; persist();
    if (r.passed) {
      for (let i = 0; i < stars; i++) setTimeout(() => sound.play('bintang'), 250 + i * 320);
      outcome('good', ['', 'Cukup baik!', 'Bagus!', 'Luar biasa!'][stars] || 'Lulus!', [
        starRow(stars), h('p', { class: 'points' }, 'Skor ', h('b', {}, String(score))), h('p', {}, got),
        r.last && h('p', { class: 'level-done' }, 'Level ' + stage.level + ' selesai: ' + stage.levelTitle)], [btn('Lihat Perubahan Desa', () => celebrate(stage), 'green')]);
      return;
    }
    sound.play('salah');
    const facts = (rows) => h('table', { class: 'facts' }, h('tbody', {}, rows.map((q) => h('tr', {}, h('th', { scope: 'row' }, q[0]), h('td', {}, q[1])))));
    const again = btn('Pelajari Lagi dan Ulangi', () => openPanel(stage), 'green'), home = btn('Kembali ke Desa', closePanel, 'cream');
    const list = [['Skor misi ini', score + ' (minimal ' + rules.lulus + ')']];
    if (r.last) list.push(['Skor saat ini', String(r.before)], ['Penalti', '−' + r.penalty], ['Sisa skor', String(r.after)]);
    list.push(['Nyawa', lives]);
    if (r.back) {
      syncDone();
      const to = stageNow();
      outcome('bad', 'Nyawa habis', [h('p', { class: 'big' }, 'Kamu kembali ke misi “' + to.judul + '”. Nyawamu diisi penuh lagi.'), facts(list)], [btn('Kembali ke Desa', closePanel, 'green')]);
    } else if (r.last) {
      outcome('bad', 'Gagal di Misi Terakhir', [h('p', { class: 'big' }, 'Misi penutup level belum lulus. Terima penalti, lalu coba sekali lagi.'), facts(list)], [home, btn('Terima Penalti dan Ulangi', () => openPanel(stage), 'green')]);
    } else {
      outcome('bad', 'Belum berhasil', [h('p', { class: 'big' }, 'Tidak apa-apa. Baca lagi materinya, lalu coba sekali lagi.'), facts(list)], [home, again]);
    }
  }

  /* ---------- Perubahan desa setelah misi selesai ---------- */
  function celebrate(stage) {
    const p = W.places[stage.lokasi];
    ui = {}; $('panel-body').replaceChildren(); foot();
    G.cut = { t: 0, id: stage.lokasi, at: [p.x, p.y - 60], stage };
    setMode('cut'); clearNotices();
  }
  function cutscene(dt) {
    const q = G.cut; q.t += dt;
    if (q.t > 0.75 && !q.burst) {
      q.burst = true; sound.play(q.id === 'panggung' ? 'tepuk' : 'bintang'); notify(q.stage.hasil);
      const p = W.places[q.id];
      if (!calm.matches) for (let i = 0; i < 34; i++) G.sparks.push({ x: p.x + (Math.random() - 0.5) * 380, y: p.y - 40 - Math.random() * 150, vx: (Math.random() - 0.5) * 170, vy: -90 - Math.random() * 170, r: 7 + Math.random() * 9, life: 0.8 + Math.random() * 1.1 });
    }
    if (q.burst) G.done[q.id] = Math.min(1, G.done[q.id] + dt * (calm.matches ? 99 : 1.5));
    if (q.t > (stageNow() ? 3.1 : 5.6)) endCut();
  }
  function endCut() {
    if (!G.cut) return;
    if (!G.cut.burst) notify(G.cut.stage.hasil);
    G.cut = null; syncDone(); setMode('walk'); hud(); persist();
    const next = stageNow();
    if (next) notify('Misi baru: ' + next.judul + '. ' + next.instruksi); else report();
  }

  function report() {
    const s = G.save;
    clearNotices(); setMode('panel');
    $('panel-title').replaceChildren(D.laporan.judul);
    const face = canvas(210, 250, Math.max(1, G.k)); face[1].translate(105, 240); face[1].scale(2.2, 2.2); A.person(face[1], A.LOOKS.pemain, { t: 1, lw: 2, wave: true }); face[0].className = 'hero'; face[0].setAttribute('aria-hidden', 'true');
    ui = {}; $('panel-back').hidden = true; $('panel-step').textContent = '';
    body(h('div', { class: 'report' },
      h('table', {}, h('thead', {}, h('tr', {}, ['No', 'Misi', 'Bintang', 'Skor'].map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, missions.map((m, i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, m.judul), h('td', {}, starRow(M.stars(s.skor[i], rules))), h('td', {}, String(s.skor[i]))))),
        h('tfoot', {}, s.penalti > 0 && h('tr', {}, h('th', { colspan: 3, scope: 'row' }, 'Penalti'), h('td', {}, '−' + s.penalti)), h('tr', { class: 'total' }, h('th', { colspan: 3, scope: 'row' }, 'Total Skor'), h('td', {}, String(M.total(s)))))),
      h('div', { class: 'report-side' }, face[0], h('h3', { tabindex: '-1' }, D.laporan.kalimat), h('p', {}, D.laporan.ajakan))));
    foot(btn('Reset dan Mulai Ulang', askReset, 'cream'), btn('Jelajahi Desa', closePanel, 'green'));
    sound.play('bintang');
  }

  /* ---------- Tombol, sentuhan, dan papan ketik ---------- */
  function controls() {
    $('open-map').onclick = openMap; $('open-guide').onclick = openGuide; $('open-settings').onclick = openSettings;
    $('modal-close').onclick = closeModal; $('panel-back').onclick = () => { sound.play('klik'); leave(); };
    $('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
    $('dialog').addEventListener('click', (e) => { if (!e.target.closest('button')) advance(); });
    $('talk').onclick = () => { if (G.talk && G.mode === 'walk') speak(G.talk); };
    $('rotate-ok').onclick = () => { G.uprightOk = true; fit(); };
    world.addEventListener('click', (e) => {
      if (G.cut) { endCut(); return; }
      if (G.mode !== 'walk' || !G.talk) return;
      const box = world.getBoundingClientRect(), x = (e.clientX - box.left) / G.scale + G.cam.x, y = (e.clientY - box.top) / G.scale + G.cam.y, n = W.places[G.talk].npc;
      if (Math.hypot(x - n[0], y - (n[1] - 50)) < 90) speak(G.talk);
    });

    const zone = $('stick'), base = $('stick-base'), knob = $('stick-knob');
    const drag = (e) => {
      if (e.pointerId !== stick.id) return;
      let x = (e.clientX - stick.ox) / G.scale, y = (e.clientY - stick.oy) / G.scale;
      const max = base.offsetWidth * 0.36, len = Math.hypot(x, y);
      if (len > max) { x *= max / len; y *= max / len; }
      knob.style.transform = 'translate(' + x + 'px,' + y + 'px)'; stick.x = x / max; stick.y = y / max;
    };
    zone.addEventListener('pointerdown', (e) => {
      const box = base.getBoundingClientRect();
      stick.id = e.pointerId; stick.ox = box.left + box.width / 2; stick.oy = box.top + box.height / 2;
      try { zone.setPointerCapture(e.pointerId); } catch (err) { /* pointer sudah lepas */ }
      drag(e);
    });
    zone.addEventListener('pointermove', drag);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => zone.addEventListener(t, (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; } }));

    window.addEventListener('pointerdown', (e) => {
      byKey = false; sound.unlock();
      if (e.pointerType === 'touch' && !G.touch && store.get('joystick') !== 'false') { G.touch = true; layers(); }
    }, true);
    window.addEventListener('click', () => sound.unlock(), true);
    window.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keyup', (e) => keys.delete(e.code));
    window.addEventListener('blur', () => keys.clear());
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', () => { sound.pause(document.hidden); if (document.hidden && G.mode !== 'title') persist(); });
    window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    byKey = true; sound.unlock();
    const go = ['Space', 'Enter', 'KeyE'].includes(e.code), onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if (!$('modal').hidden) {
      if (e.code === 'Escape' || (e.code === 'KeyM' && $('modal').dataset.name === 'map')) { e.preventDefault(); closeModal(); }
      return;
    }
    if (G.mode === 'panel') {
      if (ui.key && ui.key(e)) { e.preventDefault(); return; }
      if (e.code === 'Escape' && !$('panel-back').hidden) { e.preventDefault(); leave(); return; }
      const pick = /^[1-9]$/.test(e.key) && $('panel-body').querySelector('[data-key="' + e.key + '"]:not(:disabled)');
      if (pick) { e.preventDefault(); pick.click(); }
    } else if (G.mode === 'dialog') {
      if (go && !(onButton && e.code !== 'KeyE')) { e.preventDefault(); if (!e.repeat) { const b = $('dialog-choices').lastChild; if (b && e.code === 'KeyE') b.click(); else advance(); } }
    } else if (G.mode === 'cut') {
      if (go && !e.repeat) { e.preventDefault(); endCut(); }
    } else if (G.mode === 'walk') {
      if (DIRS[e.code]) { e.preventDefault(); keys.add(e.code); if (onButton) document.activeElement.blur(); }
      else if (e.code === 'KeyE' && G.talk && !e.repeat) speak(G.talk);
      else if (e.code === 'KeyM' && !e.repeat) openMap();
      else if (e.code === 'Escape') openSettings();
    }
  }

  /* ---------- Mulai ---------- */
  async function start() {
    fit();
    const bad = M.check(D);
    if (bad.length) {
      $('loading').replaceChildren(h('strong', {}, 'data.js perlu diperbaiki'), h('ul', {}, bad.slice(0, 6).map((t) => h('li', {}, t))));
      return;
    }
    rules = D.aturan; missions = M.missions(D); prolog = Object.assign({ prolog: true }, D.prolog);
    document.title = D.judul + ' — ' + D.subjudul; $('title-name').textContent = document.title;
    world.setAttribute('aria-label', D.namaDesa + ' dilihat dari atas');
    G.save = M.readSave(store.get('progres'), missions, rules) || M.newSave(rules);
    try { Object.assign(sound.on, ...[JSON.parse(store.get('suara'))].filter((v) => v && typeof v === 'object').map((v) => ({ musik: v.musik !== false, efek: v.efek !== false }))); } catch (e) { /* pengaturan rusak: pakai bawaan */ }
    if (store.get('joystick')) G.touch = store.get('joystick') === 'true';
    if (document.fonts) await Promise.race([Promise.all(['800 20px "Baloo 2"', '600 20px Nunito', '800 20px Nunito'].map((f) => document.fonts.load(f))), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
    buildCache(); syncDone(); G.ready = true;
    $('loading').remove(); controls(); fit(); showTitle(); requestAnimationFrame(frame);
  }
  start();
})(window.Misi);
