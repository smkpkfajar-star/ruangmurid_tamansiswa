// Peta desa: letak bangunan, jalan, pohon, dan penghalang. Titik (0,0) di kiri atas.
window.Misi = window.Misi || {};
(function (M) {
  'use strict';
  const A = M.art;
  const { S, E, R, L, INK } = A;
  const W = M.world = { w: 2400, h: 1800, start: [1200, 1530] };

  // x, y: titik depan bangunan. npc: tempat tokoh berdiri. block: kotak yang tidak bisa dilewati [x, y, lebar, tinggi].
  W.places = {
    balai: { x: 1200, y: 500, npc: [1310, 572], block: [980, 362, 440, 148] },
    kolam: { x: 345, y: 320, npc: [505, 552], block: [128, 178, 436, 300] },
    sawah: { x: 1915, y: 335, npc: [1800, 556], block: [1566, 184, 698, 306] },
    kandang: { x: 300, y: 1006, npc: [452, 1062], block: [98, 800, 404, 214] },
    panggung: { x: 830, y: 984, npc: [1068, 1010], block: [620, 852, 420, 140] },
    pasar: { x: 2032, y: 1006, npc: [1884, 1070], block: [1786, 872, 492, 142] },
    produksi: { x: 310, y: 1440, npc: [468, 1494], block: [142, 1300, 336, 148] },
    koperasi: { x: 880, y: 1440, npc: [984, 1496], block: [650, 1300, 460, 150] },
    klinik: { x: 1470, y: 1440, npc: [1330, 1494], block: [1316, 1290, 308, 158] },
    keuangan: { x: 2010, y: 1440, npc: [2132, 1494], block: [1814, 1302, 338, 146] },
  };
  const ROADS = [
    [[96, 600], [2304, 600]], [[96, 1120], [2304, 1120]], [[96, 1540], [2304, 1540]],
    [[570, 600], [570, 1540]], [[1200, 530], [1200, 1860]], [[1720, 600], [1720, 1540]], [[1200, 890], [1720, 890]],
  ];
  const PADS = [[345, 548, 210, 44], [1200, 552, 230, 46], [1800, 548, 190, 40], [330, 1062, 190, 44], [850, 1044, 230, 56], [2030, 1064, 240, 46], [1480, 900, 176, 84],
    [320, 1496, 180, 42], [890, 1496, 220, 42], [1470, 1496, 170, 42], [2020, 1496, 180, 42]];
  const CANAL = [[540, 250], [640, 236], [700, 150], [800, 112], [1540, 112], [1610, 160], [1620, 200]];
  const POND = 'M130 330C108 232 214 168 340 176C474 166 578 232 562 332C560 432 452 474 334 468C208 474 142 422 130 330Z';

  const near = (x, y, [[x1, y1], [x2, y2]]) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
    return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1));
  };

  // Benda diam selain bangunan: [jenis, x, y, pilihan]
  const props = W.props = [
    ['beringin', 1480, 872], ['saung', 640, 470], ['papan', 300, 548, 'kolam'], ['papan', 1960, 548, 'sawah'], ['papan', 190, 1064, 'kandang'],
    ['orangan', 1914, 344], ['gapura', 1200, 1784], ['jerami', 150, 760], ['jerami', 520, 744],
    ['lampu', 1118, 640], ['lampu', 1284, 1080], ['lampu', 1284, 1490], ['lampu', 1790, 1160], ['lampu', 500, 1160], ['lampu', 1642, 640], ['lampu', 648, 640],
    ['kelapa', 890, 470], ['kelapa', 1492, 476], ['pisang', 790, 520], ['mangga', 722, 330, true], ['mangga', 900, 260], ['pisang', 1456, 300],
    ['kelapa', 88, 480], ['mangga', 700, 800], ['pisang', 1080, 760], ['mangga', 1360, 740, true], ['mangga', 1640, 760], ['kelapa', 1840, 780],
    ['pisang', 2270, 800], ['mangga', 2140, 720, true], ['mangga', 1980, 740], ['kelapa', 600, 1290], ['mangga', 1190 - 82, 1300], ['kelapa', 1282, 1290],
    ['mangga', 1700 - 60, 1290], ['pisang', 1780, 1330], ['mangga', 2270, 1350, true], ['kelapa', 2210, 1440], ['pisang', 90, 1330], ['pisang', 640, 1440],
  ];
  const rnd = A.random(77);
  // Tepi peta dirapatkan pohon supaya batas desa terlihat alami.
  for (let x = 30; x < W.w; x += 92) {
    props.push([['mangga', 'mangga', 'pisang'][Math.floor(rnd() * 3)], x + rnd() * 26, 88 + rnd() * 26]);
    if (Math.abs(x - 1200) > 190) props.push(['mangga', x + rnd() * 30, 1812 + rnd() * 26]);
  }
  for (let y = 170; y < 1700; y += 104) [26, W.w - 26].forEach((x) => {
    if (![600, 1120, 1540].some((r) => Math.abs(r - y) < 48)) props.push([rnd() < 0.7 ? 'mangga' : 'pisang', x + rnd() * 16 - 8, y + rnd() * 24]);
  });
  const COLORS = ['#ff7a8a', '#ffd152', '#ffffff', '#c792ea', null, null];
  for (let tries = 0, made = 0; tries < 1500 && made < 58; tries++) {
    const x = 80 + rnd() * (W.w - 160), y = 210 + rnd() * (W.h - 320);
    const free = ROADS.every((r) => near(x, y, r) > 66) && PADS.every((p) => ((x - p[0]) / (p[2] + 46)) ** 2 + ((y - p[1]) / (p[3] + 34)) ** 2 > 1) &&
      Object.values(W.places).every(({ block: b }) => x < b[0] - 50 || x > b[0] + b[2] + 50 || y < b[1] - 60 || y > b[1] + b[3] + 36) &&
      near(x, y, [CANAL[0], CANAL[2]]) > 70 && props.every((p) => Math.hypot(p[1] - x, p[2] - y) > 74);
    if (free) { props.push(['semak', x, y, COLORS[Math.floor(rnd() * COLORS.length)]]); made++; }
  }

  // Penghalang: kotak untuk bangunan, lingkaran untuk batang pohon dan tiang.
  W.boxes = Object.values(W.places).map((p) => p.block).concat([[1050, 1738, 64, 48], [1286, 1738, 64, 48], [588, 432, 104, 40], [560, 96, 1060, 50]]);
  const RADIUS = { beringin: 54, mangga: 16, kelapa: 13, pisang: 13, jerami: 32, semak: 24, lampu: 9, orangan: 10, papan: 22 };
  W.circles = props.filter((p) => RADIUS[p[0]]).map((p) => [p[1], p[2] - 4, RADIUS[p[0]]]);

  // Menggeser titik (jari-jari r) keluar dari semua penghalang.
  W.push = (x, y, r, extra) => {
    for (let pass = 0; pass < 2; pass++) {
      W.boxes.forEach(([bx, by, bw, bh]) => {
        const cx = Math.max(bx, Math.min(x, bx + bw)), cy = Math.max(by, Math.min(y, by + bh));
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d >= r) return;
        if (d > 0) { x = cx + dx / d * r; y = cy + dy / d * r; return; }
        const out = [x - bx, bx + bw - x, y - by, by + bh - y];
        const k = out.indexOf(Math.min(...out));
        if (k === 0) x = bx - r; else if (k === 1) x = bx + bw + r; else if (k === 2) y = by - r; else y = by + bh + r;
      });
      W.circles.concat(extra || []).forEach(([cx, cy, cr]) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 0.01;
        if (d < r + cr) { x = cx + dx / d * (r + cr); y = cy + dy / d * (r + cr); }
      });
    }
    return [Math.max(70, Math.min(W.w - 70, x)), Math.max(176, Math.min(1660, y))];
  };

  /* ---------- Gambar tanah (dibuat sekali) ---------- */
  function road(c, w, color) {
    c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
    ROADS.forEach((r) => { c.beginPath(); c.moveTo(...r[0]); c.lineTo(...r[1]); c.stroke(); });
    const extra = (w - 78) / 2;
    PADS.forEach((p) => E(c, p[0], p[1], p[2] + extra, p[3] + extra, color));
  }
  W.paintGround = (c) => {
    const r = A.random(5);
    c.lineJoin = c.lineCap = 'round';
    c.fillStyle = '#93d15f'; c.fillRect(0, 0, W.w, W.h);
    for (let i = 0; i < 150; i++) E(c, r() * W.w, r() * W.h, 50 + r() * 130, 30 + r() * 70, i % 2 ? 'rgba(170,226,112,.34)' : 'rgba(110,184,72,.26)');
    c.fillStyle = 'rgba(62,140,58,.34)';
    [[0, 0, W.w, 96], [0, W.h - 90, W.w, 90], [0, 0, 46, W.h], [W.w - 46, 0, 46, W.h]].forEach((b) => c.fillRect(...b));
    const canal = (w, color) => { c.beginPath(); CANAL.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
    canal(50, INK); canal(43, '#d9c79f'); canal(28, INK); canal(21, '#58bfdf'); c.setLineDash([26, 40]); canal(3, 'rgba(255,255,255,.65)'); c.setLineDash([]);

    road(c, 98, '#7fb850'); road(c, 90, '#c79c61'); road(c, 78, '#edd09b');
    for (let i = 0; i < 1500; i++) {
      const [a, b] = ROADS[i % ROADS.length], t = r();
      const x = a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 66, y = a[1] + (b[1] - a[1]) * t + (r() - 0.5) * 66;
      E(c, x, y, 1.5 + r() * 3.4, 1.2 + r() * 2.2, r() < 0.5 ? 'rgba(180,135,78,.5)' : 'rgba(255,240,205,.75)');
    }
    PADS.forEach((p) => { for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.92; E(c, p[0] + Math.cos(a) * p[2] * q, p[1] + Math.sin(a) * p[3] * q, 1.5 + r() * 3.4, 1.2 + r() * 2.2, r() < 0.5 ? 'rgba(180,135,78,.5)' : 'rgba(255,240,205,.75)'); } });

    const grass = (x, y) => ROADS.every((q) => near(x, y, q) > 54) && PADS.every((p) => ((x - p[0]) / (p[2] + 14)) ** 2 + ((y - p[1]) / (p[3] + 14)) ** 2 > 1);
    for (let i = 0; i < 1900; i++) {
      const x = r() * W.w, y = r() * W.h;
      if (!grass(x, y)) continue;
      if (i % 9 === 0) { const col = ['#fff', '#ffe27a', '#ffb3c1'][i % 3]; [0, 1, 2, 3].forEach((k) => E(c, x + Math.cos(k * 1.57) * 3, y + Math.sin(k * 1.57) * 3, 2.3, 2.3, col)); E(c, x, y, 1.7, 1.7, '#f0a22e'); }
      else L(c, [[x - 5, y - 7], [x - 1, y], [x + 1, y - 10], [x + 2, y], [x + 7, y - 6]], 2.4, i % 2 ? '#6db544' : '#7cc251');
    }
    // Pekarangan kandang dan tepi kolam.
    R(c, 100, 806, 400, 206, 26, '#c79c61', 4, '#a87c48'); R(c, 108, 814, 384, 190, 22, '#dcb47c');
    for (let i = 0; i < 90; i++) L(c, [[120 + r() * 360, 830 + r() * 166], [128 + r() * 360, 834 + r() * 166]].map((p, k, all) => (k ? [all[0][0] + 9, all[0][1] + 3] : p)), 2.4, i % 2 ? '#edc65f' : '#b98a4e');
    S(c, POND, null, 48, INK); S(c, POND, null, 40, '#d9c79f'); S(c, POND, null, 8, INK);
    for (let a = 0; a < 6.28; a += 0.16) E(c, 345 + Math.cos(a) * 236, 322 + Math.sin(a) * 166, 12, 8, a % 0.32 < 0.16 ? '#c7b48b' : '#e9dcbc', 2.5, '#9c8960', a);
  };

  const mix = (a, b, t) => 'rgb(' + [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)).join() + ')';
  // k = 0 keruh, 1 jernih.
  W.paintPond = (c, t, k) => {
    S(c, POND, mix([142, 150, 84], [70, 184, 222], k), 5);
    E(c, 345, 350, 190, 104, mix([128, 134, 70], [98, 206, 236], k));
    // Riak dihitung agar tetap di dalam kolam. Memotongnya dengan clip() membuat laptop lama tersendat.
    for (let i = 0; i < 7; i++) {
      const y = 232 + i * 31, half = 172 * Math.sqrt(1 - ((y - 325) / 132) ** 2) - 30, q = (i * 0.37 + t * 0.03) % 1, x = 345 + (q * 2 - 1) * half;
      L(c, [[x - 24, y], [x, y - 3], [x + 24, y]], 4, 'rgba(255,255,255,' + (0.2 + 0.4 * k) * Math.sin(q * Math.PI) + ')');
    }
    const n = 7;
    for (let i = 0; i < n; i++) {
      const sp = 0.16 + 0.34 * k, a = i * 0.9 + t * sp * (i % 2 ? 1 : -1), rx = 70 + (i * 23) % 100, ry = 34 + (i * 17) % 60;
      const x = 340 + Math.cos(a) * rx, y = 330 + Math.sin(a) * ry;
      c.globalAlpha = 0.35 + 0.6 * k;
      A.fish(c, x, y, 0.4, k > 0.5 ? '#c4d2dc' : '#8b8f6a', (i % 2 ? -1 : 1) * Math.sin(a) < 0 ? false : true);
      c.globalAlpha = 1;
      if (k < 0.5) { const b = (t * 0.7 + i * 0.37) % 1; E(c, x + 10, y - 12, 4 + b * 12, 2 + b * 6, null, 2, 'rgba(255,255,255,' + (0.5 - b * 0.5) + ')'); }
    }
    if (k < 0.6) [[210, 260, 40], [450, 400, 52], [300, 430, 36], [470, 260, 30]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.42, 'rgba(98,120,46,' + 0.75 * (1 - k / 0.6) + ')'));
    if (k > 0.4) {
      c.globalAlpha = (k - 0.4) / 0.6;
      [[196, 380, '#ff9ab5'], [236, 408, null], [484, 292, '#fff'], [452, 420, '#ff9ab5']].forEach((p) => {
        E(c, p[0], p[1], 19, 11, '#58b957', 3); L(c, [[p[0], p[1]], [p[0] + 14, p[1] - 6]], 3);
        if (p[2]) [-0.9, 0, 0.9].forEach((a) => E(c, p[0] + Math.sin(a) * 6, p[1] - 9 - Math.cos(a) * 2, 4.4, 8, p[2], 2.4, INK, a));
      });
      c.globalAlpha = 1;
    }
    // Kincir air: berputar setelah kolam dirawat.
    c.save(); c.translate(350, 306);
    R(c, -52, -6, 104, 14, 7, '#f0843c', 3.5);
    [-34, 34].forEach((x) => { for (let i = 0; i < 6; i++) { const a = i * 1.047 + (k > 0.5 ? t * 5 : 0.3); L(c, [[x, -10], [x + Math.cos(a) * 9, -10 + Math.sin(a) * 21]], 7); L(c, [[x, -10], [x + Math.cos(a) * 9, -10 + Math.sin(a) * 21]], 3, '#ffd152'); } });
    R(c, -13, -26, 26, 22, 5, '#35a6c9', 3.5);
    if (k > 0.5) for (let i = 0; i < 12; i++) { const q = (t * 1.5 + i / 12) % 1; const s = i % 2 ? 1 : -1; E(c, s * (34 + q * 38), -20 - Math.sin(q * 3.14) * 26, 3.6 - q * 2, 3.6 - q * 2, 'rgba(255,255,255,.9)'); }
    c.restore();
  };

  W.paintField = (c, done) => {
    const r = A.random(9);
    c.save(); c.translate(1566, 184); c.lineJoin = c.lineCap = 'round';
    R(c, 0, 0, 698, 306, 20, '#a87843', 5); R(c, 6, 6, 686, 288, 16, '#c69458');
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      const x = 18 + col * 224, y = 18 + row * 140, w = 212, h = 126;
      R(c, x, y, w, h, 12, done ? '#6fc6dd' : '#a8a268', 4);
      c.save(); R(c, x, y, w, h, 12); c.clip();
      if (done) { E(c, x + w * 0.4, y + 22, 90, 16, 'rgba(255,255,255,.3)'); [[60, 66], [150, 104], [150, 42]].forEach((f, i) => A.fish(c, x + f[0], y + f[1], 0.32, '#f3b27a', (row + col + i) % 2)); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
        const px = x + 16 + i * 26 + (j % 2) * 8, py = y + 34 + j * 28;
        if (!done && r() < 0.34) { if (r() < 0.75) L(c, [[px - 8, py - 6], [px, py], [px + 2, py - 13], [px + 5, py], [px + 12, py - 8]], 3.4, '#5f7a2c'); continue; }
        const g = done ? ['#3f9f3e', '#6cc94f'] : ['#a08a34', '#cdb552'];
        const k = done ? 1 : 0.7;
        L(c, [[px - 9 * k, py - 18 * k], [px, py], [px - 3 * k, py - 26 * k]], 4, g[0]); L(c, [[px, py], [px + 4 * k, py - 26 * k]], 4, g[1]); L(c, [[px, py], [px + 11 * k, py - 17 * k]], 4, g[0]);
        if (done) { E(c, px + 5, py - 27, 2.6, 4.6, '#ffd152', 0, 0, 0.4); E(c, px - 5, py - 27, 2.6, 4.6, '#ffd152', 0, 0, -0.4); }
      }
      c.restore();
      R(c, x, y, w, h, 12, null, 4);
    }
    c.restore();
  };

  // Kandang digambar terpisah karena sapi di dalamnya bergerak.
  A.building.kandang = (c, done) => {
    [-150, 150].forEach((x) => R(c, x - 8, -196, 16, 130, 4, '#a56c3a', 4));
    R(c, -150, -170, 300, 96, 4, '#7a5334', 4);
    for (let x = -130; x < 150; x += 26) L(c, [[x, -168], [x, -78]], 2.5, '#5c3d25');
    R(c, -96, -108, 192, 34, 6, '#c08a52', 4); S(c, 'M-90 -106C-70 -128 -40 -116 -20 -126C6 -134 40 -114 60 -124C76 -126 88 -114 90 -106Z', done ? '#edc65f' : '#b9a268', 3.5);
    A.props.roof(c, 0, -186, 372, 78, 58, '#d9b366', '#9c7434', true);
  };
  W.fence = (c) => {
    [-196, -98, 0, 98, 196].forEach((x) => R(c, x - 6, -48, 12, 52, 4, '#c08a52', 4));
    [-40, -20].forEach((y) => R(c, -204, y, 408, 9, 4, '#d6a267', 4));
  };
})(window.Misi);
