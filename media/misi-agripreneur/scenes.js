// Ilustrasi materi (520 x 440) dan gambar judul (1280 x 720). Nama di A.scene dipanggil dari kolom "gambar" di data.js.
window.Misi = window.Misi || {};
(function (M) {
  'use strict';
  const A = M.art;
  const { S, E, R, L, limb, label, INK } = A;
  const { sack, jar, crate, pot, bunting } = A.props;
  const GREEN = '#2f9e5b', RED = '#d8472f', GOLD = '#ffc83d', BLUE = '#2b93b8';

  function at(c, x, y, s, draw) { c.save(); c.translate(x, y); c.scale(s, s); draw(); c.restore(); }
  function sun(c, x, y, r) {
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; L(c, [[x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6]], r * 0.2, '#ffb52e'); }
    E(c, x, y, r, r, '#ffd84d', 4);
  }
  function coin(c, x, y, r) { E(c, x, y, r, r, GOLD, 4); E(c, x, y, r * 0.74, r * 0.74, null, 2, '#c98a12'); label(c, 'Rp', x, y + r * 0.08, r * 0.8, '#8a5a0c'); }
  function coins(c, x, y, n) { for (let i = 0; i < n; i++) { E(c, x, y - i * 11, 26, 10, '#eaa91f', 3.5); E(c, x, y - 4 - i * 11, 26, 10, GOLD, 3.5); } }
  function badge(c, x, y, good, r) {
    r = r || 24;
    E(c, x, y, r, r, good ? GREEN : RED, 4);
    const k = r / 24;
    L(c, good ? [[x - 11 * k, y + 1 * k], [x - 3 * k, y + 9 * k], [x + 12 * k, y - 9 * k]] : [[x - 8 * k, y - 8 * k], [x + 8 * k, y + 8 * k]], 6 * k, '#fff');
    if (!good) L(c, [[x + 8 * k, y - 8 * k], [x - 8 * k, y + 8 * k]], 6 * k, '#fff');
  }
  function number(c, n, x, y) { E(c, x, y, 21, 21, GOLD, 4); label(c, String(n), x, y + 2, 26); }
  function arrow(c, x1, y1, x2, y2, color, w) {
    w = w || 11;
    const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - Math.cos(a) * 14, hy = y2 - Math.sin(a) * 14;
    const head = () => { c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.62) * 27, y2 - Math.sin(a - 0.62) * 27); c.lineTo(x2 - Math.cos(a + 0.62) * 27, y2 - Math.sin(a + 0.62) * 27); c.closePath(); };
    L(c, [[x1, y1], [hx, hy]], w + 7); head(); A.paint(c, null, 8);
    L(c, [[x1, y1], [hx, hy]], w, color); head(); A.paint(c, color);
  }
  function rice(c, x, y, s, ripe) {
    at(c, x, y, s, () => {
      [[-26, -86], [-13, -108], [0, -118], [13, -108], [26, -86]].forEach((p, i) => {
        c.beginPath(); c.moveTo(p[0] * 0.2, 0); c.quadraticCurveTo(p[0] * 0.3, p[1] * 0.6, p[0], p[1]); A.paint(c, null, 9); A.paint(c, null, 5, i % 2 ? '#5fb846' : '#3f9f3e');
        if (ripe !== false) for (let k = 0; k < 5; k++) E(c, p[0] + (k % 2 ? 4 : -4) + p[0] * 0.05 * k, p[1] + k * 8 - 8, 4, 6, '#ffd152', 2.2, INK, k % 2 ? 0.5 : -0.5);
      });
      S(c, 'M-4 -8C-30 -26 -44 -50 -46 -66C-30 -52 -12 -36 -2 -20ZM4 -8C30 -26 44 -50 46 -66C30 -52 12 -36 2 -20Z', '#6cc94f', 3.5);
    });
  }
  function egg(c, x, y, s, color) { at(c, x, y, s, () => { S(c, 'M0 -50C20 -50 34 -20 34 0C34 20 18 32 0 32C-18 32 -34 20 -34 0C-34 -20 -20 -50 0 -50Z', color, 4 / s); E(c, -11, -14, 7, 12, 'rgba(255,255,255,.6)', 0, 0, 0.3); }); }
  function shop(c, x, y, s, stripe) {
    at(c, x, y, s, () => {
      R(c, -56, -70, 112, 72, 4, '#fff2d6', 4); R(c, -44, -48, 52, 32, 4, '#bfe9f7', 4); R(c, 18, -46, 28, 48, 4, '#a56c3a', 4);
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-66 + i * 22, -98); c.lineTo(-44 + i * 22, -98); c.lineTo(-44 + i * 22, -72); c.arc(-55 + i * 22, -72, 11, 0, Math.PI); c.closePath(); A.paint(c, i % 2 ? '#fff' : stripe || RED, 3.5); }
    });
  }
  function megaphone(c, x, y, s) {
    at(c, x, y, s, () => {
      S(c, 'M-14 10L-6 44L12 44L6 12Z', '#d8472f', 4);
      S(c, 'M-44 -16L-12 -20L44 -50L44 42L-12 16L-44 12Z', '#ff9f43', 4); S(c, 'M-44 -16L-26 -18L-26 14L-44 12Z', '#d8472f', 4); E(c, 44, -4, 11, 46, '#ffe1a0', 4);
      L(c, [[66, -30], [82, -40]], 6); L(c, [[70, -4], [90, -4]], 6); L(c, [[66, 22], [82, 32]], 6);
    });
  }
  function tag(c, x, y, s, text) { at(c, x, y, s, () => { S(c, 'M-60 0L-34 -32L58 -32L58 32L-34 32Z', '#58b957', 4); E(c, -36, 0, 7, 7, '#fff', 3.5); label(c, text, 14, 2, 26, '#fff'); }); }
  function pouch(c, x, y, s, title) {
    at(c, x, y, s, () => {
      S(c, 'M-52 -128L52 -128L60 2C40 10 -40 10 -60 2Z', '#f7a93b', 4 / s); S(c, 'M-52 -128L52 -128L53 -110L-53 -110Z', '#d8572f', 4 / s);
      R(c, -42, -94, 84, 78, 8, '#fff6dc', 3.5 / s); label(c, title, 0, -78, 17, '#8f3024'); A.fish(c, 4, -48, 0.55, '#b9c7d1');
    });
  }
  function card(c, x, y, w, h, fill) { R(c, x, y, w, h, 18, fill || '#fffaf0', 4); }
  function shovel(c, x, y, r) { c.save(); c.translate(x, y); c.rotate(r); L(c, [[0, -64], [0, 4]], 10); L(c, [[0, -64], [0, 4]], 5, '#c08a52'); L(c, [[-10, -66], [10, -66]], 10); L(c, [[-10, -66], [10, -66]], 5, '#c08a52'); S(c, 'M-14 0L14 0L14 20C14 32 0 38 0 38C0 38 -14 32 -14 20Z', '#9aa6b5', 4); c.restore(); }
  function heap(c, x, y, s, color) { at(c, x, y, s, () => S(c, 'M-50 0C-44 -34 -22 -52 0 -54C22 -52 44 -34 50 0Z', color, 4 / s)); }
  function straw(c, x, y) { [[-24, -8, -6, -20], [-8, -30, 10, -38], [6, -12, 26, -18], [-16, -26, -2, -22], [12, -30, 26, -26]].forEach((q) => L(c, [[x + q[0], y + q[1]], [x + q[2], y + q[3]]], 4, GOLD)); }
  function backdrop(c, top, bottom) { const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, top); g.addColorStop(1, bottom || top); c.fillStyle = g; c.fillRect(0, 0, 520, 440); }
  function water(c, y, deep) { const g = c.createLinearGradient(0, y, 0, 440); g.addColorStop(0, '#8adcf2'); g.addColorStop(1, deep || '#2f9cc4'); c.fillStyle = g; c.fillRect(0, y, 520, 440 - y); L(c, [[-6, y], [526, y]], 5, '#fff'); }
  function tile(c, i, fill, title, draw) { const x = 20 + (i % 2) * 248, y = 18 + (i > 1 ? 206 : 0); card(c, x, y, 232, 196, fill); draw(x + 116, y + 96); label(c, title, x + 116, y + 170, 23); }

  function hand(c, x, y, dir) {
    c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(-0.12);
    limb(c, -58, 6, -8, 2, 25, '#e2ab7c', 4); E(c, 0, 0, 19, 16, '#e2ab7c', 4);
    [[34, 12], [38, 4], [37, -5], [31, -13]].forEach((f) => limb(c, 8, f[1] * 0.7, f[0], f[1], 11, '#e2ab7c', 3.4));
    E(c, 1, 0, 15, 12, '#e2ab7c'); limb(c, 0, -8, 13, -23, 11, '#e2ab7c', 3.4); c.restore();
  }

  const Q = A.scene = {};
  Q.kolamOksigen = (c) => {
    backdrop(c, '#d9f3ff'); sun(c, 66, 58, 26); water(c, 138);
    S(c, 'M0 402C90 380 180 410 270 396C360 384 440 404 520 390L520 440L0 440Z', '#d9c28f', 4);
    [[40, 404, 62], [474, 396, 72], [446, 402, 44]].forEach((p) => [-10, 0, 10].forEach((d, i) => { c.beginPath(); c.moveTo(p[0] + d, p[1]); c.quadraticCurveTo(p[0] + d * 3, p[1] - p[2] * 0.6, p[0] + d * 1.4, p[1] - p[2] + i * 6); A.paint(c, null, 9); A.paint(c, null, 4.5, '#4faa4d'); }));
    at(c, 262, 150, 1.7, () => {
      [-34, 34].forEach((x) => { for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; L(c, [[x, -10], [x + Math.cos(a) * 13, -10 + Math.sin(a) * 24]], 6.5); L(c, [[x, -10], [x + Math.cos(a) * 13, -10 + Math.sin(a) * 24]], 3, GOLD); } });
      R(c, -54, -4, 108, 14, 7, '#f0843c', 3); R(c, -14, -28, 28, 26, 5, '#35a6c9', 3); E(c, 0, -15, 6, 6, '#fff6dc', 2.4);
    });
    [[150, 96], [170, 70], [196, 110], [350, 74], [374, 104], [330, 108], [390, 66], [134, 118]].forEach((p, i) => E(c, p[0], p[1], 5 + (i % 3) * 2, 5 + (i % 3) * 2, '#fff', 2.6, '#5fb8d6'));
    [[176, 214, 21], [330, 200, 17], [258, 236, 25], [214, 178, 12], [306, 250, 12], [372, 232, 21]].forEach((p) => { E(c, p[0], p[1], p[2], p[2], 'rgba(255,255,255,.55)', 3, '#fff'); if (p[2] > 16) label(c, 'O₂', p[0], p[1] + 2, p[2] * 0.95, '#17607c'); });
    A.fish(c, 122, 296, 1.35, '#c4d2dc'); A.fish(c, 398, 300, 1.35, '#f3b9a0', true); A.fish(c, 262, 340, 1.1, '#c4d2dc');
  };
  Q.padatTebar = (c) => {
    backdrop(c, '#eaf7e2');
    [[14, true], [268, false]].forEach(([x, good]) => {
      card(c, x, 22, 238, 396, '#fffaf0'); R(c, x + 16, 84, 206, 262, 16, good ? '#8adcf2' : '#b7bd86', 4); L(c, [[x + 22, 104], [x + 216, 104]], 4, 'rgba(255,255,255,.8)');
      const list = good ? [[84, 152], [160, 208], [82, 260], [156, 310]] : [[60, 132], [128, 126], [186, 150], [64, 176], [124, 170], [180, 196], [58, 216], [122, 214], [186, 240], [62, 258], [126, 258], [180, 284], [66, 304], [126, 306], [184, 324]];
      list.forEach((p, i) => A.fish(c, x + p[0], p[1], good ? 0.86 : 0.7, good ? '#c4d2dc' : '#aab09c', i % 2));
      label(c, good ? 'Sesuai' : 'Terlalu padat', x + 119, 56, 27, good ? '#1f6b45' : '#a5321e'); badge(c, x + 119, 382, good, 25);
    });
  };
  Q.pakanTeratur = (c) => {
    backdrop(c, '#fff0cc', '#ffe1a8'); water(c, 262);
    [[112, 'Pagi', -2.094, '#fff6dc'], [408, 'Sore', -0.524, '#ffd9b0']].forEach((k) => {
      E(c, k[0], 104, 68, 68, k[3], 5); for (let i = 0; i < 12; i++) { const a = i * 0.5236; L(c, [[k[0] + Math.cos(a) * 54, 104 + Math.sin(a) * 54], [k[0] + Math.cos(a) * 60, 104 + Math.sin(a) * 60]], 4); }
      L(c, [[k[0], 104], [k[0], 58]], 6); L(c, [[k[0], 104], [k[0] + Math.cos(k[2]) * 32, 104 + Math.sin(k[2]) * -32]], 8, RED); E(c, k[0], 104, 6, 6, INK); label(c, k[1], k[0], 200, 28);
    });
    c.save(); c.translate(262, 132); c.rotate(0.5); S(c, 'M-46 -20L46 -20C44 20 24 34 0 34C-24 34 -44 20 -46 -20Z', '#d8572f', 4); E(c, 0, -20, 46, 13, '#8a5a36', 4); c.restore();
    [[300, 184], [318, 202], [292, 212], [326, 226], [306, 238], [284, 236], [338, 206], [310, 262], [290, 280], [330, 282]].forEach((p) => E(c, p[0], p[1], 6, 5, '#8a5a36', 2.6));
    A.fish(c, 206, 326, 1.2, '#c4d2dc'); A.fish(c, 410, 320, 1.2, '#f3b9a0', true); A.fish(c, 306, 386, 1, '#c4d2dc');
  };
  Q.minaPadi = (c) => {
    backdrop(c, '#d9f3ff'); water(c, 214, '#4fb4d4');
    S(c, 'M0 384C120 370 260 394 520 378L520 440L0 440Z', '#9c6b3f', 4);
    [70, 262, 454].forEach((x) => rice(c, x, 394, 2.1));
    [[142, 388], [340, 386]].forEach((p) => L(c, [[p[0] - 18, p[1] - 38], [p[0], p[1]], [p[0] + 3, p[1] - 56], [p[0] + 8, p[1]], [p[0] + 26, p[1] - 34]], 8, '#7a9440'));
    A.fish(c, 166, 296, 1.05, '#f3b27a', true); A.fish(c, 364, 312, 1, '#c4d2dc', true);
    [[222, 322], [234, 340], [216, 354]].forEach((p) => E(c, p[0], p[1], 5, 5, '#6e4c30', 2.4));
    R(c, 170, 20, 184, 46, 14, '#fffaf0', 4); label(c, 'Mina padi', 262, 45, 28, '#1f6b45');
  };
  Q.panenGanda = (c) => {
    backdrop(c, '#fff3cf', '#ffe6a6'); sun(c, 60, 60, 30);
    c.save(); R(c, 18, 150, 236, 270, 18); c.clip(); c.fillStyle = '#d9f3ff'; c.fillRect(18, 150, 236, 270); water(c, 300, '#4fb4d4'); c.fillStyle = 'rgba(20,70,95,.22)'; c.fillRect(18, 312, 236, 110);
    rice(c, 78, 412, 1.85); rice(c, 194, 412, 1.85); A.fish(c, 138, 366, 0.95, '#f3b27a'); c.restore(); R(c, 18, 150, 236, 270, 18, null, 4);
    at(c, 392, 190, 2.5, () => sack(c, 0, 0, '#f3e3bd', 'BERAS'));
    E(c, 392, 226, 24, 24, GREEN, 4); L(c, [[380, 226], [404, 226]], 6, '#fff'); L(c, [[392, 214], [392, 238]], 6, '#fff');
    A.fish(c, 362, 322, 0.95, '#c4d2dc'); A.fish(c, 418, 316, 0.95, '#f3b9a0', true);
    S(c, 'M314 330L470 330L452 414L332 414Z', '#d6a267', 4); [350, 392, 434].forEach((x) => L(c, [[x, 332], [392 + (x - 392) * 0.82, 412]], 3, '#9a6433')); L(c, [[320, 358], [464, 358]], 3, '#9a6433'); L(c, [[326, 386], [458, 386]], 3, '#9a6433');
  };
  Q.buatKompos = (c) => {
    backdrop(c, '#eef6df');
    const spots = [[92, 118], [260, 118], [428, 118], [176, 318], [346, 318]];
    spots.forEach((p) => E(c, p[0], p[1], 74, 74, '#fffaf0', 4));
    arrow(c, 168, 118, 184, 118, GREEN, 8); arrow(c, 336, 118, 352, 118, GREEN, 8); arrow(c, 252, 318, 270, 318, GREEN, 8);
    c.beginPath(); c.moveTo(428, 200); c.quadraticCurveTo(424, 214, 300, 216); c.quadraticCurveTo(200, 216, 190, 226); A.paint(c, null, 13); A.paint(c, null, 7, GREEN); arrow(c, 188, 226, 180, 240, GREEN, 7);
    at(c, 70, 142, 0.85, () => A.tree.kotoran(c)); at(c, 118, 150, 0.8, () => A.tree.jerami(c));
    heap(c, 260, 152, 0.92, '#7d5836'); straw(c, 258, 152); shovel(c, 292, 104, 0.5);
    heap(c, 428, 152, 1.02, '#3f8fd0'); S(c, 'M386 138Q428 118 470 138M398 118Q428 102 458 118', null, 4, '#2a6699'); [[402, 78], [428, 66], [454, 78]].forEach((p) => at(c, p[0], p[1], 0.9, () => S(c, 'M0 -14C8 -2 10 2 10 7A10 10 0 0 1 -10 7C-10 2 -8 -2 0 -14Z', '#5cc4e8', 3.5)));
    heap(c, 176, 354, 0.92, '#7d5836'); straw(c, 176, 354); c.beginPath(); c.arc(176, 316, 48, Math.PI * 1.12, Math.PI * 1.8); A.paint(c, null, 13); A.paint(c, null, 7, '#f0843c'); arrow(c, 214, 288, 222, 304, '#f0843c', 7);
    c.save(); c.translate(346, 286); c.rotate(-0.12); R(c, -46, -12, 92, 22, 5, '#c08a52', 4); for (let x = -36; x < 40; x += 12) L(c, [[x, -8], [x, 6]], 2.4, '#7f5126'); c.restore();
    [[322, 314], [340, 320], [358, 312], [372, 322], [332, 330]].forEach((p) => E(c, p[0], p[1], 3.6, 3.6, '#5a3f2a')); heap(c, 346, 358, 0.66, '#5a3f2a');
    spots.forEach((p, i) => number(c, i + 1, p[0] - 54, p[1] - 54));
  };
  Q.siklusTerpadu = (c) => {
    backdrop(c, '#eef6df');
    [[260, 92, '#e5f6d4'], [420, 314, '#ffe9cc'], [100, 314, '#d9f1fa']].forEach((p) => E(c, p[0], p[1], 82, 82, p[2], 4));
    rice(c, 236, 146, 0.95); rice(c, 284, 146, 0.95); at(c, 410, 360, 1.2, () => A.cow(c, 0, 0, 1)); A.fish(c, 104, 316, 1.25, '#c4d2dc');
    arrow(c, 338, 146, 400, 232, '#f0a22e'); arrow(c, 372, 262, 308, 174, '#8a5a36'); arrow(c, 128, 238, 192, 156, BLUE);
    const tagText = (t, x, y, color) => { c.font = A.FONT(23); const w = c.measureText(t).width + 24; R(c, x - w / 2, y - 18, w, 36, 12, '#fffaf0', 3.5); label(c, t, x, y + 2, 23, color); };
    tagText('jerami', 428, 176, '#9a6a10'); tagText('kompos', 282, 240, '#6b4528'); tagText('pupuk alami', 86, 152, '#17607c');
    label(c, 'Hemat biaya, sedikit limbah', 260, 424, 24, '#1f6b45');
  };
  Q.nilaiTambah = (c) => {
    backdrop(c, '#fff3cf');
    [0, 1, 2].forEach((i) => { const y = 16 + i * 138; card(c, 16, y, 488, 128); arrow(c, 184, y + 64, 252, y + 64, GREEN, 13); coins(c, 460, y + 100, 5); coins(c, 148, y + 100, 1); });
    A.fish(c, 84, 80, 0.98, '#c4d2dc'); at(c, 330, 130, 0.82, () => pouch(c, 0, 0, 1, 'ABON'));
    rice(c, 78, 272, 0.92); at(c, 330, 276, 1.95, () => sack(c, 0, 0, '#fffaf0', 'BERAS'));
    egg(c, 58, 366, 0.92, '#a9dcd2'); egg(c, 92, 374, 0.92, '#bfe6dd'); R(c, 276, 352, 112, 48, 8, '#e3b877', 4); [300, 332, 364].forEach((x) => egg(c, x, 350, 0.62, '#8ccabd')); R(c, 276, 362, 112, 38, 8, '#e3b877', 4); label(c, 'ASIN', 332, 382, 20, '#6b4528');
  };
  Q.sanitasi = (c) => {
    backdrop(c, '#dcf3f7');
    tile(c, 0, '#fffaf0', 'Cuci tangan', (x, y) => {
      R(c, x - 60, y - 74, 58, 16, 6, '#9aa6b5', 4); R(c, x - 16, y - 74, 18, 34, 6, '#9aa6b5', 4); R(c, x - 50, y - 90, 24, 16, 5, '#d8572f', 4);
      L(c, [[x - 7, y - 34], [x - 7, y + 10]], 10, '#5cc4e8'); hand(c, x - 30, y + 24, 1); hand(c, x + 22, y + 30, -1); [[-30, -2, 11], [24, -6, 14], [44, 8, 9], [-4, 2, 9], [8, -24, 8], [-46, 6, 7]].forEach((b) => E(c, x + b[0], y + b[1], b[2], b[2], 'rgba(255,255,255,.92)', 3, '#5cc4e8'));
    });
    tile(c, 1, '#fffaf0', 'Pakaian bersih', (x, y) => { c.save(); R(c, x - 80, y - 88, 160, 140, 10); c.clip(); at(c, x, y + 92, 1.55, () => A.person(c, A.LOOKS.produksi, { t: 1, lw: 2.4, noShadow: true })); c.restore(); });
    tile(c, 2, '#fffaf0', 'Alat bersih', (x, y) => {
      E(c, x - 18, y + 4, 52, 46, '#7b8794', 4); E(c, x - 18, y + 4, 38, 33, '#c8d1dc', 3.5); limb(c, x + 34, y - 10, x + 88, y - 32, 16, '#a56c3a', 4);
      [[x - 74, y - 58], [x + 58, y + 30], [x - 6, y - 64]].forEach((p) => at(c, p[0], p[1], 1, () => S(c, 'M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z', GOLD, 3)));
    });
    tile(c, 3, '#fffaf0', 'Pisahkan bahan', (x, y) => {
      R(c, x - 92, y - 22, 82, 60, 10, '#9fd6ea', 4); A.fish(c, x - 50, y - 26, 0.7, '#c4d2dc'); R(c, x - 92, y - 8, 82, 46, 10, '#9fd6ea', 4); label(c, 'mentah', x - 51, y + 16, 19);
      R(c, x + 10, y - 22, 82, 60, 10, '#ffd9a0', 4); [28, 50, 72].forEach((d) => E(c, x + d, y - 22, 13, 11, '#d9743a', 3.5)); R(c, x + 10, y - 8, 82, 46, 10, '#ffd9a0', 4); label(c, 'matang', x + 51, y + 16, 19); L(c, [[x, y - 64], [x, y + 46]], 5, RED);
    });
  };
  Q.empatP = (c) => {
    backdrop(c, '#ffe9cc');
    tile(c, 0, '#fffaf0', 'Produk', (x, y) => pouch(c, x, y + 50, 1.02, 'ABON'));
    tile(c, 1, '#fffaf0', 'Harga', (x, y) => tag(c, x, y - 14, 1.3, 'Rp'));
    tile(c, 2, '#fffaf0', 'Tempat', (x, y) => shop(c, x, y + 44, 1.2, RED));
    tile(c, 3, '#fffaf0', 'Promosi', (x, y) => megaphone(c, x - 18, y - 16, 1.2));
  };
  Q.kemasanLabel = (c) => {
    backdrop(c, '#fff3cf'); E(c, 150, 408, 124, 16, 'rgba(90,60,20,.18)');
    S(c, 'M52 58L248 58L264 400C220 414 80 414 36 400Z', '#f7a93b', 5); S(c, 'M52 58L248 58L250 88L50 88Z', '#d8572f', 5); L(c, [[60, 73], [240, 73]], 3, '#ffb79a');
    R(c, 64, 112, 172, 262, 14, '#fff6dc', 4); label(c, 'ABON NILA', 150, 142, 28, '#8f3024'); A.fish(c, 156, 194, 1.1, '#b9c7d1');
    ['ikan nila, bumbu', '100 gram', '12-05-2027'].forEach((t, i) => { L(c, [[80, 240 + i * 44], [220, 240 + i * 44]], 2.5, '#e0c48e'); label(c, t, 150, 262 + i * 44, 19); });
    [['Nama produk', 142], ['Daftar bahan', 262], ['Berat bersih', 306], ['Kedaluwarsa', 350]].forEach((p, i) => { const ty = [120, 206, 292, 378][i]; L(c, [[236, p[1]], [296, ty]], 4); E(c, 236, p[1], 6, 6, GOLD, 3); R(c, 296, ty - 27, 212, 54, 14, '#fffaf0', 4); label(c, p[0], 402, ty + 2, 25, '#1f6b45'); });
  };
  Q.tigaKendala = (c) => {
    backdrop(c, '#fde3dc');
    [['Produksi', '#d9f1fa', (x) => { A.fish(c, x + 5, 214, 0.98, '#aab09c'); [-32, 0, 32].forEach((d) => { c.beginPath(); c.arc(x + d, 262, 11, 0.3, 2.84); A.paint(c, null, 5, BLUE); }); }], ['Pemasaran', '#ffe9cc', (x) => megaphone(c, x - 16, 228, 0.78)], ['Keuangan', '#e5f6d4', (x) => { coin(c, x - 14, 214, 34); coin(c, x + 24, 248, 28); }]].forEach((k, i) => {
      const x = 92 + i * 168; card(c, x - 78, 62, 156, 316, '#fffaf0'); R(c, x - 64, 146, 128, 158, 14, k[1], 4); k[2](x); label(c, k[0], x, 342, 25); E(c, x, 104, 28, 28, RED, 4); label(c, '!', x, 107, 42, '#fff');
    });
  };
  Q.solusiTerukur = (c) => {
    backdrop(c, '#e5f6d4'); R(c, 34, 44, 270, 372, 18, '#c08a52', 5); R(c, 54, 74, 230, 322, 8, '#fffaf0', 4); R(c, 122, 28, 94, 42, 10, '#9aa6b5', 4);
    ['Titip jual', '3 warung', '2 minggu', 'Catat hasil'].forEach((t, i) => { badge(c, 88, 132 + i * 70, true, 20); label(c, t, 124, 134 + i * 70, 27, INK, 'left'); });
    [0, 1, 2].forEach((i) => shop(c, 418, 128 + i * 76, 0.68, [RED, BLUE, GOLD][i]));
    R(c, 336, 312, 164, 104, 12, '#fffaf0', 4); R(c, 336, 312, 164, 30, 10, RED, 4); for (let i = 0; i < 14; i++) R(c, 349 + (i % 7) * 20, 354 + (i > 6 ? 28 : 0), 14, 18, 3, i < 13 ? '#8ccf5a' : GOLD, 2.2);
  };
  Q.peranKoperasi = (c) => {
    backdrop(c, '#d9ecfa'); L(c, [[260, 248], [92, 104]], 9, '#8fb7d6'); L(c, [[260, 248], [428, 104]], 9, '#8fb7d6'); L(c, [[260, 248], [260, 330]], 9, '#8fb7d6');
    at(c, 260, 300, 0.78, () => A.building.koperasi(c, false, 'KOPERASI'));
    [[92, 92, 'Modal'], [428, 92, 'Beli sarana'], [260, 366, 'Jual hasil']].forEach((p, i) => { E(c, p[0], p[1], 70, 66, '#fffaf0', 4); if (i === 0) { coin(c, p[0] - 16, p[1] - 16, 25); coin(c, p[0] + 18, p[1] - 2, 21); } if (i === 1) at(c, p[0], p[1] + 14, 1.2, () => sack(c, 0, 0, '#e6f0d2', 'PUPUK')); if (i === 2) shop(c, p[0], p[1] + 14, 0.66, GREEN); });
    [[92, 176, 'Modal bersama'], [428, 176, 'Beli bersama'], [260, 416, 'Jual bersama']].forEach((p) => { c.font = A.FONT(23); const w = c.measureText(p[2]).width + 26; R(c, p[0] - w / 2, p[1] - 19, w, 38, 12, '#235a8c', 4); label(c, p[2], p[0], p[1] + 2, 23, '#fff'); });
  };
  Q.beliBersama = (c) => {
    backdrop(c, '#fff3cf', '#ffe6a6'); c.fillStyle = '#b9dd8a'; c.fillRect(0, 352, 520, 88); L(c, [[0, 352], [520, 352]], 4);
    [[350, 372], [408, 372], [466, 372], [379, 312], [437, 312], [408, 252]].forEach((p, i) => at(c, p[0], p[1], 1.42, () => sack(c, 0, 0, i % 2 ? '#e6f0d2' : '#f3e3bd', i % 2 ? 'PAKAN' : 'PUPUK')));
    [['sawah', 70], ['kolam', 154], ['kandang', 238]].forEach((p) => at(c, p[1], 404, 1.55, () => A.person(c, A.LOOKS[p[0]], { t: 1, lw: 2.4 })));
    tag(c, 160, 92, 1.5, 'Rp'); arrow(c, 300, 52, 300, 140, GREEN, 17); label(c, 'lebih murah', 160, 172, 27, '#1f6b45');
  };
  Q.bukuCatatan = (c) => {
    backdrop(c, '#e5f6d4'); S(c, 'M22 78C100 54 200 58 260 88C320 58 420 54 498 78L498 388C420 364 320 368 260 398C200 368 100 364 22 388Z', '#a56c3a', 5);
    S(c, 'M36 72C110 52 200 56 260 82L260 384C200 358 110 354 36 374Z', '#fffaf0', 4); S(c, 'M484 72C410 52 320 56 260 82L260 384C320 358 410 354 484 374Z', '#fffaf0', 4);
    label(c, 'Biaya', 146, 100, 32, RED); label(c, 'Pendapatan', 374, 100, 30, '#1f6b45');
    [['Benih', '−'], ['Pakan', '−'], ['Kemasan', '−']].forEach((t, i) => { label(c, t[0], 64, 160 + i * 52, 26, INK, 'left'); label(c, t[1], 226, 160 + i * 52, 34, RED); L(c, [[60, 184 + i * 52], [236, 184 + i * 52]], 3, '#e0c48e'); });
    [['Ikan segar', '+'], ['Abon', '+']].forEach((t, i) => { label(c, t[0], 288, 160 + i * 52, 26, INK, 'left'); label(c, t[1], 454, 160 + i * 52, 34, GREEN); L(c, [[284, 184 + i * 52], [462, 184 + i * 52]], 3, '#e0c48e'); });
    coins(c, 336, 346, 4); coins(c, 398, 342, 6); coins(c, 146, 350, 2);
  };
  Q.rumusLaba = (c) => {
    backdrop(c, '#fff3cf'); label(c, 'Pendapatan', 30, 52, 30, INK, 'left'); R(c, 26, 76, 468, 92, 16, BLUE, 5); label(c, 'Rp500.000', 260, 124, 38, '#fff');
    label(c, 'Biaya', 30, 222, 30, INK, 'left'); label(c, 'Laba', 490, 222, 30, '#1f6b45', 'right'); R(c, 26, 246, 322, 92, 16, RED, 5); label(c, 'Rp350.000', 187, 294, 34, '#fff'); R(c, 354, 246, 140, 92, 16, GREEN, 5); label(c, '150.000', 424, 294, 30, '#fff');
    L(c, [[26, 188], [26, 200], [494, 200], [494, 188]], 4, '#9a8052'); coins(c, 424, 410, 4); label(c, '500.000 − 350.000 = 150.000', 190, 392, 25, '#6b4528');
  };
  Q.empatBagian = (c) => {
    backdrop(c, '#e8e2f7');
    tile(c, 0, '#fffaf0', 'Gambaran usaha', (x, y) => { rice(c, x - 46, y + 52, 0.84); A.fish(c, x + 32, y + 26, 0.86, '#c4d2dc'); at(c, x + 34, y - 26, 0.62, () => A.cow(c, 0, 0, 1)); });
    tile(c, 1, '#fffaf0', 'Produksi', (x, y) => { A.fish(c, x - 56, y - 4, 0.66, '#c4d2dc'); arrow(c, x - 20, y - 4, x + 14, y - 4, GREEN, 9); pouch(c, x + 58, y + 44, 0.74, 'ABON'); });
    tile(c, 2, '#fffaf0', 'Pasar', (x, y) => shop(c, x, y + 44, 1.15, RED));
    tile(c, 3, '#fffaf0', 'Keuangan', (x, y) => { coins(c, x - 46, y + 38, 3); coins(c, x + 8, y + 38, 6); coins(c, x + 62, y + 38, 9); });
    [[40, 40], [288, 40], [40, 246], [288, 246]].forEach((p, i) => number(c, i + 1, p[0], p[1]));
  };
  Q.presentasi = (c) => {
    backdrop(c, '#2f8f63', '#247049'); S(c, 'M0 0L110 0C104 110 70 190 0 236ZM520 0L410 0C416 110 450 190 520 236Z', '#d23c3c', 5); bunting(c, -10, 8, 530, 8, 40, ['#ffc83d', '#fffaf0', '#35a6c9']);
    R(c, 214, 78, 204, 148, 10, '#fffaf0', 5); L(c, [[236, 200], [276, 168], [312, 180], [390, 110]], 7, GREEN); L(c, [[366, 108], [392, 108], [392, 134]], 7, GREEN); L(c, [[232, 96], [232, 206], [402, 206]], 4);
    R(c, -10, 300, 540, 150, 4, '#c98f55', 5); for (let x = 30; x < 520; x += 62) L(c, [[x, 304], [x - 12, 440]], 3, '#9a6433'); at(c, 142, 332, 2, () => A.person(c, A.LOOKS.pemain, { t: 1, lw: 2.2, wave: true, talk: 0.6 }));
    [['kolam', 60], ['sawah', 160], ['kandang', 260], ['pasar', 360], ['koperasi', 460]].forEach((p) => at(c, p[1], 512, 1.5, () => A.person(c, A.LOOKS[p[0]], { dir: 'up', t: 1, lw: 2.4, noShadow: true })));
  };

  /* ---------- Layar judul ---------- */
  A.titleBack = (c) => {
    c.lineJoin = c.lineCap = 'round';
    let g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, '#59bdf0'); g.addColorStop(0.7, '#c9efff'); g.addColorStop(1, '#fff1c9'); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
    c.save(); c.translate(1010, 150); for (let i = 0; i < 18; i++) { c.rotate(Math.PI / 9); c.fillStyle = 'rgba(255,244,190,.32)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1400); c.lineTo(90, -1400); c.fill(); } c.restore();
    E(c, 1010, 150, 66, 66, '#ffe27a', 5);
    S(c, 'M-20 420L150 236L250 330L420 160L600 372L720 284L900 420L1300 420L1300 520L-20 520Z', '#7fb6d6', 5, '#4d7f9e'); S(c, 'M420 160L376 212L408 206L424 226L446 204L470 216Z', '#fff', 4, '#4d7f9e');
    S(c, 'M-20 440C160 360 330 380 500 420C700 470 900 330 1300 390L1300 740L-20 740Z', '#8fd05c', 5);
    // Sawah berundak.
    [['M760 452C900 380 1080 372 1300 392L1300 432C1080 414 910 420 790 480Z', '#6cc94f'], ['M690 510C860 440 1080 426 1300 444L1300 492C1080 476 880 484 730 544Z', '#a6dc5a'], ['M640 574C820 500 1060 488 1300 506L1300 566C1060 548 850 552 690 612Z', '#6cc94f']].forEach((p) => S(c, p[0], p[1], 5));
    const r = A.random(3);
    [[800, 1290, 432, -20], [760, 1290, 494, -22], [720, 1290, 562, -26]].forEach((q) => { for (let x = q[0]; x < q[1]; x += 26) { const y = q[2] + (1290 - x) * 0.055 + Math.sin(x / 90) * 4 + q[3] * 0.3; L(c, [[x - 8, y - 15], [x, y], [x + 1, y - 22], [x + 3, y], [x + 11, y - 14]], 3.4, r() < 0.5 ? '#3f9f3e' : '#2f8a3a'); E(c, x + 1, y - 23, 3, 5, '#ffd152'); } });
    at(c, 668, 500, 0.86, () => A.building.balai(c, true, M.DATA.lokasi.balai.nama.toUpperCase()));
    [[430, 500, 1.15], [1240, 470, 1.2], [900, 470, 0.92]].forEach((p) => at(c, p[0], p[1], p[2], () => A.tree.kelapa(c)));
    at(c, 60, 470, 1.15, () => A.tree.mangga(c, true)); at(c, 190, 452, 0.9, () => A.tree.mangga(c)); at(c, 340, 470, 1, () => A.tree.pisang(c));
    S(c, 'M-20 560C200 500 420 520 640 560C880 604 1080 590 1300 566L1300 740L-20 740Z', '#9bd663', 5);
    S(c, 'M620 508C640 560 560 620 470 740L960 740C860 640 740 580 716 508Z', '#edd09b', 5, '#c79c61');
    for (let i = 0; i < 130; i++) { const x = r() * 1280, y = 600 + r() * 116; if (Math.abs(x - 700) < 230) continue; L(c, [[x - 6, y - 9], [x - 1, y], [x + 1, y - 13], [x + 3, y], [x + 8, y - 8]], 3, '#6db544'); }
    [[84, 690, '#ff7a8a'], [420, 700, '#ffd152'], [1236, 712, '#ffffff']].forEach((p) => at(c, p[0], p[1], 1.5, () => A.tree.semak(c, p[2])));
  };
  // Warga berbaris, pemain di depan. "t" menggerakkan napas dan lambaian.
  A.titleCast = (c, t) => {
    [['klinik', 566, 566, 1.35], ['pasar', 690, 562, 1.35], ['produksi', 806, 566, 1.35], ['panggung', 1050, 566, 1.35], ['koperasi', 1144, 562, 1.35], ['keuangan', 1240, 566, 1.35],
      ['kolam', 632, 664, 1.8], ['sawah', 762, 690, 1.85], ['kandang', 1096, 676, 1.8], ['balai', 1206, 672, 1.8]].forEach((p, i) =>
      at(c, p[1], p[2], p[3], () => A.person(c, A.LOOKS[p[0]], { t: t + i * 0.7, seed: i, lw: 2.4 })));
    at(c, 950, 704, 3.1, () => A.person(c, A.LOOKS.pemain, { t, lw: 2, wave: true }));
  };
  A.titleLogo = (c, x, y, s) => at(c, x, y, s, () => {
    const text = (t, tx, ty, size, fill) => { c.font = A.FONT(size); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = size * 0.24; c.strokeStyle = INK; c.strokeText(t, tx, ty + size * 0.05); c.lineWidth = size * 0.1; c.strokeStyle = '#fff'; c.strokeText(t, tx, ty); c.fillStyle = fill; c.fillText(t, tx, ty); };
    const words = M.DATA.judul.split(' ');
    const last = words.pop();
    c.rotate(-0.035);
    text(words.join(' '), 0, 0, 84, GREEN);
    c.font = A.FONT(108);
    const size = Math.min(108, 108 * 590 / c.measureText(last).width);
    text(last, 0, size * 0.9, size, '#f0843c');
    c.font = A.FONT(30);
    const w = c.measureText(M.DATA.subjudul).width + 44;
    R(c, 2, size * 0.9 + 26, w, 50, 14, GOLD, 4); label(c, M.DATA.subjudul, 2 + w / 2, size * 0.9 + 53, 30);
  });
  A.cloud = (c, x, y, s) => at(c, x, y, s, () => { [[-34, 4, 24], [34, 4, 22], [0, -8, 34]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.8, null, 7, '#8fc4dd')); [[-34, 4, 24], [34, 4, 22], [0, -8, 34]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.8, '#fff')); });
})(window.Misi);
