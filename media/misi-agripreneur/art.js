// Semua gambar dibuat dengan kode (Canvas 2D), jadi tidak ada berkas gambar yang perlu dimuat.
window.Misi = window.Misi || {};
(function (M) {
  'use strict';
  const A = M.art = {};
  const TAU = Math.PI * 2;
  const INK = A.INK = '#3a2a1e';
  const paths = new Map();

  // Bentuk tetap ditulis sebagai path SVG dan disimpan supaya tidak dibuat ulang tiap bingkai.
  function S(c, d, fill, lw, ink) {
    let p = paths.get(d);
    if (!p) paths.set(d, p = new Path2D(d));
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.stroke(p); }
  }
  function paint(c, fill, lw, ink) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.stroke(); }
  }
  function E(c, x, y, rx, ry, fill, lw, ink, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); paint(c, fill, lw, ink); }
  function R(c, x, y, w, h, r, fill, lw, ink) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    paint(c, fill, lw, ink);
  }
  function L(c, pts, lw, ink) {
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    paint(c, null, lw, ink);
  }
  function limb(c, x1, y1, x2, y2, w, color, lw) {
    L(c, [[x1, y1], [x2, y2]], w + lw, INK);
    L(c, [[x1, y1], [x2, y2]], w - lw, color);
  }
  Object.assign(A, { S, E, R, L, limb, paint });

  // Acak tetap: susunan rumput dan pohon sama setiap kali game dibuka.
  A.random = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- Tokoh ---------- */
  A.LOOKS = {
    pemain: { skin: '#e9b188', hair: 'short', hairColor: '#2b1c17', hat: 'cap', hatColor: '#2f9e5b', top: 'vest', color: '#ffffff', second: '#2f9e5b', pants: '#7b8794', bag: '#f0843c' },
    balai: { skin: '#c78a5c', hair: 'short', hairColor: '#e9e4da', hat: 'udeng', hatColor: '#7a3fa0', top: 'sash', color: '#fff6df', second: '#ffc83d', skirt: '#5b3a77', moustache: '#e9e4da' },
    kolam: { skin: '#d99f69', hair: 'bun', hairColor: '#2b1c17', top: 'kebaya', color: '#1fa59b', second: '#ffe9a8', skirt: '#8a5a36' },
    sawah: { skin: '#a96b42', hair: 'short', hairColor: '#4a4540', hat: 'caping', hatColor: '#ecc873', top: 'towel', color: '#5f8fb8', second: '#f7f3e8', pants: '#4b4f5c', moustache: '#4a4540' },
    kandang: { skin: '#b97a4b', hair: 'curly', hairColor: '#241813', top: 'overall', color: '#d9503a', second: '#3f5f8f', pants: '#3f5f8f', beard: '#241813' },
    produksi: { skin: '#e2ab7c', hair: 'none', hairColor: '#2b1c17', hat: 'cook', hatColor: '#ffffff', top: 'apron', color: '#ef7f9b', second: '#ffffff', pants: '#5a5f73' },
    pasar: { skin: '#d79b6c', hair: 'hijab', hairColor: '#b8407c', top: 'dress', color: '#f6a93b', second: '#ffe1a0', skirt: '#f6a93b' },
    klinik: { skin: '#e0a97c', hair: 'hijab', hairColor: '#8fd0e8', top: 'blazer', color: '#2f5288', second: '#ffffff', pants: '#2b3b57', glasses: true },
    koperasi: { skin: '#7d4c2e', hair: 'curly', hairColor: '#1d1410', top: 'batik', color: '#3a8a5a', second: '#f4d27a', pants: '#3d3a42' },
    keuangan: { skin: '#f4cba3', hair: 'bob', hairColor: '#1f1a22', top: 'cardigan', color: '#ffd152', second: '#ffffff', pants: '#40506e' },
    panggung: { skin: '#cf955f', hair: 'short', hairColor: '#221713', hat: 'peci', hatColor: '#26212b', top: 'batik', color: '#c2452d', second: '#ffd98a', pants: '#2f2a35', mic: true },
  };
  // Warga yang berjalan-jalan setelah desa mulai maju.
  A.WALKERS = [
    { skin: '#d8a070', hair: 'short', hairColor: '#2b1c17', top: 'shirt', color: '#ffffff', second: '#d8d8d8', pants: '#c23b35' },
    { skin: '#c98d60', hair: 'hijab', hairColor: '#6a55a8', top: 'dress', color: '#a894de', second: '#ffffff', skirt: '#a894de' },
    { skin: '#8d5a38', hair: 'curly', hairColor: '#1d1410', top: 'shirt', color: '#4fb3d9', second: '#ffffff', pants: '#4a5060' },
    { skin: '#f0c49a', hair: 'bob', hairColor: '#2a1d1a', top: 'shirt', color: '#ff8c69', second: '#ffffff', skirt: '#7a3f55' },
    { skin: '#b67a4c', hair: 'short', hairColor: '#8d8880', hat: 'caping', hatColor: '#e2bb66', top: 'shirt', color: '#79a85a', second: '#ffffff', pants: '#5a4a3c' },
  ];

  const HAIR_FRONT = {
    short: 'M-22 -66C-28 -84 -20 -97 0 -97C20 -97 28 -84 22 -66C21 -73 19 -78 15 -81C9 -77 1 -79 -4 -84C-8 -78 -14 -77 -18 -76C-20 -73 -21 -70 -22 -66Z',
    bun: 'M-21 -65C-26 -86 -15 -96 0 -96C15 -96 26 -86 21 -65C19 -77 9 -82 1 -87C-9 -82 -19 -77 -21 -65Z',
    bob: 'M-23 -55C-29 -84 -19 -97 0 -97C19 -97 29 -84 23 -55C20 -56 18 -60 18 -65L17 -77C6 -76 -4 -79 -8 -85C-10 -79 -14 -77 -17 -76L-18 -65C-18 -60 -20 -56 -23 -55Z',
  };
  const HAIR_BACK = 'M-22 -64C-28 -86 -18 -97 0 -97C18 -97 28 -86 22 -64C20 -54 11 -51 0 -51C-11 -51 -20 -54 -22 -64Z';
  const BOB_BACK = 'M-24 -60C-29 -86 -18 -97 0 -97C18 -97 29 -86 24 -60C24 -50 18 -46 0 -46C-18 -46 -24 -50 -24 -60Z';
  const HAIR_SIDE = {
    short: 'M17 -83C14 -95 2 -99 -8 -96C-22 -92 -26 -76 -20 -61C-17 -56 -12 -55 -10 -60C-10 -68 -6 -73 -1 -72C2 -76 8 -80 17 -83Z',
    bun: 'M17 -82C14 -95 2 -98 -8 -95C-21 -91 -25 -76 -20 -62C-17 -58 -12 -58 -10 -62C-6 -72 4 -78 17 -82Z',
    bob: 'M17 -82C15 -95 2 -99 -8 -96C-24 -91 -28 -70 -23 -48C-16 -45 -6 -46 -1 -50C3 -58 1 -66 2 -73C6 -76 12 -79 17 -82Z',
  };
  const HIJAB = 'M0 -98C-18 -98 -28 -86 -27 -68C-26 -55 -27 -47 -22 -40C-12 -33 12 -33 22 -40C27 -47 26 -55 27 -68C28 -86 18 -98 0 -98Z';
  const HIJAB_SIDE = 'M3 -98C-16 -99 -29 -86 -28 -67C-28 -54 -25 -43 -18 -38C-6 -33 9 -35 15 -42C17 -48 15 -52 13 -55C8 -60 4 -66 4 -72C4 -80 10 -86 18 -84C16 -93 10 -98 3 -98Z';
  const HATS = {
    cap: 'M-23 -76C-25 -97 -13 -104 0 -104C13 -104 25 -97 23 -76C13 -81 -13 -81 -23 -76Z',
    caping: 'M-41 -80C-27 -90 -12 -101 0 -115C12 -101 27 -90 41 -80C26 -73 -26 -73 -41 -80Z',
    udeng: 'M-24 -73C-27 -87 -20 -95 -8 -96C-1 -98 6 -106 16 -107C24 -105 27 -88 24 -73C13 -83 -13 -83 -24 -73Z',
    peci: 'M-21 -76L-19 -99C-10 -103 10 -103 19 -99L21 -76C11 -82 -11 -82 -21 -76Z',
    cook: 'M-22 -74C-31 -92 -18 -106 0 -105C18 -106 31 -92 22 -74C12 -81 -12 -81 -22 -74Z',
  };

  function curls(c, color, lw, spots) {
    spots.forEach((p) => E(c, p[0], p[1], p[2], p[2], null, lw * 2));
    spots.forEach((p) => E(c, p[0], p[1], p[2], p[2], color));
  }
  const CURLS_FRONT = [[-20, -72, 6], [-19, -82, 7.5], [-11, -91, 8], [0, -94, 8.5], [11, -91, 8], [19, -82, 7.5], [20, -72, 6], [-7, -86, 7], [7, -86, 7]];
  const CURLS_SIDE = [[-17, -62, 7], [-21, -73, 8], [-18, -84, 8], [-9, -92, 8.5], [2, -94, 8], [11, -89, 7.5], [-10, -76, 9], [0, -85, 8]];

  function hat(c, K, view, lw) {
    if (!K.hat) return;
    S(c, HATS[K.hat], K.hatColor, lw);
    if (K.hat === 'cap') {
      if (view === 'front') {
        S(c, 'M-20 -78C-14 -70 14 -70 20 -78C13 -85 -13 -85 -20 -78Z', '#23824a', lw);
        S(c, 'M-5 -89C-4 -96 3 -98 7 -97C7 -91 3 -87 -5 -89Z', '#ffc83d', lw * 0.6);
      } else if (view === 'side') {
        S(c, 'M15 -83C25 -85 35 -81 37 -75C31 -73 21 -74 14 -76Z', '#23824a', lw);
      }
    } else if (K.hat === 'caping') {
      S(c, 'M0 -113L-24 -78M0 -113L-8 -75M0 -113L9 -75M0 -113L25 -78', null, lw * 0.5, 'rgba(120,80,30,.55)');
    } else if (K.hat === 'udeng') {
      S(c, 'M-24 -77C-13 -87 13 -87 24 -77', null, lw * 0.9, '#ffc83d');
      if (view === 'front') S(c, 'M0 -84L-6 -93L-1 -91L2 -97L4 -90L8 -92Z', '#ffc83d', lw * 0.6);
    } else if (K.hat === 'cook') {
      S(c, 'M-22 -76C-12 -84 12 -84 22 -76', null, lw * 0.6, '#b9c4cf');
    }
  }

  function face(c, K, o, lw) {
    const t = o.t || 0;
    const blink = (t + (o.seed || 0)) % 3.4 < 0.13;
    const ey = -68;
    [-8.5, 8.5].forEach((x) => {
      if (blink) return L(c, [[x - 3.5, ey + 1], [x + 3.5, ey + 1]], lw * 0.8);
      E(c, x, ey, 3.3, 4.6, INK);
      E(c, x + 1.1, ey - 1.7, 1.3, 1.5, '#fff');
    });
    E(c, -14, -61, 3.6, 2.3, 'rgba(232,96,80,.38)');
    E(c, 14, -61, 3.6, 2.3, 'rgba(232,96,80,.38)');
    if (K.hair !== 'hijab' && !(K.hat === 'caping')) S(c, 'M-13 -76Q-9 -79 -5 -76.5M5 -76.5Q9 -79 13 -76', null, lw * 0.65, K.hairColor === '#e9e4da' ? '#b9b0a2' : INK);
    if (K.beard) S(c, 'M-20 -66C-20 -52 -10 -48 0 -48C10 -48 20 -52 20 -66C15 -60 10 -62 5 -62L-5 -62C-10 -62 -15 -60 -20 -66Z', K.beard, lw * 0.6);
    const talk = o.talk || 0;
    if (talk > 0.12) E(c, 0, -57.5, 4.4, 1.2 + 3.4 * talk, '#8c2f2a', lw * 0.6);
    else S(c, 'M-5.5 -59.5Q0 -54.5 5.5 -59.5', null, lw * 0.75, K.beard ? '#f3d9c4' : INK);
    if (K.moustache) S(c, 'M0 -63C-4 -66 -10 -64 -12 -59.5C-7 -60.5 -3 -60.5 0 -61.5C3 -60.5 7 -60.5 12 -59.5C10 -64 4 -66 0 -63Z', K.moustache, lw * 0.45);
    else S(c, 'M-1.4 -64Q0 -62.8 1.4 -64', null, lw * 0.6, 'rgba(90,45,25,.6)');
    if (K.glasses) {
      E(c, -8.5, ey, 7, 6.6, 'rgba(255,255,255,.25)', lw * 0.6);
      E(c, 8.5, ey, 7, 6.6, 'rgba(255,255,255,.25)', lw * 0.6);
      L(c, [[-1.5, ey - 1], [1.5, ey - 1]], lw * 0.6);
    }
  }

  function headFront(c, K, o, lw) {
    if (K.hair === 'hijab') {
      S(c, HIJAB, K.hairColor, lw);
      S(c, 'M-15 -52C-6 -44 8 -44 17 -50M-10 -40C-2 -42 6 -43 12 -47', null, lw * 0.5, 'rgba(40,20,40,.35)');
      E(c, 0, -68, 17, 16.5, K.skin, lw * 0.8);
      face(c, K, o, lw);
      return;
    }
    if (K.hair === 'bun') E(c, 0, -99, 9, 8, K.hairColor, lw);
    if (K.hair === 'bob') S(c, BOB_BACK, K.hairColor, lw);
    E(c, -21, -67, 4.6, 5.4, K.skin, lw);
    E(c, 21, -67, 4.6, 5.4, K.skin, lw);
    E(c, 0, -70, 21.5, 20, K.skin, lw);
    face(c, K, o, lw);
    if (K.hair === 'curly') curls(c, K.hairColor, lw * 0.5, CURLS_FRONT);
    else if (HAIR_FRONT[K.hair] && K.hat !== 'cook') S(c, HAIR_FRONT[K.hair], K.hairColor, lw);
    if (K.hair === 'bun') { E(c, 15, -90, 3.4, 3.4, '#ff7a8a', lw * 0.6); E(c, 15, -90, 1.2, 1.2, '#ffe27a'); }
    hat(c, K, 'front', lw);
  }

  function headBack(c, K, lw) {
    if (K.hair === 'hijab') {
      S(c, HIJAB, K.hairColor, lw);
      S(c, 'M-12 -92C-18 -74 -17 -56 -10 -42M10 -92C17 -76 17 -58 12 -42', null, lw * 0.5, 'rgba(40,20,40,.3)');
      return;
    }
    E(c, -21, -67, 4.6, 5.4, K.skin, lw);
    E(c, 21, -67, 4.6, 5.4, K.skin, lw);
    if (K.hair === 'curly') curls(c, K.hairColor, lw * 0.5, CURLS_FRONT.concat([[-14, -62, 9], [0, -60, 10], [14, -62, 9], [0, -74, 14]]));
    else S(c, K.hair === 'bob' ? BOB_BACK : HAIR_BACK, K.hairColor, lw);
    if (K.hair === 'bun') E(c, 0, -93, 10, 9, K.hairColor, lw);
    hat(c, K, 'back', lw);
  }

  function headSide(c, K, o, lw) {
    const blink = ((o.t || 0) + (o.seed || 0)) % 3.4 < 0.13;
    if (K.hair !== 'hijab' && K.hair === 'bun') E(c, -17, -94, 9, 8.5, K.hairColor, lw);
    E(c, 22, -65, 3, 2.6, K.skin, lw);
    E(c, 1, -70, 20.5, 20, K.skin, lw);
    if (blink) L(c, [[9, -67], [15, -67]], lw * 0.8);
    else { E(c, 12, -68, 3, 4.6, INK); E(c, 13, -69.7, 1.2, 1.4, '#fff'); }
    E(c, 8, -60.5, 3.4, 2.2, 'rgba(232,96,80,.38)');
    if (K.beard) S(c, 'M-10 -62C-8 -50 4 -47 12 -50C17 -52 19 -56 19 -59C14 -58 10 -62 4 -61C-2 -60 -6 -60 -10 -62Z', K.beard, lw * 0.6);
    S(c, 'M12 -58.5Q16 -56 18.5 -59.5', null, lw * 0.75, K.beard ? '#f3d9c4' : INK);
    if (K.moustache) S(c, 'M21 -62C16 -65 10 -63 8 -58.5C13 -59 18 -59 21 -62Z', K.moustache, lw * 0.45);
    if (K.hair === 'hijab') { S(c, HIJAB_SIDE, K.hairColor, lw); return; }
    if (K.hair === 'curly') curls(c, K.hairColor, lw * 0.5, CURLS_SIDE);
    else if (HAIR_SIDE[K.hair] && K.hat !== 'cook') S(c, HAIR_SIDE[K.hair], K.hairColor, lw);
    if (K.hair !== 'bob') E(c, -4, -66, 4, 5.2, K.skin, lw * 0.9);
    hat(c, K, 'side', lw);
  }

  const BODY = 'M-11 -53C-16 -52 -18 -48 -18 -43L-18 -21C-18 -18 -16 -16 -13 -16L13 -16C16 -16 18 -18 18 -21L18 -43C18 -48 16 -52 11 -53Z';
  const BODY_SIDE = 'M-8 -53C-13 -51 -14 -46 -14 -40L-13 -20C-13 -17 -11 -16 -8 -16L9 -16C12 -16 13 -17 13 -20L14 -40C14 -47 12 -52 7 -53Z';
  const SKIRT = 'M-15 -34L15 -34L20 -6C12 -2 -12 -2 -20 -6Z';
  const SKIRT_SIDE = 'M-11 -34L11 -34L16 -6C9 -2 -10 -2 -16 -6Z';

  function clothes(c, K, view, lw) {
    const side = view === 'side';
    const back = view === 'back';
    S(c, side ? BODY_SIDE : BODY, K.color, lw);
    c.save();
    let clip = paths.get(side ? BODY_SIDE : BODY);
    c.clip(clip);
    if (K.top === 'vest') {
      if (side) S(c, 'M-20 -60L6 -60L6 -10L-20 -10Z', K.second, lw * 0.7);
      else if (back) S(c, 'M-20 -60L20 -60L20 -10L-20 -10Z', K.second);
      else {
        S(c, 'M-20 -60L-8 -60L-5 -36L-6 -10L-20 -10ZM20 -60L8 -60L5 -36L6 -10L20 -10Z', K.second, lw * 0.7);
        S(c, 'M-16 -28L-9 -28M9 -28L16 -28', null, lw * 0.6, '#1f6b45');
        S(c, 'M0 -50L-3 -34L0 -28L3 -34Z', '#7b8794', lw * 0.5);
      }
    } else if (K.top === 'sash') {
      S(c, 'M-20 -30L20 -30L20 -22L-20 -22Z', K.second, lw * 0.6);
      if (!back) S(c, 'M-20 -58L4 -32L12 -32L-8 -60Z', K.second, lw * 0.5);
    } else if (K.top === 'kebaya') {
      if (!back && !side) { S(c, 'M-7 -56L0 -40L7 -56Z', K.skin, lw * 0.6); S(c, 'M-7 -56L0 -40L7 -56M0 -40L0 -14', null, lw * 0.9, K.second); }
      S(c, 'M-20 -20Q-15 -16 -10 -20Q-5 -16 0 -20Q5 -16 10 -20Q15 -16 20 -20', null, lw * 0.8, K.second);
    } else if (K.top === 'overall') {
      S(c, back ? 'M-20 -34L20 -34L20 -10L-20 -10Z' : 'M-10 -44L10 -44L12 -34L20 -34L20 -10L-20 -10L-20 -34L-12 -34Z', K.second, lw * 0.7);
      S(c, 'M-10 -44L-12 -60M10 -44L12 -60', null, lw * 1.6, K.second);
      if (!back) { E(c, -9, -41, 1.8, 1.8, '#ffc83d'); E(c, 9, -41, 1.8, 1.8, '#ffc83d'); }
    } else if (K.top === 'apron') {
      if (back) S(c, 'M-20 -30L20 -30M-4 -30L-7 -18M4 -30L7 -18', null, lw * 1.1, K.second);
      else S(c, 'M-10 -46L10 -46L13 -34L16 -34L16 -10L-16 -10L-16 -34L-13 -34ZM-10 -46L-8 -58M10 -46L8 -58', K.second, lw * 0.7);
    } else if (K.top === 'blazer') {
      if (!back && !side) { S(c, 'M-8 -58L0 -30L8 -58Z', K.second, lw * 0.6); S(c, 'M0 -30L0 -14', null, lw * 0.6); E(c, 3.4, -25, 1.3, 1.3, '#ffc83d'); }
    } else if (K.top === 'cardigan') {
      if (!back) S(c, 'M-6 -58L-4 -14L4 -14L6 -58Z', K.second, lw * 0.6);
    } else if (K.top === 'batik') {
      for (let y = -50; y < -14; y += 9) for (let x = -16; x < 20; x += 9) E(c, x + ((y / 9) & 1 ? 4.5 : 0), y, 1.9, 2.8, K.second, 0, 0, 0.7);
      if (!back) S(c, 'M0 -53L0 -14', null, lw * 0.5);
    } else if (K.top === 'dress') {
      S(c, 'M-20 -31L20 -31', null, lw * 1.2, K.second);
    } else if (K.top === 'towel') {
      S(c, side ? 'M-6 -58L4 -58L5 -30L-3 -30Z' : 'M-17 -58L-8 -58L-6 -26L-14 -26Z', K.second, lw * 0.6);
      if (!back && !side) S(c, 'M2 -50L2 -18', null, lw * 0.5);
    } else if (!back && !side) {
      S(c, 'M0 -50L0 -18', null, lw * 0.5);
    }
    c.restore();
    if (!back && ['vest', 'shirt', 'sash', 'overall', 'batik', 'towel'].includes(K.top)) {
      if (side) S(c, 'M2 -54L11 -53L8 -46Z', K.top === 'vest' ? '#fff' : K.color, lw * 0.6);
      else S(c, 'M-9 -54L0 -51L-5 -44ZM9 -54L0 -51L5 -44Z', K.top === 'vest' ? '#fff' : K.color, lw * 0.6);
    }
    if (K.top === 'vest' || K.top === 'shirt') S(c, side ? BODY_SIDE : BODY, null, lw);
  }

  // Titik (0,0) ada di antara kedua kaki; tinggi tokoh sekitar 100.
  A.person = (c, K, o) => {
    o = o || {};
    const lw = o.lw || 3;
    const dir = o.dir || 'down';
    const side = dir === 'left' || dir === 'right';
    const back = dir === 'up';
    const view = side ? 'side' : back ? 'back' : 'front';
    const go = o.moving ? Math.sin(o.step) : 0;
    const bob = o.moving ? -Math.abs(Math.cos(o.step)) * 2.4 : Math.sin((o.t || 0) * 2.2 + (o.seed || 0)) * 0.7;
    const sleeve = K.top === 'vest' ? '#ffffff' : K.color;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    if (!o.noShadow) E(c, 0, 0, 23, 8, 'rgba(40,50,20,.24)');
    if (dir === 'left') c.scale(-1, 1);

    const leg = (x, y, tilt) => {
      const color = K.skirt ? K.skin : K.pants;
      limb(c, x, -22, x + tilt, -7 + y, 11, color, lw);
      E(c, x + tilt + (side ? 3 : 0), -3.5 + y, side ? 7.5 : 6.2, 4.4, '#5a3d2b', lw);
    };
    if (side) { leg(-1, go < 0 ? go * 3 : 0, -go * 9); leg(1, go > 0 ? -go * 3 : 0, go * 9); }
    else { leg(-8, go > 0 ? -go * 6 : 0, 0); leg(8, go < 0 ? go * 6 : 0, 0); }

    c.translate(0, bob);
    if (K.bag && side) R(c, -25, -50, 15, 28, 6, K.bag, lw);
    if (side) limb(c, 0, -45, go * 10 + 1, -26, 9, sleeve, lw);
    if (K.skirt) {
      S(c, side ? SKIRT_SIDE : SKIRT, K.skirt, lw);
      S(c, side ? 'M-14 -13C-6 -10 6 -10 14 -13' : 'M-18 -13C-10 -9 10 -9 18 -13', null, lw * 0.7, 'rgba(255,230,170,.75)');
    }
    clothes(c, K, view, lw);
    if (K.bag && back) { R(c, -14, -51, 28, 31, 8, K.bag, lw); R(c, -9, -36, 18, 12, 4, '#ffab62', lw * 0.8); }
    if (K.bag && !side && !back) S(c, 'M-10 -53C-13 -46 -13 -38 -12 -31M10 -53C13 -46 13 -38 12 -31', null, lw * 1.4, K.bag);

    if (side) {
      const x = -go * 12;
      limb(c, -1, -46, x, -27, 9.5, sleeve, lw);
      E(c, x, -24.5, 4.6, 4.6, K.skin, lw * 0.9);
    } else {
      const wave = o.wave ? Math.sin((o.t || 0) * 7) * 3 : 0;
      limb(c, -18, -46, -22 - go, -29 + go * 3, 9.5, sleeve, lw);
      E(c, -22 - go, -26 + go * 3, 4.7, 4.7, K.skin, lw * 0.9);
      if (o.wave) { limb(c, 18, -46, 30 + wave, -60, 9.5, sleeve, lw); E(c, 31 + wave, -64, 5, 5, K.skin, lw * 0.9); }
      else if (K.mic && !back) {
        limb(c, 18, -46, 23, -36, 9.5, sleeve, lw); limb(c, 23, -36, 16, -42, 8.5, sleeve, lw);
      } else { limb(c, 18, -46, 22 - go, -29 - go * 3, 9.5, sleeve, lw); E(c, 22 - go, -26 - go * 3, 4.7, 4.7, K.skin, lw * 0.9); }
    }
    if (side) headSide(c, K, o, lw); else if (back) headBack(c, K, lw); else headFront(c, K, o, lw);
    if (K.mic && !side && !back) { L(c, [[17, -40], [12, -49]], lw * 2); E(c, 11, -51.5, 4.4, 4.4, '#d5d9e0', lw * 0.8); E(c, 15.5, -42, 4.6, 4.6, K.skin, lw * 0.9); }
    c.restore();
  };

  /* ---------- Bangunan, pohon, dan benda ---------- */
  const FONT = (size) => '800 ' + size + 'px "Baloo 2", "Nunito", sans-serif';
  A.FONT = FONT;

  function label(c, text, x, y, size, color, align) {
    c.font = FONT(size); c.textAlign = align || 'center'; c.textBaseline = 'middle';
    c.fillStyle = color || INK; c.fillText(text, x, y);
  }
  function board(c, x, y, text, size, fill, color) {
    size = size || 22;
    c.font = FONT(size);
    const w = c.measureText(text).width + size * 1.7;
    const h = size * 1.75;
    R(c, x - w / 2, y - h / 2, w, h, 9, fill || '#a56c3a', 4);
    R(c, x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 5, null, 2, 'rgba(255,236,190,.55)');
    label(c, text, x, y + size * 0.09, size, color || '#fff6dc');
    return w;
  }
  A.board = board;
  A.label = label;

  function roof(c, cx, y, w, h, inset, color, dark, thatch) {
    const shape = () => {
      c.beginPath();
      c.moveTo(cx - w / 2, y);
      c.quadraticCurveTo(cx - w / 2 + inset * 0.62, y - h * 0.32, cx - w / 2 + inset, y - h);
      c.lineTo(cx + w / 2 - inset, y - h);
      c.quadraticCurveTo(cx + w / 2 - inset * 0.62, y - h * 0.32, cx + w / 2, y);
      c.closePath();
    };
    shape(); paint(c, color);
    c.save(); shape(); c.clip();
    c.strokeStyle = dark; c.lineWidth = 2.5;
    if (thatch) {
      const rnd = A.random(w);
      for (let i = 0; i < w * 0.9; i++) {
        const px = cx - w / 2 + rnd() * w, py = y - rnd() * h, len = 10 + rnd() * 16;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + (px - cx) * 0.05, py + len); c.stroke();
      }
    } else {
      for (let row = 0, yy = y - h + 12; yy < y + 10; yy += 15, row++) {
        for (let x = cx - w / 2 - 20 + (row % 2) * 11; x < cx + w / 2 + 20; x += 22) { c.beginPath(); c.arc(x, yy - 6, 11, 0.15, Math.PI - 0.15); c.stroke(); }
      }
    }
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(cx - w / 2, y - h, w * 0.36, h);
    c.fillStyle = 'rgba(70,20,10,.12)'; c.fillRect(cx + w * 0.2, y - h, w, h);
    c.restore();
    shape(); paint(c, null, 4);
    R(c, cx - w / 2 + inset - 9, y - h - 7, w - 2 * inset + 18, 14, 7, dark, 4);
    R(c, cx - w / 2 - 7, y - 5, w + 14, 13, 6, dark, 4);
  }
  function windowBox(c, x, y, w, h, open) {
    R(c, x, y, w, h, 5, open ? '#bfe9f7' : '#8a6a4a', 4);
    if (open) {

      c.save(); R(c, x, y, w, h, 5); c.clip(); c.fillStyle = 'rgba(255,255,255,.65)';
      c.beginPath(); c.moveTo(x + w * 0.15, y + h); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 0.7, y); c.lineTo(x + w * 0.35, y + h); c.fill(); c.restore();
      L(c, [[x + w / 2, y], [x + w / 2, y + h]], 3.5);
    } else for (let i = 1; i < 4; i++) L(c, [[x + 4, y + h * i / 4], [x + w - 4, y + h * i / 4]], 2.5, '#5f4530');
    R(c, x - 5, y + h - 2, w + 10, 9, 4, '#c98f55', 3.5);
  }
  function door(c, x, y, w, h, color, open) {
    R(c, x, y, w, h, 6, open ? '#5a3a26' : color, 4);
    if (!open) { L(c, [[x + w / 2, y + 3], [x + w / 2, y + h - 2]], 3); E(c, x + w / 2 - 8, y + h * 0.55, 3, 3, '#ffd152', 2); E(c, x + w / 2 + 8, y + h * 0.55, 3, 3, '#ffd152', 2); }
  }
  function pot(c, x, y, flower) {

    c.save(); c.translate(x, y);
    [-0.7, -0.25, 0.25, 0.7].forEach((a) => E(c, Math.sin(a) * 15, -26 - Math.cos(a) * 10, 7, 12, '#4faa4d', 3, INK, a));
    if (flower) [[-10, -40], [2, -46], [12, -38]].forEach((p) => { E(c, p[0], p[1], 5.5, 5.5, flower, 2.5); E(c, p[0], p[1], 1.8, 1.8, '#fff2a8'); });
    S(c, 'M-13 -22L13 -22L9 0L-9 0Z', '#cf6a40', 3.5); R(c, -15, -26, 30, 8, 3, '#e07f52', 3.5);
    c.restore();
  }
  function crate(c, x, y, fill) {
    R(c, x - 26, y - 28, 52, 28, 4, '#c98f55', 3.5);
    L(c, [[x - 24, y - 14], [x + 24, y - 14]], 2.5);
    (fill || []).forEach((f, i) => E(c, x - 18 + i * 12, y - 32 - (i % 2) * 4, 8, 8, f, 3));
    if (fill) R(c, x - 26, y - 26, 52, 26, 4, '#c98f55', 3.5), L(c, [[x - 24, y - 13], [x + 24, y - 13]], 2.5);
  }
  function sack(c, x, y, color, text) {
    c.save(); c.translate(x, y);
    S(c, 'M-20 0C-26 -14 -24 -32 -14 -40L14 -40C24 -32 26 -14 20 0Z', color, 3.5);
    S(c, 'M-14 -40L-18 -50L-6 -46L0 -51L7 -46L18 -50L14 -40Z', color, 3.5);
    S(c, 'M-15 -39L15 -39', null, 4, '#c23b35');
    if (text) label(c, text, 0, -18, 11);
    c.restore();
  }
  function jar(c, x, y, h, color, lid) {
    R(c, x - h * 0.32, y - h, h * 0.64, h, h * 0.16, '#eef7fa', 3);
    R(c, x - h * 0.25, y - h * 0.72, h * 0.5, h * 0.62, h * 0.1, color);
    R(c, x - h * 0.3, y - h * 1.14, h * 0.6, h * 0.24, 3, lid || '#d8572f', 3);
  }
  function bunting(c, x1, y1, x2, y2, sag, colors) {
    const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag];
    const n = Math.max(4, Math.round(Math.abs(x2 - x1) / 26));
    const line = []; for (let i = 0; i <= n; i++) line.push(at(i / n));
    L(c, line, 3);
    for (let i = 0; i < n; i++) {
      const a = at((i + 0.12) / n), b = at((i + 0.88) / n), m = at((i + 0.5) / n);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(m[0], m[1] + 20); c.closePath(); paint(c, colors[i % colors.length], 2.6);
    }
  }
  const PARTY = ['#ffc83d', '#e5533d', '#35a6c9', '#58b957', '#ffffff'];
  A.props = { pot, crate, sack, jar, bunting, roof, windowBox, door };

  const B = A.building = {};
  // Setiap bangunan: (kanvas, sudah maju?, papan nama). Titik (0,0) di tengah garis tanah depan.
  B.balai = (c, done, name) => {
    R(c, -212, -24, 424, 28, 6, '#dccdb2', 4);
    R(c, -176, -156, 352, 134, 4, '#fff2d6', 4);
    c.fillStyle = 'rgba(80,40,10,.16)'; c.fillRect(-174, -154, 348, 26);
    [-134, 72].forEach((x) => windowBox(c, x, -112, 62, 56, true));
    door(c, -42, -118, 84, 96, '#b06a35', false);
    if (done) { R(c, -42, -118, 84, 96, 6, '#ffe08a', 4); R(c, -42, -118, 18, 96, 4, '#b06a35', 4); R(c, 24, -118, 18, 96, 4, '#b06a35', 4); R(c, -14, -62, 28, 40, 3, '#cd955c', 3); }
    [-196, -100, 100, 196].forEach((x) => { R(c, x - 9, -156, 18, 136, 4, '#b9793f', 4); R(c, x - 13, -34, 26, 14, 4, '#8f5a2c', 4); R(c, x - 12, -160, 24, 12, 4, '#8f5a2c', 4); });
    roof(c, 0, -150, 488, 84, 96, '#dd6b3f', '#a9431f');
    R(c, -118, -256, 236, 26, 4, '#b9793f', 4);
    roof(c, 0, -250, 268, 92, 84, '#e87a4a', '#a9431f');
    S(c, 'M-12 -346L-9 -358C-16 -366 -8 -376 0 -388C8 -376 16 -366 9 -358L12 -346Z', '#ffc83d', 3.5);
    board(c, 0, -146, name, 25);
    R(c, -62, -14, 124, 18, 5, '#efe2c8', 4); R(c, -76, -4, 152, 14, 5, '#dccdb2', 4);
    if (done) { bunting(c, -196, -142, -92, -142, 16, PARTY); bunting(c, 92, -142, 196, -142, 16, PARTY); }
    pot(c, -150, 6, done && '#ff7a8a'); pot(c, 150, 6, done && '#ffd152');
  };
  B.produksi = (c, done, name) => {
    R(c, 78, -286, 40, 92, 4, '#b8624a', 4); R(c, 72, -294, 52, 14, 4, '#96483a', 4);
    [[84, -262], [98, -244], [84, -226]].forEach((p) => L(c, [p, [p[0] + 14, p[1]]], 2.5, '#96483a'));
    R(c, -164, -142, 328, 144, 4, '#fff0cf', 4);
    c.save(); R(c, -164, -42, 328, 44, 4); c.clip(); c.fillStyle = '#dc8f63'; c.fillRect(-164, -42, 328, 44);
    for (let r = 0; r < 3; r++) for (let x = -176 + (r % 2) * 17; x < 170; x += 34) R(c, x, -42 + r * 15, 34, 15, 1, null, 2, '#b06541');
    c.restore(); R(c, -164, -142, 328, 144, 4, null, 4);
    R(c, -142, -112, 168, 64, 5, done ? '#7a4d2e' : '#8a6a4a', 4);
    if (done) {
      L(c, [[-140, -78], [24, -78]], 4, '#c98f55');
      [-124, -100, -76, -52, -28, -4, 14].forEach((x, i) => jar(c, x, -80, 22, ['#e8a04a', '#d9743a', '#f2c55c'][i % 3], ['#d8572f', '#2f9e5b', '#2b7fa8'][i % 3]));
      [-118, -84, -50, -16].forEach((x) => { R(c, x - 13, -72, 26, 22, 4, '#fff6df', 3); R(c, x - 9, -66, 18, 9, 2, '#58b957'); });
    } else for (let i = 0; i < 5; i++) L(c, [[-138 + i * 33, -110], [-138 + i * 33, -50]], 3, '#5f4530');
    R(c, -150, -52, 184, 12, 4, '#c98f55', 4);
    door(c, 62, -106, 72, 106, '#3c8d5a', false);
    roof(c, 0, -138, 372, 74, 58, '#c9543c', '#8f3024');
    board(c, 0, -138, name, 23, '#2f7d4d');
    if (done) { crate(c, -122, 12, ['#f28a3c', '#ffd152', '#e5533d', '#f28a3c']); crate(c, -62, 14, ['#9ad062', '#58b957', '#9ad062', '#58b957']); pot(c, 152, 8, '#ff9f43'); }
    else crate(c, -122, 12);
  };
  B.pasar = (c, done, name) => {
    [-222, 222].forEach((x) => R(c, x - 7, -226, 14, 230, 5, '#a56c3a', 4));
    R(c, -236, -232, 472, 16, 7, '#8f5a2c', 4);
    board(c, 0, -226, name, 27, '#c2452d');
    const stall = (x, a, b, goods) => {
      R(c, x - 66, -122, 10, 124, 3, '#b9793f', 4); R(c, x + 56, -122, 10, 124, 3, '#b9793f', 4);
      R(c, x - 58, -112, 116, 66, 3, 'rgba(90,55,30,.55)');
      if (done) goods(x);
      R(c, x - 72, -52, 144, 54, 6, '#cd955c', 4); L(c, [[x - 68, -26], [x + 68, -26]], 3, '#9a6433');
      const w = 164, n = 6;
      for (let i = 0; i < n; i++) {
        const px = x - w / 2 + i * w / n;
        c.beginPath(); c.moveTo(px + (i - n / 2) * -2, -166); c.lineTo(px + w / n + (i + 1 - n / 2) * -2, -166); c.lineTo(px + w / n, -120);
        c.arc(px + w / n / 2, -120, w / n / 2, 0, Math.PI); c.closePath(); paint(c, i % 2 ? b : a, 3.5);
      }
    };
    const pile = (x, y, color, r) => [[-1, 0], [0, 0], [1, 0], [-0.5, -1], [0.5, -1], [0, -2]].forEach((p) => E(c, x + p[0] * r * 1.8, y + p[1] * r * 1.4, r, r, color, 2.5));
    stall(-150, '#e5533d', '#fff6df', (x) => { pile(x - 34, -58, '#f28a3c', 8); pile(x + 4, -58, '#e5533d', 8); pile(x + 40, -58, '#8ccf5a', 8); });
    stall(0, '#ffc83d', '#fff6df', (x) => { [-44, -18, 8, 34].forEach((d, i) => jar(c, x + d + 4, -52, 30, ['#d9743a', '#e8a04a'][i % 2], ['#d8572f', '#2f9e5b'][i % 2])); });
    stall(150, '#35a6c9', '#fff6df', (x) => { [-36, 0, 36].forEach((d) => A.fish(c, x + d, -62, 0.42, '#b9c7d1')); });
    if (done) { bunting(c, -222, -196, -76, -196, 12, PARTY); bunting(c, 76, -196, 222, -196, 12, PARTY); sack(c, -238, 10, '#f3e3bd', 'BERAS'); }
    else { crate(c, -238, 8); crate(c, 226, 10); }
  };
  B.klinik = (c, done, name) => {
    R(c, -152, -158, 304, 160, 6, '#eafaf6', 4);
    R(c, -152, -30, 304, 32, 6, '#bfe3dc', 4);
    R(c, -166, -196, 332, 46, 10, '#2aa198', 4); R(c, -166, -196, 332, 16, 8, '#46beb2', 4);
    [-122, 62].forEach((x) => windowBox(c, x, -118, 62, 62, true));
    R(c, -44, -122, 88, 122, 6, done ? '#fff0b8' : '#9cc7cf', 4); L(c, [[0, -120], [0, -2]], 3.5); E(c, -8, -58, 3, 7, '#fff', 2.5); E(c, 8, -58, 3, 7, '#fff', 2.5);
    R(c, -58, -14, 116, 18, 5, '#dccdb2', 4);
    E(c, 0, -224, 38, 38, '#fff6df', 4); R(c, -18, -216, 8, 12, 2, '#58b957', 2.5); R(c, -5, -226, 8, 22, 2, '#ffc83d', 2.5); R(c, 8, -238, 8, 34, 2, '#e5533d', 2.5);
    L(c, [[-20, -228], [-6, -238], [6, -246]], 4, '#2b7fa8');
    board(c, 0, -166, name, 24, '#1f7f78');
    pot(c, -96, 8, done && '#ff7a8a'); pot(c, 96, 8, done && '#ffd152');
    if (done) bunting(c, -150, -146, 150, -146, 12, PARTY);
  };
  B.koperasi = (c, done, name) => {
    R(c, -168, -148, 336, 150, 4, '#fff6e0', 4);
    R(c, -168, -34, 336, 36, 4, '#8fc3e0', 4);
    [-140, 78].forEach((x) => windowBox(c, x, -112, 62, 54, true));
    R(c, -50, -116, 100, 118, 6, done ? '#6b452b' : '#4f86b5', 4);
    if (done) { R(c, -44, -44, 88, 44, 4, '#cd955c', 4); sack(c, -20, -44, '#f3e3bd'); sack(c, 20, -44, '#e6f0d2'); } else { L(c, [[0, -114], [0, 0]], 3.5); }
    roof(c, 0, -142, 384, 80, 72, '#4c92cc', '#2a5f92');
    board(c, 0, -142, name, 26, '#235a8c');
    [-168, 168].forEach((x) => R(c, x - 8, -140, 16, 142, 4, '#fff', 4));
    if (done) { sack(c, -206, 8, '#f3e3bd', 'PUPUK'); sack(c, 206, 8, '#e6f0d2', 'PAKAN'); sack(c, 178, 16, '#f3e3bd', 'BENIH'); bunting(c, -160, -132, -58, -132, 12, PARTY); bunting(c, 58, -132, 160, -132, 12, PARTY); }
    else crate(c, 150, 12);
  };
  B.keuangan = (c, done, name) => {
    R(c, -136, -142, 272, 144, 4, '#ffeabf', 4);
    R(c, -108, -116, 132, 66, 5, done ? '#cfeef8' : '#8a6a4a', 4);
    if (done) { E(c, -42, -78, 17, 17, '#ffd152', 3.5); label(c, 'Rp', -42, -77, 16); [[-82, 1], [-82, 0], [0, 1], [0, 0], [0, 2]].forEach((p) => E(c, p[0], -58 - p[1] * 7, 13, 5, '#ffc83d', 2.6)); }
    else for (let i = 1; i < 4; i++) L(c, [[-104, -116 + i * 16], [20, -116 + i * 16]], 3, '#5f4530');
    R(c, -118, -54, 152, 14, 4, '#c98f55', 4);
    door(c, 56, -104, 56, 106, '#d8572f', false);
    roof(c, 0, -138, 316, 70, 56, '#f0b32e', '#b87a12');
    board(c, 0, -138, name, 21, '#8a4b1c');
    L(c, [[-168, 6], [-156, -84], [-144, 6]], 6, '#8f5a2c');
    R(c, -196, -96, 80, 62, 5, '#2f5d4a', 4);
    if (done) { L(c, [[-186, -44], [-170, -58], [-156, -54], [-128, -84]], 4, '#ffd152'); L(c, [[-138, -84], [-127, -85], [-126, -73]], 4, '#ffd152'); }
    else L(c, [[-186, -70], [-170, -60], [-156, -64], [-128, -46]], 4, '#e9e4da');
    pot(c, 140, 8, done && '#ff7a8a');
  };
  B.panggung = (c, done, name) => {
    [-176, 176].forEach((x) => { R(c, x - 8, -268, 16, 262, 4, '#7b8794', 4); for (let y = -256; y < -20; y += 26) L(c, [[x - 6, y], [x + 6, y + 18]], 2.5, '#4c5563'); });
    R(c, -190, -282, 380, 22, 6, '#7b8794', 4);
    R(c, -166, -252, 332, 200, 2, done ? '#2f8f63' : '#a9a294', 4);
    if (done) {
      c.save(); R(c, -166, -252, 332, 200, 2); c.clip();
      for (let i = 0; i < 12; i++) { c.save(); c.translate(0, -100); c.rotate(i * TAU / 12); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -340); c.lineTo(40, -340); c.fill(); c.restore(); }
      c.restore();
      S(c, 'M-166 -252L-104 -252C-108 -190 -128 -150 -166 -128ZM166 -252L104 -252C108 -190 128 -150 166 -128Z', '#d23c3c', 4);
      [[-120, '#ffd152'], [-60, '#fff'], [0, '#ffd152'], [60, '#fff'], [120, '#ffd152']].forEach((p) => { R(c, p[0] - 9, -262, 18, 14, 4, '#3b3f4a', 3); E(c, p[0], -246, 9, 6, p[1], 2.5); });
      label(c, M.DATA ? M.DATA.judul : '', 0, -166, 30, '#fff6dc');
    } else S(c, 'M-166 -252C-110 -226 -60 -240 0 -226C60 -240 110 -226 166 -252L166 -206C110 -186 60 -200 0 -186C-60 -200 -110 -186 -166 -206Z', '#8b8475', 3.5);
    R(c, -200, -58, 400, 60, 5, '#c98f55', 4); for (let x = -170; x < 200; x += 34) L(c, [[x, -40], [x, 0]], 2.6, '#9a6433');
    R(c, -208, -64, 416, 20, 6, '#e0ab6f', 4);
    [-34, 0].forEach((d, i) => R(c, 60 + i * 0 - i * 8, -34 + i * 16, 70 + i * 16, 18, 4, '#e0ab6f', 4));
    board(c, -70, -22, name, 23, '#8f3024');
    if (done) { [-186, 158].forEach((x) => { R(c, x - 2, -124, 40, 62, 5, '#33363f', 4); E(c, x + 18, -84, 12, 12, '#6b7280', 3); E(c, x + 18, -108, 7, 7, '#6b7280', 3); }); bunting(c, -176, -258, 176, -258, 26, PARTY); }
  };

  A.fish = (c, x, y, s, color, flip) => {
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    S(c, 'M-34 0L-58 -18C-52 -6 -52 6 -58 18Z', color, 5);
    S(c, 'M-20 -20C-6 -38 16 -36 24 -20Z', '#8fa3b0', 4.5);
    S(c, 'M-38 0C-24 -28 22 -32 44 -4C46 0 46 4 44 6C22 30 -24 26 -38 0Z', color, 5);
    S(c, 'M-18 -18C-14 -6 -14 8 -18 17M-4 -22C0 -8 0 10 -4 21M10 -22C14 -8 14 10 10 20', null, 4, 'rgba(70,90,105,.4)');
    S(c, 'M2 6C8 18 -4 24 -12 20Z', '#8fa3b0', 4);
    E(c, 30, -5, 5, 5.5, '#fff', 3); E(c, 31, -5, 2.4, 2.8, INK);
    c.restore();
  };
  A.cow = (c, x, y, t, flip) => {
    const nod = Math.sin(t * 1.3 + x) * 2.5;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.lineJoin = c.lineCap = 'round';
    E(c, 0, 0, 48, 10, 'rgba(40,50,20,.22)');
    [-26, -14, 16, 28].forEach((lx, i) => { limb(c, lx, -28, lx, -6, 10, i % 2 ? '#a8683c' : '#96592f', 3.5); R(c, lx - 6, -9, 12, 9, 3, '#4a3326', 3); });
    c.beginPath(); c.moveTo(-40, -52); c.quadraticCurveTo(-56, -46 + nod, -52, -24 + nod * 2); paint(c, null, 5); E(c, -52, -22 + nod * 2, 5, 7, '#4a3326', 3);
    S(c, 'M-42 -56C-40 -68 30 -70 38 -58C44 -44 42 -28 32 -24C10 -16 -22 -16 -36 -24C-46 -32 -46 -46 -42 -56Z', '#b8733f', 4);
    S(c, 'M-41 -54C-46 -44 -45 -32 -36 -25C-28 -30 -28 -48 -41 -54Z', '#fff2dc', 3);
    c.translate(42, -58 + nod); c.rotate(0.08);
    S(c, 'M-4 -18C-8 -30 0 -34 4 -28ZM16 -20C22 -30 30 -28 26 -20Z', '#f3e3bd', 3.5);
    E(c, -12, -12, 9, 5.5, '#b8733f', 3.5, INK, 0.5);
    S(c, 'M-10 -14C-6 -26 20 -26 24 -12C28 0 28 10 20 14C8 18 -2 14 -6 6Z', '#b8733f', 4);
    E(c, 17, 7, 11, 8, '#fff2dc', 3.5); E(c, 14, 6, 1.6, 2.2, INK); E(c, 21, 6, 1.6, 2.2, INK); E(c, 8, -9, 3, 4, INK); E(c, 9, -10.5, 1, 1.2, '#fff');
    c.restore();
  };
  A.chicken = (c, x, y, t, flip, color) => {
    const peck = Math.max(0, Math.sin(t * 1.7 + x)) > 0.72 ? 7 : 0;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.lineJoin = c.lineCap = 'round';
    E(c, 0, 0, 14, 4, 'rgba(40,50,20,.22)');
    L(c, [[-3, -8], [-3, 0]], 3, '#d98a2b'); L(c, [[4, -8], [4, 0]], 3, '#d98a2b');
    S(c, 'M-16 -22C-24 -30 -20 -36 -12 -30C-6 -24 2 -26 8 -26C14 -18 8 -6 -2 -6C-12 -6 -16 -14 -16 -22Z', color || '#fff', 3);
    c.translate(0, peck);
    S(c, 'M4 -36C2 -42 7 -43 8 -39C10 -44 15 -42 13 -36Z', '#e5533d', 2.5);
    E(c, 9, -31, 7, 7.5, color || '#fff', 3); S(c, 'M15 -32L22 -29L15 -27Z', '#f0a22e', 2.5); E(c, 11, -32, 1.6, 1.9, INK);
    c.restore();
  };

  const T = A.tree = {};
  T.mangga = (c, big) => {
    E(c, 0, 0, 44, 13, 'rgba(40,50,20,.24)');
    S(c, 'M-10 0C-6 -20 -8 -40 -10 -56L10 -56C8 -40 8 -20 13 0Z', '#94613a', 4);
    [[-34, -76, 32], [34, -76, 32], [0, -112, 40], [0, -72, 34]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.92, null, 8));
    [[-34, -76, 32], [34, -76, 32], [0, -112, 40], [0, -72, 34]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.92, '#4ea64b'));
    [[-40, -86, 17], [-6, -126, 24], [26, -88, 16]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.7, '#72c25c'));
    if (big) [[-22, -62], [18, -58], [38, -76], [-44, -72], [4, -92]].forEach((p) => E(c, p[0], p[1], 6, 8, '#ffb03b', 3));
  };
  T.kelapa = (c) => {
    E(c, 0, 0, 30, 9, 'rgba(40,50,20,.24)');
    S(c, 'M-9 0C-8 -50 -2 -96 14 -140L26 -136C12 -94 8 -48 9 0Z', '#b58350', 4);
    for (let i = 1; i < 8; i++) { const y = -i * 17; const x = Math.pow(i / 8, 1.6) * 17; L(c, [[x - 6, y], [x + 7, y - 2]], 2.5, '#8a5f36'); }
    c.save(); c.translate(20, -142);
    [[-2.75, 1], [-2.1, 1], [-0.35, 1], [-1.05, 1], [-1.6, 0.86], [0.25, 0.9], [-3.35, 0.9]].forEach((f) => {
      c.save(); c.rotate(f[0]); c.scale(f[1], f[1]);
      S(c, 'M0 0C18 -18 48 -20 74 6C58 0 50 4 44 10C38 2 30 4 26 9C20 2 10 4 0 0Z', '#5cb551', 4); S(c, 'M4 -2C24 -10 44 -8 64 2', null, 2.5, '#3f8c3a');
      c.restore();
    });
    E(c, -7, 6, 8, 9, '#c9853e', 3.5); E(c, 8, 8, 8, 9, '#dba04f', 3.5); c.restore();
  };
  T.pisang = (c) => {
    E(c, 0, 0, 30, 9, 'rgba(40,50,20,.24)');
    S(c, 'M-9 0C-7 -26 -7 -46 -6 -64L7 -64C8 -44 8 -24 11 0Z', '#a9c46a', 4);
    [[-2.5, 1], [-0.65, 1], [-1.15, 1.05], [-2.0, 1.08], [-1.57, 1.1], [0.05, 0.8], [3.1, 0.8]].forEach((f) => {
      c.save(); c.translate(0, -60); c.rotate(f[0]); c.scale(f[1], f[1]);
      S(c, 'M0 0C16 -18 50 -20 70 0C50 16 16 16 0 0Z', f[1] > 1 ? '#7fce5f' : '#63b954', 4); S(c, 'M2 0L64 0M20 0L28 -11M34 0L42 -11M20 0L28 10M34 0L42 10', null, 2.2, '#3f9140'); c.restore();
    });
    S(c, 'M10 -52C20 -50 22 -40 18 -32M14 -48L24 -46M14 -42L24 -39', null, 7, '#e9c22f');
  };
  T.beringin = (c) => {
    E(c, 0, 0, 104, 26, 'rgba(40,50,20,.26)');
    S(c, 'M-46 2C-30 -30 -34 -70 -46 -100L48 -100C34 -70 32 -30 50 2C34 -8 24 -6 16 4C8 -8 -8 -8 -16 4C-24 -8 -36 -6 -46 2Z', '#8b5e3a', 4);
    S(c, 'M-18 -8C-14 -40 -20 -70 -22 -96M12 -8C10 -40 16 -70 20 -96', null, 3, '#6b4529');
    const blobs = [[-96, -120, 50], [96, -120, 50], [-54, -168, 58], [54, -168, 58], [0, -204, 56], [0, -132, 62], [-48, -112, 46], [48, -112, 46]];
    blobs.forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.86, null, 8));
    blobs.forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.86, '#3f9448'));
    [[-104, -134, 28], [-58, -186, 34], [2, -222, 32], [58, -184, 30], [100, -134, 24], [-6, -150, 30]].forEach((p) => E(c, p[0], p[1], p[2], p[2] * 0.62, '#62b556'));
    [-84, -58, -30, 34, 62, 88].forEach((x, i) => L(c, [[x, -84 + (i % 2) * 6], [x + 3, -46 - (i % 3) * 10]], 3, '#6b4529'));
  };
  T.semak = (c, color) => {
    E(c, 0, 0, 34, 9, 'rgba(40,50,20,.22)');
    const p = [[-18, -14, 17], [18, -14, 17], [0, -22, 20]];
    p.forEach((b) => E(c, b[0], b[1], b[2], b[2] * 0.9, null, 7)); p.forEach((b) => E(c, b[0], b[1], b[2], b[2] * 0.9, '#5bb14f'));
    E(c, -8, -28, 11, 6, '#83cd63');
    if (color) [[-22, -18], [-4, -14], [12, -26], [24, -12], [2, -34]].forEach((f) => { E(c, f[0], f[1], 4.6, 4.6, color, 2.2); E(c, f[0], f[1], 1.5, 1.5, '#fff2a8'); });
  };
  T.lampu = (c) => {
    E(c, 0, 0, 13, 5, 'rgba(40,50,20,.24)');
    R(c, -4, -104, 8, 104, 3, '#4a5563', 3.5); R(c, -9, -10, 18, 11, 3, '#4a5563', 3.5);
    S(c, 'M-13 -104L13 -104L9 -128L-9 -128Z', '#ffe9a0', 3.5); S(c, 'M-15 -128L15 -128L0 -142Z', '#4a5563', 3.5);
  };
  T.jerami = (c) => { E(c, 0, 0, 36, 10, 'rgba(40,50,20,.22)'); S(c, 'M-32 0C-36 -26 -14 -52 0 -56C14 -52 36 -26 32 0Z', '#edc65f', 4); S(c, 'M-18 -8L-10 -36M-2 -6L0 -46M14 -8L9 -36M-26 -4L-22 -20M24 -4L20 -20', null, 2.6, '#bf9130'); };
  T.kompos = (c) => {
    E(c, 0, 2, 52, 11, 'rgba(40,50,20,.22)');
    S(c, 'M-40 -38C-28 -58 28 -58 40 -38Z', '#5a3f2a', 4); S(c, 'M-20 -46L-14 -50M2 -50L8 -46M20 -46L26 -42', null, 3, '#8fbf55');
    R(c, -46, -42, 92, 44, 4, '#b9793f', 4); [-28, -14].forEach((y) => L(c, [[-44, y], [44, y]], 3, '#7f5126')); label(c, 'KOMPOS', 0, -20, 17, '#fff6dc');
  };
  T.kotoran = (c) => { E(c, 0, 0, 34, 9, 'rgba(40,50,20,.24)'); S(c, 'M-28 0C-34 -14 -16 -20 -18 -28C-10 -42 10 -42 14 -28C18 -20 34 -14 28 0Z', '#6e4c30', 4); S(c, 'M-14 -12C-6 -8 6 -8 14 -12M-8 -24C-2 -21 4 -21 9 -24', null, 3, '#4d3420'); };
  T.orangan = (c) => {
    E(c, 0, 0, 14, 5, 'rgba(40,50,20,.22)');
    L(c, [[0, 0], [0, -66]], 9); L(c, [[0, 0], [0, -66]], 4, '#b9793f'); L(c, [[-36, -58], [36, -58]], 9); L(c, [[-36, -58], [36, -58]], 4, '#b9793f');
    S(c, 'M-30 -68L30 -68L30 -50L16 -50L18 -22L-18 -22L-16 -50L-30 -50Z', '#d9503a', 3.5); S(c, 'M-10 -44L-2 -44L-2 -36L-10 -36Z', '#ffd152', 2.5);
    E(c, 0, -80, 15, 14, '#f1dfb2', 3.5); E(c, -5, -81, 2, 2.6, INK); E(c, 5, -81, 2, 2.6, INK); S(c, 'M-6 -74L6 -74M-3 -76L-3 -72M3 -76L3 -72', null, 2);
    c.save(); c.translate(0, -8); S(c, 'M-30 -82C-18 -88 -8 -96 0 -108C8 -96 18 -88 30 -82C18 -77 -18 -77 -30 -82Z', '#ecc873', 3.5); c.restore();
  };
  T.gapura = (c, name) => {
    [-118, 118].forEach((x) => { R(c, x - 26, -150, 52, 154, 5, '#c4623e', 4); R(c, x - 32, -26, 64, 30, 5, '#a34b2c', 4); R(c, x - 18, -128, 36, 84, 4, '#e07f52', 3.5); E(c, x, -86, 11, 15, '#ffc83d', 3.5); });
    roof(c, 0, -146, 330, 46, 62, '#e87a4a', '#a9431f');
    board(c, 0, -132, name, 23, '#1f6b45');
  };
  T.saung = (c) => {
    E(c, 0, 0, 70, 14, 'rgba(40,50,20,.2)');
    [-52, 52].forEach((x) => R(c, x - 5, -84, 10, 86, 3, '#b9793f', 3.5)); R(c, -62, -30, 124, 12, 4, '#d6a267', 3.5); R(c, -56, -54, 112, 6, 3, '#d6a267', 3);
    roof(c, 0, -78, 156, 52, 44, '#d9b366', '#a9803a', true);
  };
  T.papan = (c, name) => { c.font = FONT(20); const w = c.measureText(name).width / 2; [-w * 0.6, w * 0.6].forEach((x) => R(c, x - 5, -50, 10, 52, 3, '#8f5a2c', 3.5)); board(c, 0, -52, name, 20); };
})(window.Misi);
