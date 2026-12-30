// Bentuk 3D sepeda motor, seluruhnya dibuat dari kode. Satuan meter.
// Sumbu x = arah maju, y = atas, z = sisi kanan motor (positif) atau sisi kiri (negatif).
window.Motor = window.Motor || {};
(function (M) {
  'use strict';

  M.build = () => {
    const T = window.THREE, TAU = Math.PI * 2;
    const v = (x, y, z = 0) => new T.Vector3(x, y, z);
    const UP = v(0, 1, 0), RIGHT = v(0, 0, 1), LEFT = v(0, 0, -1);
    const both = (fn) => [1, -1].map(fn);
    const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

    /* ---------- Bahan ---------- */
    const paint = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
      return t;
    };
    const std = (color, metalness, roughness, more) => new T.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, more));
    const TEAL = '#0b6a70', CREAM = '#f2ead6', GOLD = '#d9a441';
    const mat = {
      krom: std('#eef2f3', 1, 0.09), baja: std('#a7afb3', 0.95, 0.36), alu: std('#b3b9bc', 0.78, 0.5), poles: std('#d6dbdd', 0.95, 0.23),
      hitam: std('#15181b', 0.3, 0.3), gelap: std('#2b2f32', 0.55, 0.5), blok: std('#4a5054', 0.6, 0.46), karet: std('#1a1b1d', 0, 0.8), plastik: std('#202326', 0.05, 0.55),
      jok: std('#2a1f1b', 0, 0.62), kuningan: std('#c9a052', 0.9, 0.34), keramik: std('#f4f2ec', 0, 0.28), kampas: std('#7c5b3b', 0.05, 0.9),
      kertas: std('#ead9a4', 0, 0.85), merah: std('#c01a1a', 0, 0.45), cat: std(TEAL, 0.4, 0.2),
      lensa: std('#ffffff', 0.1, 0.08, { map: paint(256, 256, (c) => {
        const g = c.createRadialGradient(128, 128, 8, 128, 128, 128);
        [[0, '#fffbe6'], [0.12, '#fff3c4'], [0.2, '#aab4b8'], [0.42, '#e9eff1'], [0.7, '#b9c3c7'], [0.88, '#dfe6e8'], [1, '#7f898d']].forEach(([k, w]) => g.addColorStop(k, w));
        c.fillStyle = g; c.fillRect(0, 0, 256, 256);
        for (let x = 14; x < 250; x += 9) { c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(x, 0, 3, 256); c.fillStyle = 'rgba(70,84,90,.2)'; c.fillRect(x + 4, 0, 2, 256); }
        c.fillStyle = 'rgba(70,84,90,.28)'; [86, 168].forEach((y) => c.fillRect(0, y, 256, 3));
      }) }), bening: std('#eef4f6', 0.1, 0.1), lensaMerah: std('#d1121b', 0.1, 0.16, { emissive: '#5a0206' }), lensaKuning: std('#ff9414', 0.1, 0.16, { emissive: '#5a2a00' }),
      tangki: std('#ffffff', 0.35, 0.2, { map: paint(1024, 1024, (c, w, h) => {
        c.fillStyle = TEAL; c.fillRect(0, 0, w, h);
        // u = depan ke belakang, v = keliling. Sisi kanan ada di v 0, sisi kiri di v 0,5.
        const side = (y, sx, sy) => {
          c.save(); c.translate(w * 0.5, y); c.scale(sx, sy);
          const band = (grow, color) => {
            c.fillStyle = color; c.beginPath(); c.moveTo(450, -54 - grow); c.bezierCurveTo(180, -92 - grow, -190, -64 - grow, -470, 2 - grow * 0.4);
            c.bezierCurveTo(-200, 34 + grow, 160, 46 + grow, 450, 30 + grow); c.fill();
          };
          band(9, GOLD); band(0, CREAM);
          c.fillStyle = TEAL; c.font = 'italic 700 74px "Barlow Condensed", sans-serif'; c.textBaseline = 'middle'; c.fillText('TSM 150', 40, -14);
          c.restore();
        };
        side(h, -1, 1); side(0, -1, 1); side(h * 0.5, 1, -1);
      }) }),
      jam: std('#ffffff', 0, 0.35, { map: paint(256, 256, (c) => {
        c.fillStyle = '#101214'; c.fillRect(0, 0, 256, 256); c.translate(128, 128);
        c.strokeStyle = c.fillStyle = '#f5f5f0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 24px "Barlow Condensed", sans-serif';
        for (let i = 0; i <= 28; i++) {
          const a = Math.PI * (0.75 + 1.5 * i / 28), big = i % 4 === 0;
          c.lineWidth = big ? 5 : 2.5; c.beginPath(); c.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); c.lineTo(Math.cos(a) * (big ? 94 : 101), Math.sin(a) * (big ? 94 : 101)); c.stroke();
          if (big) c.fillText(String(i * 5), Math.cos(a) * 73, Math.sin(a) * 73);
        }
        c.font = '600 19px "Barlow Condensed", sans-serif'; c.fillText('km/jam', 0, 46);
        c.strokeStyle = '#ff5a1f'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(Math.PI * 0.75) * 86, Math.sin(Math.PI * 0.75) * 86); c.stroke();
        c.fillStyle = '#ff5a1f'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
      }) }),
      label: std('#ffffff', 0, 0.5, { map: paint(256, 192, (c) => {
        c.fillStyle = '#f4f6f5'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#c8161d'; c.fillRect(0, 0, 256, 62);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 46px "Barlow Condensed", sans-serif'; c.fillText('AKI', 128, 33);
        c.fillStyle = '#1b1e20'; c.font = '700 64px "Barlow Condensed", sans-serif'; c.fillText('12 V', 128, 106); c.font = '600 34px "Barlow Condensed", sans-serif'; c.fillText('5 Ah', 128, 158);
      }) }),
      plat: std('#ffffff', 0, 0.5, { map: paint(256, 128, (c) => {
        c.fillStyle = '#f7f7f4'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#1b1e20'; c.lineWidth = 6; c.strokeRect(7, 7, 242, 114);
        c.fillStyle = '#1b1e20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 76px "Barlow Condensed", sans-serif'; c.fillText('TSM 150', 128, 68);
      }) }),
    };

    // u mengelilingi ban, v dari bibir kiri ke bibir kanan. Tulisan ukuran dibaca dari luar pada kedua sisi.
    const tyreMat = (size) => {
      const map = paint(2048, 256, (c, w, h) => {
        c.fillStyle = '#202123'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#2b2d2f'; [0.17, 0.3, 0.7, 0.83].forEach((y) => c.fillRect(0, y * h - 1, w, 2));
        const n = 60, step = w / n; c.strokeStyle = '#08090a'; c.lineWidth = 6; c.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const x = i * step;
          [[0.485, 0.42, 0.355, 0.335], [0.515, 0.58, 0.645, 0.665]].forEach((y, k) => { const d = k * step / 2; c.beginPath(); c.moveTo(x + d, y[0] * h); c.lineTo(x + d + 11, y[1] * h); c.lineTo(x + d + 4, y[2] * h); c.stroke(); c.beginPath(); c.moveTo(x + d + 20, y[1] * h); c.lineTo(x + d + 15, y[3] * h); c.stroke(); });
        }
        c.fillStyle = '#6f7578'; c.font = '700 25px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let i = 0; i < 4; i++) { const x = (i + 0.5) / 4 * w; c.save(); c.translate(x, h * 0.88); c.fillText(size, 0, 0); c.restore(); c.save(); c.translate(x, h * 0.12); c.rotate(Math.PI); c.fillText(size, 0, 0); c.restore(); }
      });
      return std('#ffffff', 0, 0.82, { map, bumpMap: map, bumpScale: 2 });
    };

    /* ---------- Bentuk dasar ---------- */
    const crease = (g, angle = 0.55) => T.toCreasedNormals(g, angle);
    // Geometri yang tegak pada sumbu y dipindah ke "at" dan diarahkan ke "dir".
    const aim = (g, at, dir) => g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())).translate(at.x, at.y, at.z);
    // Geometri datar (sumbu z = tebal) dipasang dengan arah x = "along" dan arah tebal = "normal".
    const lay = (g, at, normal, along) => {
      const z = normal.clone().normalize(), x = along.clone().normalize(), y = z.clone().cross(x).normalize();
      return g.applyMatrix4(new T.Matrix4().makeBasis(y.clone().cross(z), y, z).setPosition(at));
    };
    const rod = (a, b, r, r2 = r, seg = 16) => {
      const d = b.clone().sub(a), len = d.length();
      return aim(new T.CylinderGeometry(r2, r, len, seg).translate(0, len / 2, 0), a, d);
    };
    const turn = (profile, at, dir, seg = 32) => aim(crease(new T.LatheGeometry(profile.map((p) => new T.Vector2(p[0], p[1])), seg)), at, dir);
    const box = (w, h, d, r = 0.004, seg = 2) => new T.RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
    const boxAt = (at, w, h, d, r, tilt = 0) => box(w, h, d, r).rotateZ(tilt).translate(at.x, at.y, at.z);
    const ball = (at, r, seg = 16) => new T.SphereGeometry(r, seg, seg / 2).translate(at.x, at.y, at.z);
    const nut = (at, dir, r = 0.006, h = 0.005) => aim(crease(new T.CylinderGeometry(r, r, h, 6).translate(0, h / 2, 0), 0.3), at, dir);

    // Pipa dari garis patah dengan belokan membulat.
    const pipe = (pts, r, bend = 0.045, radial = 14) => {
      const path = new T.CurvePath(); let from = pts[0];
      for (let i = 1; i < pts.length - 1; i++) {
        const c = pts[i], la = c.distanceTo(pts[i - 1]), lb = c.distanceTo(pts[i + 1]), k = Math.min(bend, la * 0.49, lb * 0.49);
        const p = c.clone().lerp(pts[i - 1], k / la), q = c.clone().lerp(pts[i + 1], k / lb);
        path.add(new T.LineCurve3(from, p)); path.add(new T.QuadraticBezierCurve3(p, c, q)); from = q;
      }
      path.add(new T.LineCurve3(from, pts[pts.length - 1]));
      return new T.TubeGeometry(path, Math.max(6, Math.ceil(path.getLength() / 0.014)), r, radial);
    };
    const hose = (pts, r, radial = 7) => {
      const c = new T.CatmullRomCurve3(pts, false, 'centripetal');
      return new T.TubeGeometry(c, Math.max(12, Math.ceil(c.getLength() / 0.016)), r, radial);
    };

    // Bidang datar: poligon bersudut bulat, lubang, lalu diberi tebal.
    const poly = (pts, r) => {
      const s = new T.Shape(), P = pts.map((p) => new T.Vector2(p[0], p[1])), n = P.length;
      P.forEach((c, i) => {
        const a = P[(i + n - 1) % n], b = P[(i + 1) % n], k = Math.min(pts[i][2] || r, c.distanceTo(a) * 0.49, c.distanceTo(b) * 0.49);
        const p = c.clone().add(a.clone().sub(c).setLength(k)), q = c.clone().add(b.clone().sub(c).setLength(k));
        if (i) s.lineTo(p.x, p.y); else s.moveTo(p.x, p.y);
        s.quadraticCurveTo(c.x, c.y, q.x, q.y);
      });
      s.closePath();
      return s;
    };
    const rect = (w, h, r) => poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
    const circle = (x, y, r, n) => times(n, (i) => new T.Vector2(x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r));
    const round = (r, n = 40) => new T.Shape(circle(0, 0, r, n));
    const hole = (s, x, y, r, n = r > 0.015 ? 36 : 12) => { s.holes.push(new T.Path(circle(x, y, r, n).reverse())); return s; };
    const plate = (shape, depth, bevel = 0.0012, curveSegments = 8) => crease(new T.ExtrudeGeometry(shape,
      { depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments }).translate(0, 0, bevel - depth / 2));
    const plateAt = (at, shape, depth, bevel, seg) => plate(shape, depth, bevel, seg).translate(at.x, at.y, at.z);

    // Kulit lengkung dari penampang: f(u, a) memberi titik pada panjang u (0..1) dan sudut a (0..TAU).
    const loft = (nu, na, f) => {
      const pos = [], uv = [], idx = [], ring = na + 1;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= na; j++) {
        const u = (1 - Math.cos(Math.PI * i / nu)) / 2, p = f(u, j / na * TAU);
        pos.push(p.x, p.y, p.z); uv.push(u, j / na);
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < na; j++) { const a = i * ring + j; idx.push(a, a + 1, a + ring, a + 1, a + ring + 1, a + ring); }
      let volume = 0;
      const P = (k) => v(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
      for (let k = 0; k < idx.length; k += 3) volume += P(idx[k]).dot(P(idx[k + 1]).cross(P(idx[k + 2])));
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(volume < 0 ? idx.reverse() : idx); g.computeVertexNormals();
      const n = g.attributes.normal; // sambungan keliling: ratakan supaya tidak tampak garis
      for (let i = 0; i <= nu; i++) {
        const a = i * ring, b = a + na, m = v(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
        [a, b].forEach((k) => n.setXYZ(k, m.x, m.y, m.z));
      }
      return g;
    };
    // Nilai yang berubah halus sepanjang titik-titik [t, nilai].
    const along = (keys) => {
      const m = keys.map((k, i) => { const p = keys[Math.max(0, i - 1)], q = keys[Math.min(keys.length - 1, i + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); });
      return (t) => {
        let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
        const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1];
      };
    };
    const pow = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);

    const gear = (teeth, r, holes) => {
      const pts = [];
      times(teeth, (k) => [[-0.5, -0.0048], [-0.3, -0.004], [-0.13, 0.0036], [0.13, 0.0036], [0.3, -0.004]].forEach(([a, d]) => {
        const at = (k + a) / teeth * TAU; pts.push(new T.Vector2(Math.cos(at) * (r + d), Math.sin(at) * (r + d)));
      }));
      const s = new T.Shape(pts); holes.forEach((h) => hole(s, h[0], h[1], h[2]));
      return s;
    };

    /* ---------- Potongan ----------
       Satu komponen terdiri dari satu atau beberapa potongan. "urai" adalah geseran potongan saat motor diurai,
       "langkah" adalah langkah mode Rakit yang memasangnya (tanpa langkah = sudah terpasang sejak awal). */
    const pieces = [], root = new T.Group();
    const STEP = { bakMesin: 'mesin', porosEngkol: 'mesin', piston: 'mesin', blokSilinder: 'mesin', kepalaSilinder: 'mesin', busi: 'mesin', kopling: 'mesin', girDepan: 'mesin', cakram: 'rodaDepan', tromol: 'rodaBelakang', girBelakang: 'rodaBelakang', saringanUdara: 'karburator', koil: 'aki', speedometer: 'lampuDepan', rangka: null, standar: null };
    const piece = (id, urai, fill, langkah = id in STEP ? STEP[id] : id) => {
      const bag = new Map(), group = new T.Group();
      fill((m, ...geos) => { if (!bag.has(m)) bag.set(m, []); bag.get(m).push(...geos.flat(9)); });
      bag.forEach((geos, m) => {
        const mesh = new T.Mesh(T.mergeGeometries(geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; if (!m.map) n.deleteAttribute('uv'); return n; })), m);
        mesh.castShadow = mesh.receiveShadow = true; mesh.userData = { id, asli: m }; group.add(mesh);
      });
      const p = { id, langkah, urai: v(...urai), group, meshes: group.children.slice() };
      pieces.push(p); root.add(group);
      return p;
    };

    /* ---------- Titik acuan ---------- */
    const FA = v(0.645, 0.296), RA = v(-0.645, 0.306), PIVOT = v(-0.19, 0.34), OUT = v(-0.085, 0.345), CRANK = v(0.105, 0.33), CLUTCH = v(0, 0.345);
    const rake = 26.5 * Math.PI / 180, fUp = v(-Math.sin(rake), Math.cos(rake)), fBack = v(-Math.cos(rake), -Math.sin(rake));
    const F = (s, o = 0, z = 0) => FA.clone().addScaledVector(fUp, s).addScaledVector(fBack, o).setZ(z); // s naik sepanjang garpu, o ke belakang
    const lean = 12 * Math.PI / 180, cUp = v(Math.sin(lean), Math.cos(lean)), cFront = v(Math.cos(lean), -Math.sin(lean));
    const C = (h, o = 0, z = 0) => v(0.118, 0.435).addScaledVector(cUp, h).addScaledVector(cFront, o).setZ(z); // h naik sepanjang silinder, o ke depan

    /* ---------- Roda ---------- */
    const wheel = (add, at, R, half, hub, size) => {
      const b = 0.216, t = R - b, groove = (y, r) => [[r, y - 0.0032], [r - 0.0042, y - 0.002], [r - 0.0042, y + 0.002], [r, y + 0.0032]];
      const side = [[b, 0.62], [b + 0.01, 0.82], [b + t * 0.3, 1], [b + t * 0.6, 0.97], [b + t * 0.82, 0.8], [R - 0.0065, 0.58]].map(([r, y]) => [r, y * half]);
      const profile = [...side.map(([r, y]) => [r, -y]), ...groove(-0.36 * half, R - 0.0028), ...groove(0, R), ...groove(0.36 * half, R - 0.0028), ...side.slice().reverse()];
      const tyre = new T.LatheGeometry(profile.map((p) => new T.Vector2(p[0], p[1])), 72), uv = tyre.attributes.uv, far = [0];
      profile.forEach((p, i) => { if (i) far.push(far[i - 1] + Math.hypot(p[0] - profile[i - 1][0], p[1] - profile[i - 1][1])); });
      for (let i = 0; i < uv.count; i++) uv.setY(i, far[i % far.length] / far[far.length - 1]);
      add(tyreMat(size), aim(crease(tyre), at, RIGHT));
      add(mat.krom, turn([[0.225, 0.0305], [0.2175, 0.0325], [0.214, 0.028], [0.2115, 0.018], [0.2035, 0.012], [0.1985, 0.006], [0.1978, 0],
        [0.1985, -0.006], [0.2035, -0.012], [0.2115, -0.018], [0.214, -0.028], [0.2175, -0.0325], [0.225, -0.0305]], at, RIGHT, 72));
      times(36, (k) => {
        const s = k % 2 ? 1 : -1, a = (k + 0.5) / 36 * TAU, c = a + (k % 4 < 2 ? 1 : -1) * hub.lean, h = s > 0 ? hub.right : hub.left;
        const p = v(at.x + Math.cos(c) * h[0], at.y + Math.sin(c) * h[0], h[1]), q = v(at.x + Math.cos(a) * 0.1985, at.y + Math.sin(a) * 0.1985, s * 0.004);
        add(mat.krom, rod(p, q, 0.0017, 0.0017, 5), rod(q.clone().lerp(p, 0.09), q, 0.0032, 0.0032, 6));
      });
      add(mat.karet, rod(v(at.x, at.y - 0.198, 0), v(at.x, at.y - 0.168, 0.004), 0.0035, 0.003, 8));
    };

    piece('rodaDepan', [0.62, 0, 0], (add) => {
      wheel(add, FA, 0.296, 0.043, { right: [0.031, 0.031], left: [0.031, -0.031], lean: 0.95 }, '80/100-17 M/C 46P');
      add(mat.poles, turn([[0.01, -0.06], [0.02, -0.06], [0.02, -0.042], [0.036, -0.036], [0.036, -0.027], [0.022, -0.02], [0.0205, 0], [0.022, 0.02], [0.036, 0.027], [0.036, 0.036], [0.03, 0.042], [0.03, 0.053], [0.01, 0.053]], FA, RIGHT));
      add(mat.baja, rod(F(0, 0, -0.114), F(0, 0, 0.114), 0.0065), both((s) => nut(F(0, 0, s * 0.106), v(0, 0, s), 0.012, 0.009)));
    });

    piece('cakram', [0.62, 0, 0.34], (add) => {
      const s = hole(round(0.118, 80), 0, 0, 0.084, 64);
      times(24, (k) => { const a = k / 24 * TAU, r = k % 2 ? 0.108 : 0.095; hole(s, Math.cos(a) * r, Math.sin(a) * r, 0.0042); });
      add(mat.baja, plateAt(F(0, 0, 0.058), s, 0.004, 0.0006, 10));
      add(mat.gelap, plateAt(F(0, 0, 0.056), hole(round(0.043), 0, 0, 0.031), 0.006, 0.001, 14), times(5, (k) => {
        const a = (k + 0.25) / 5 * TAU, d = v(Math.cos(a), Math.sin(a)), at = FA.clone().addScaledVector(d, 0.063).setZ(0.057);
        return lay(plate(rect(0.05, 0.017, 0.004), 0.005, 0.001), at, RIGHT, d);
      }));
      add(mat.krom, times(5, (k) => { const a = (k + 0.25) / 5 * TAU; return [nut(FA.clone().add(v(Math.cos(a) * 0.038, Math.sin(a) * 0.038, 0.059)), RIGHT, 0.0052, 0.004), nut(FA.clone().add(v(Math.cos(a) * 0.087, Math.sin(a) * 0.087, 0.059)), RIGHT, 0.0045, 0.003)]; }));
    });

    piece('kaliper', [0.44, 0.02, 0.5], (add) => {
      const at = F(0.05, 0.094), body = [[-0.026, -0.036, 0.01], [0.014, -0.044, 0.012], [0.024, -0.02, 0.012], [0.024, 0.026, 0.012], [0.012, 0.046, 0.012], [-0.026, 0.038, 0.012]];
      add(mat.kuningan, plateAt(at.clone().setZ(0.0785), poly(body, 0.01), 0.027, 0.005, 6), plateAt(at.clone().setZ(0.0425), poly(body, 0.01), 0.017, 0.004, 6),
        boxAt(at.clone().add(v(-0.021, 0.001, 0.0605)), 0.013, 0.062, 0.05, 0.004));
      add(mat.poles, both((s) => turn([[0.0155, 0], [0.0155, 0.004], [0.013, 0.006], [0, 0.006]], at.clone().add(v(0, s * 0.0185 + 0.001, 0.091)), RIGHT, 20)));
      add(mat.kampas, both((s) => boxAt(at.clone().add(v(0.004, 0.001, 0.058 + s * 0.0052)), 0.034, 0.052, 0.0056, 0.001)));
      add(mat.baja, both((s) => boxAt(at.clone().add(v(0.004, 0.001, 0.058 + s * 0.0092)), 0.038, 0.058, 0.0024, 0.0008)), nut(at.clone().add(v(-0.012, 0.043, 0.079)), v(-0.3, 1, 0), 0.0036, 0.013));
      add(mat.gelap, lay(plate(poly([[-0.052, -0.012], [0.02, -0.014], [0.034, 0], [0.02, 0.014], [-0.052, 0.012]], 0.008), 0.008), F(0.062, 0.045, 0.0985), RIGHT, fBack));
      add(mat.krom, nut(F(0.062, 0.012, 0.1), RIGHT, 0.007, 0.006), nut(F(0.062, 0.071, 0.1), RIGHT, 0.007, 0.006));
    });

    /* ---------- Kemudi ---------- */
    piece('garpu', [0.3, 0.42, 0], (add) => {
      both((s) => {
        const z = s * 0.088;
        add(mat.poles, turn([[0.012, -0.022], [0.0185, -0.018], [0.0205, -0.004], [0.0205, 0.262], [0.0215, 0.27], [0.0215, 0.286], [0.017, 0.292]], F(0, 0, z), fUp, 24), rod(F(0, 0, z - s * 0.02), F(0, 0, z + s * 0.019), 0.019, 0.019, 20));
        add(mat.krom, rod(F(0.285, 0, z), F(0.652, 0, z), 0.0155, 0.0155, 22), turn([[0.0175, 0], [0.0175, 0.004], [0.012, 0.007], [0, 0.007]], F(0.65, 0, z), fUp, 20));
        add(mat.karet, turn([[0.017, 0], [0.0235, 0.002], [0.0235, 0.012], [0.018, 0.018]], F(0.284, 0, z), fUp, 24));
        add(mat.gelap, boxAt(F(0.235, -0.022, s * 0.078), 0.016, 0.03, 0.012, 0.003, rake));
      });
      const crown = poly([[-0.112, 0.022], [-0.112, -0.026], [-0.045, -0.075], [0.045, -0.075], [0.112, -0.026], [0.112, 0.022], [0.05, 0.004], [-0.05, 0.004]], 0.018);
      add(mat.alu, lay(plate(crown, 0.022, 0.003), F(0.632), fUp, LEFT), lay(plate(crown, 0.03, 0.004), F(0.455), fUp, LEFT));
      add(mat.baja, rod(F(0.44, 0.045), F(0.648, 0.045), 0.0125), nut(F(0.643, 0.045), fUp, 0.017, 0.012));
      add(mat.hitam, both((s) => lay(plate(poly([[-0.012, -0.014], [0.088, -0.012], [0.098, 0], [0.088, 0.012], [-0.012, 0.026]], 0.008), 0.004), F(0.53, 0, s * 0.108), RIGHT, v(1, 0.05))));
    });

    const bar = (s) => [v(0.325, 0.917, 0), v(0.325, 0.917, s * 0.07), v(0.312, 1.0, s * 0.15), v(0.292, 1.012, s * 0.215), v(0.232, 0.99, s * 0.365)];
    piece('setang', [0.12, 0.98, 0], (add) => {
      both((s) => {
        const p = bar(s), e = p[4].clone().sub(p[3]).normalize(), on = (d) => p[3].clone().addScaledVector(e, d), fwd = v(0.93, -0.16, s * 0.1);
        add(mat.krom, pipe(p, 0.011, 0.05), turn([[0.0165, 0], [0.0165, 0.006], [0.012, 0.012], [0, 0.012]], on(0.162), e, 20));
        add(mat.karet, turn([[0.012, 0], [0.0195, 0.001], [0.0195, 0.007], [0.0165, 0.01], ...times(9, (i) => [[0.0165, 0.012 + i * 0.0115], [0.0157, 0.014 + i * 0.0115], [0.0157, 0.018 + i * 0.0115], [0.0165, 0.02 + i * 0.0115]]).flat(), [0.0165, 0.118], [0.013, 0.12]], on(0.043), e, 22));
        add(mat.plastik, aim(box(0.034, 0.03, 0.036, 0.008).translate(0, 0.012, 0), on(0.012), e));
        add(mat.kuningan, aim(new T.CylinderGeometry(0.004, 0.004, 0.006, 12).translate(0, 0, 0), on(0.024).add(v(-0.018, 0.006, 0)), v(-1, 0.3)));
        // tuas rem depan (kanan) dan tuas kopling (kiri)
        const lever = on(0.004).addScaledVector(fwd, 0.03);
        add(mat.gelap, aim(box(0.026, 0.024, 0.044, 0.005), on(0.002).addScaledVector(fwd, 0.016), e));
        add(mat.poles, hose([lever, lever.clone().addScaledVector(e, 0.03).addScaledVector(fwd, 0.022), lever.clone().addScaledVector(e, 0.09).addScaledVector(fwd, 0.022), lever.clone().addScaledVector(e, 0.155).addScaledVector(fwd, 0.012)], 0.0058, 8), ball(lever.clone().addScaledVector(e, 0.156).addScaledVector(fwd, 0.012), 0.0085, 12));
        // spion
        const m = v(0.262, 1.158, s * 0.292), out = v(-0.96, 0.1, -s * 0.22);
        add(mat.krom, pipe([on(-0.006).add(v(0, 0.01)), on(-0.002).add(v(0.004, 0.05, 0)), m.clone().add(v(0.012, -0.03))], 0.0048, 0.03, 8));
        const shell = aim(new T.SphereGeometry(0.05, 24, 14).scale(1, 0.3, 0.72), m, out.clone().negate());
        add(mat.hitam, shell); add(mat.krom, aim(new T.CylinderGeometry(0.0445, 0.0445, 0.002, 28).scale(1, 1, 0.71).translate(0, 0.0105, 0), m.clone(), out));
      });
      // tabung minyak rem
      const res = v(0.318, 1.036, 0.2);
      add(mat.gelap, boxAt(res, 0.044, 0.028, 0.05, 0.005, -0.08)); add(mat.plastik, boxAt(res.clone().add(v(0, 0.017)), 0.048, 0.008, 0.054, 0.003, -0.08));
      both((s) => { add(mat.poles, boxAt(v(0.327, 0.899, s * 0.036), 0.036, 0.05, 0.026, 0.006, rake)); add(mat.krom, both((k) => nut(v(0.325 + k * 0.012, 0.925 + k * 0.004, s * 0.036), UP, 0.0045, 0.004))); });
    });

    /* ---------- Rangka ---------- */
    piece('rangka', [0, 0.5, 0], (add) => {
      const cradle = (s) => [v(0.287, 0.36), v(0.268, 0.268, s * 0.045), v(0.205, 0.207, s * 0.095), v(-0.03, 0.196, s * 0.106), v(-0.145, 0.208, s * 0.118), v(-0.203, 0.275, s * 0.124), v(-0.203, 0.43, s * 0.122), v(-0.172, 0.66, s * 0.085), v(-0.1, 0.735, s * 0.022)];
      add(mat.hitam, rod(F(0.47, 0.045), F(0.622, 0.045), 0.026, 0.026, 24), pipe([F(0.585, 0.045), v(0.12, 0.752), v(-0.115, 0.733)], 0.021, 0.08), pipe([F(0.5, 0.045), v(0.318, 0.5), v(0.285, 0.345)], 0.018, 0.08));
      both((s) => {
        add(mat.hitam, pipe(cradle(s), 0.0135, 0.06), pipe([v(-0.05, 0.735, s * 0.012), v(-0.17, 0.727, s * 0.088), v(-0.45, 0.74, s * 0.1), v(-0.7, 0.775, s * 0.094), v(-0.765, 0.785, s * 0.05), v(-0.772, 0.786, 0)], 0.0125, 0.05),
          pipe([v(-0.203, 0.44, s * 0.122), v(-0.445, 0.735, s * 0.1)], 0.011),
          lay(plate(poly([[0.03, 0.018], [0.1, 0.044], [0.095, -0.02], [0.07, -0.05]], 0.012), 0.004), v(0.255, 0.748, s * 0.014), RIGHT, v(1, 0)),
          plateAt(v(-0.197, 0.345, s * 0.127), hole(poly([[-0.03, -0.075], [0.026, -0.075], [0.03, 0.07], [-0.022, 0.085]], 0.02), 0.007, -0.005, 0.009), 0.006),
          rod(v(-0.42, 0.734, s * 0.098), v(-0.42, 0.734, s * 0.128), 0.011));
        add(mat.krom, nut(PIVOT.clone().setZ(s * 0.13), v(0, 0, s), 0.013, 0.009), rod(v(-0.42, 0.734, s * 0.128), v(-0.42, 0.734, s * 0.158), 0.007), nut(v(-0.42, 0.734, s * 0.156), v(0, 0, s), 0.011, 0.007));
        add(mat.gelap, boxAt(v(0.262, 0.318, s * 0.034), 0.05, 0.05, 0.005, 0.002, 0.2), boxAt(v(-0.118, 0.214, s * 0.082), 0.03, 0.036, 0.005, 0.002));
      });
      add(mat.baja, both((s) => turn([[0.026, -0.006], [0.0305, -0.005], [0.0305, 0.005], [0.026, 0.006]], F(s > 0 ? 0.622 : 0.47, 0.045), fUp, 24)));
      add(mat.hitam, rod(v(-0.45, 0.74, -0.1), v(-0.45, 0.74, 0.1), 0.009), boxAt(v(-0.312, 0.543, 0), 0.142, 0.006, 0.09, 0.002), both((s) => rod(v(-0.312, 0.543, s * 0.046), v(-0.312, 0.735, s * 0.094), 0.004)));
      add(mat.baja, rod(PIVOT.clone().setZ(-0.13), PIVOT.clone().setZ(0.13), 0.0075));
    });

    // Injakan kaki, pedal rem, klakson, dan pelat nomor ikut komponen induknya, tetapi tidak dipelajari sendiri.
    piece(null, [0, 0.5, 0], (add) => {
      both((s) => {
        add(mat.gelap, rod(v(-0.1, 0.25, s * 0.112), v(-0.1, 0.268, s * 0.172), 0.0095)); add(mat.karet, rod(v(-0.1, 0.268, s * 0.17), v(-0.1, 0.275, s * 0.275), 0.0165, 0.0165, 14));
        add(mat.gelap, rod(v(-0.36, 0.43, s * 0.128), v(-0.36, 0.43, s * 0.16), 0.008), rod(v(-0.21, 0.41, s * 0.128), v(-0.36, 0.43, s * 0.132), 0.009)); add(mat.karet, rod(v(-0.36, 0.43, s * 0.158), v(-0.36, 0.436, s * 0.24), 0.0145, 0.0145, 14));
      });
      add(mat.krom, pipe([v(-0.15, 0.222, 0.13), v(-0.05, 0.236, 0.196), v(0.045, 0.246, 0.2)], 0.0075, 0.03, 10), rod(v(-0.15, 0.235, 0.137), v(-0.612, 0.222, 0.092), 0.0035, 0.0035, 8)); add(mat.karet, boxAt(v(0.05, 0.254, 0.203), 0.046, 0.013, 0.05, 0.004));
    }, null);

    piece('standar', [-0.02, 0.02, 0], (add) => {
      add(mat.hitam, rod(v(-0.135, 0.196, -0.102), v(-0.135, 0.196, 0.102), 0.012), rod(v(-0.168, 0.085, -0.103), v(-0.168, 0.085, 0.103), 0.009));
      both((s) => add(mat.hitam, pipe([v(-0.135, 0.196, s * 0.088), v(-0.178, 0.05, s * 0.112), v(-0.185, 0.012, s * 0.125)], 0.0115, 0.03), boxAt(v(-0.192, 0.0065, s * 0.13), 0.06, 0.013, 0.046, 0.005)));
      add(mat.hitam, pipe([v(-0.168, 0.085, -0.1), v(-0.185, 0.1, -0.15), v(-0.225, 0.115, -0.205)], 0.0065, 0.03, 10));
      add(mat.baja, rod(v(-0.12, 0.2, 0.115), v(-0.165, 0.1, 0.11), 0.0055, 0.0055, 8));
      // standar samping, terlipat
      add(mat.krom, pipe([v(-0.02, 0.19, -0.126), v(-0.2, 0.158, -0.168), v(-0.285, 0.15, -0.184)], 0.0095, 0.03, 12), boxAt(v(-0.292, 0.15, -0.186), 0.05, 0.008, 0.036, 0.003));
    });

    /* ---------- Suspensi belakang ---------- */
    piece('lenganAyun', [-0.24, 0.16, 0], (add) => {
      both((s) => add(mat.hitam, pipe([v(-0.19, 0.34, s * 0.094), v(-0.27, 0.334, s * 0.112), v(-0.612, 0.309, s * 0.112)], 0.0165, 0.05, 16),
        plateAt(v(-0.645, 0.3065, s * 0.112), (() => { const p = rect(0.092, 0.042, 0.014), h = new T.Path(); h.moveTo(-0.022, -0.008); h.lineTo(0.022, -0.008); h.lineTo(0.022, 0.008); h.lineTo(-0.022, 0.008); h.lineTo(-0.022, -0.008); p.holes.push(h); return p; })(), 0.009, 0.0015),
        rod(v(-0.585, 0.311, s * 0.112), v(-0.585, 0.336, s * 0.128), 0.011, 0.0095)));
      add(mat.hitam, rod(v(-0.19, 0.34, -0.1), v(-0.19, 0.34, 0.1), 0.0195, 0.0195, 22), rod(v(-0.284, 0.333, -0.112), v(-0.284, 0.333, 0.112), 0.0135));
      add(mat.krom, both((s) => [rod(v(-0.585, 0.336, s * 0.126), v(-0.585, 0.336, s * 0.158), 0.0065), nut(v(-0.585, 0.336, s * 0.156), v(0, 0, s), 0.0105, 0.007), nut(v(-0.692, 0.3065, s * 0.112), v(-1, 0), 0.0055, 0.012)]));
    });

    both((s) => piece('peredamKejut', [-0.3, 0.44, s * 0.16], (add) => {
      const a = v(-0.585, 0.336, s * 0.143), b = v(-0.42, 0.734, s * 0.143), d = b.clone().sub(a).normalize(), on = (h) => a.clone().addScaledVector(d, h), L = a.distanceTo(b);
      add(mat.krom, turn([[0.0285, 0], [0.0285, 0.088], [0.024, 0.1], [0.01, 0.103]], on(L - 0.125), d, 26), turn([[0.017, 0], [0.03, 0.002], [0.03, 0.008], [0.017, 0.012]], on(0.05), d, 26));
      add(mat.hitam, rod(on(0.012), on(0.2), 0.0175, 0.0175, 22)); add(mat.baja, rod(on(0.2), on(L - 0.02), 0.0065));
      const turns = 10, u = d.clone().cross(RIGHT).normalize(), h0 = 0.062, h1 = L - 0.112;
      add(mat.krom, new T.TubeGeometry(new T.CatmullRomCurve3(times(turns * 12 + 1, (i) => { const k = i / 12 * TAU; return on(h0 + (h1 - h0) * i / (turns * 12)).addScaledVector(u, Math.cos(k) * 0.0245).add(v(0, 0, Math.sin(k) * 0.0245)); })), turns * 18, 0.0046, 7));
      add(mat.gelap, both((k) => rod((k > 0 ? a : b).clone().add(v(0, 0, -0.013)), (k > 0 ? a : b).clone().add(v(0, 0, 0.013)), 0.0165, 0.0165, 20))); add(mat.karet, both((k) => rod((k > 0 ? a : b).clone().add(v(0, 0, -0.015)), (k > 0 ? a : b).clone().add(v(0, 0, 0.015)), 0.0115)));
    }));

    /* ---------- Roda belakang dan penggerak ---------- */
    piece('rodaBelakang', [-0.62, 0, 0], (add) => {
      wheel(add, RA, 0.306, 0.05, { right: [0.077, 0.026], left: [0.055, -0.031], lean: 0.62 }, '100/90-17 M/C 55P');
      add(mat.poles, turn([[0.01, -0.063], [0.046, -0.063], [0.046, -0.042], [0.061, -0.036], [0.061, -0.027], [0.042, -0.02], [0.042, -0.002], [0.079, 0.004], [0.081, 0.008], ...[0.014, 0.022, 0.03, 0.038].flatMap((y) => [[0.081, y], [0.084, y + 0.0005], [0.084, y + 0.003], [0.081, y + 0.0035]]), [0.081, 0.0445], [0.0772, 0.0455], [0.0772, 0.008], [0.012, 0.008]], RA, RIGHT, 40));
      add(mat.gelap, turn([[0.012, -0.0785], [0.05, -0.0785], [0.05, -0.064], [0.012, -0.064]], RA, RIGHT, 28));
      add(mat.baja, rod(RA.clone().setZ(-0.134), RA.clone().setZ(0.134), 0.0075), both((s) => [nut(RA.clone().setZ(s * 0.117), v(0, 0, s), 0.0135, 0.011), rod(RA.clone().setZ(s * 0.082), RA.clone().setZ(s * 0.107), 0.0115)]));
    });

    piece('tromol', [-0.62, 0, 0.36], (add) => {
      add(mat.alu, turn([[0.011, 0.047], [0.0755, 0.047], [0.0765, 0.05], [0.0735, 0.0555], [0.046, 0.0605], [0.026, 0.0625], [0.023, 0.079], [0.011, 0.079]], RA, RIGHT, 40));
      const cam = RA.clone().add(v(0.03, -0.043, 0)), d = v(0.05, -0.52).normalize();
      add(mat.alu, rod(cam.clone().setZ(0.054), cam.clone().setZ(0.074), 0.0115)); add(mat.baja, rod(cam.clone().setZ(0.05), cam.clone().setZ(0.084), 0.0065), nut(cam.clone().setZ(0.082), RIGHT, 0.0085, 0.005));
      add(mat.gelap, lay(plate(poly([[-0.013, -0.011], [0.05, -0.0075], [0.058, 0], [0.05, 0.0075], [-0.013, 0.011]], 0.007), 0.005), cam.clone().setZ(0.079), RIGHT, d));
      // sepatu rem di dalam tromol
      const arc = (r0, r1, a0, a1) => { const s = new T.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s; };
      both((s) => {
        const a0 = s > 0 ? -0.55 : Math.PI - 0.55 + 0.35, turnBy = s > 0 ? 0.3 : 0;
        add(mat.alu, plate(arc(0.052, 0.0655, a0 + turnBy, a0 + turnBy + 2.15), 0.022, 0.001, 20).translate(RA.x, RA.y, 0.031)); add(mat.kampas, plate(arc(0.0655, 0.0715, a0 + turnBy + 0.12, a0 + turnBy + 2.03), 0.022, 0.0008, 20).translate(RA.x, RA.y, 0.031));
      });
      add(mat.baja, both((s) => rod(RA.clone().add(v(-0.044, s * 0.022, 0.03)), RA.clone().add(v(0.044, s * 0.022, 0.03)), 0.0032, 0.0032, 8)));
    });

    piece('girBelakang', [-0.62, 0, -0.3], (add) => {
      add(mat.kuningan, plateAt(RA.clone().setZ(-0.082), gear(42, 0.085, [[0, 0, 0.03], ...times(6, (k) => { const a = (k + 0.5) / 6 * TAU; return [Math.cos(a) * 0.0655, Math.sin(a) * 0.0655, 0.0095]; })]), 0.0055, 0.0008, 10));
      add(mat.baja, times(6, (k) => { const a = k / 6 * TAU; return nut(RA.clone().add(v(Math.cos(a) * 0.042, Math.sin(a) * 0.042, -0.0845)), LEFT, 0.0062, 0.005); }));
    });

    piece('girDepan', [-0.12, 0.08, -0.36], (add) => {
      add(mat.baja, plateAt(OUT.clone().setZ(-0.082), gear(14, 0.0286, [[0, 0, 0.0085]]), 0.0058, 0.0008, 8)); add(mat.gelap, rod(OUT.clone().setZ(-0.064), OUT.clone().setZ(-0.093), 0.0085)); add(mat.krom, nut(OUT.clone().setZ(-0.0855), LEFT, 0.014, 0.006));
    });

    piece('rantai', [-0.3, 0.02, -0.52], (add) => {
      // lintasan melingkari kedua gir, lalu dibagi rata menjadi mata rantai 12,7 mm
      const a = OUT, b = RA, ra = 0.0286, rb = 0.085, dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), base = Math.atan2(dy, dx), beta = Math.asin((rb - ra) / D);
      const run = Math.sqrt(D * D - (rb - ra) * (rb - ra)), arcA = Math.PI - 2 * beta, arcB = Math.PI + 2 * beta, L = 2 * run + ra * arcA + rb * arcB, n = Math.round(L / 0.0127 / 2) * 2;
      const at = (s) => {
        const top = base - Math.PI / 2 - beta, low = base + Math.PI / 2 + beta; // sudut titik singgung atas dan bawah
        const P = (c, r, t) => v(c.x + Math.cos(t) * r, c.y + Math.sin(t) * r, -0.082);
        s = (s % L + L) % L;
        if (s < run) return P(a, ra, top).lerp(P(b, rb, top), s / run);
        s -= run; if (s < rb * arcB) return P(b, rb, top - s / rb + 0);
        s -= rb * arcB; if (s < run) return P(b, rb, low).lerp(P(a, ra, low), s / run);
        s -= run; return P(a, ra, low - s / ra);
      };
      const link = (w) => poly([[-0.0064, -0.0046, 0.004], [-0.003, -0.0052, 0.003], [0, -0.0038, 0.003], [0.003, -0.0052, 0.003], [0.0064, -0.0046, 0.004], [0.0064 + w, 0, 0.004], [0.0064, 0.0046, 0.004], [0.003, 0.0052, 0.003], [0, 0.0038, 0.003], [-0.003, 0.0052, 0.003], [-0.0064, 0.0046, 0.004], [-0.0064 - w, 0, 0.004]], 0.003);
      const flat = new T.ExtrudeGeometry(link(0.0042), { depth: 0.0014, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.0007);
      times(n, (i) => {
        const p = at(i * L / n), q = at((i + 1) * L / n), m = p.clone().add(q).multiplyScalar(0.5), d = q.clone().sub(p), z = i % 2 ? 0.0066 : 0.0048;
        add(i % 2 ? mat.baja : mat.kuningan, both((s) => lay(flat.clone(), m.clone().setZ(-0.082 + s * z), RIGHT, d)));
        add(mat.baja, rod(p.clone().setZ(-0.0895), p.clone().setZ(-0.0745), 0.0036, 0.0036, 7));
      });
    });

    /* ---------- Mesin ---------- */
    const fin = (w, d, hr) => plate(hole(rect(w, d, 0.024), 0, 0, hr), 0.0038, 0.0008, 5);
    piece('bakMesin', [0.02, -0.02, 0.12], (add) => {
      const outline = [[0.2, 0.262, 0.04], [0.214, 0.335, 0.05], [0.198, 0.428, 0.02], [0.05, 0.442, 0.02], [-0.03, 0.432, 0.04], [-0.128, 0.42, 0.05], [-0.15, 0.35, 0.05], [-0.138, 0.262, 0.05], [-0.07, 0.224, 0.04], [0.13, 0.214, 0.05]];
      add(mat.alu, plate(poly(outline, 0.03), 0.13, 0.011, 6), times(5, (i) => boxAt(v(0.03, 0.216, -0.044 + i * 0.022), 0.21, 0.016, 0.004, 0.0015)), rod(v(0.224, 0.318, -0.03), v(0.224, 0.318, 0.03), 0.016), rod(v(-0.118, 0.232, -0.076), v(-0.118, 0.232, 0.076), 0.014));
      add(mat.gelap, plate(poly(outline.map(([x, y, r]) => [0.03 + (x - 0.03) * 1.012, 0.325 + (y - 0.325) * 1.016, r]), 0.03), 0.003, 0.0005, 6));
      add(mat.poles, turn([[0.08, 0], [0.08, 0.012], [0.0745, 0.022], [0.048, 0.031], [0.03, 0.033], [0.028, 0.0295], [0, 0.0295]], CRANK.clone().setZ(-0.064), LEFT, 40));
      add(mat.krom, times(5, (k) => { const a = (k + 0.3) / 5 * TAU; return nut(CRANK.clone().add(v(Math.cos(a) * 0.071, Math.sin(a) * 0.071, -0.084)), LEFT, 0.005, 0.005); }), nut(v(0.05, 0.212, 0.0), v(0, -1), 0.0105, 0.007), rod(v(0.224, 0.318, -0.045), v(0.224, 0.318, 0.045), 0.006));
      // tuas persneling
      add(mat.baja, rod(v(-0.045, 0.272, -0.06), v(-0.045, 0.272, -0.112), 0.0065)); add(mat.krom, pipe([v(-0.045, 0.272, -0.108), v(0.03, 0.262, -0.122), v(0.098, 0.27, -0.134)], 0.0062, 0.03, 10), rod(v(0.098, 0.27, -0.13), v(0.098, 0.27, -0.145), 0.0055)); add(mat.karet, rod(v(0.098, 0.27, -0.142), v(0.098, 0.27, -0.192), 0.0105, 0.0105, 14));
    });
    piece('bakMesin', [0.02, -0.02, 0.62], (add) => {
      const cover = [[0.18, 0.285, 0.05], [0.186, 0.372, 0.05], [0.1, 0.412, 0.05], [0.0, 0.424, 0.07], [-0.088, 0.402, 0.05], [-0.1, 0.3, 0.05], [-0.04, 0.256, 0.05], [0.1, 0.25, 0.05]];
      add(mat.poles, plateAt(v(0, 0, 0.082), poly(cover, 0.04), 0.035, 0.008, 7), turn([[0.061, 0], [0.0595, 0.009], [0.052, 0.0145], [0.034, 0.016], [0.032, 0.0135], [0, 0.0135]], CLUTCH.clone().setZ(0.0985), RIGHT, 40), turn([[0.029, 0], [0.028, 0.006], [0.022, 0.009], [0, 0.0095]], CRANK.clone().add(v(0.012, 0, 0.0985)), RIGHT, 28));
      add(mat.krom, [[0.163, 0.29], [0.17, 0.362], [0.095, 0.397], [0.062, 0.268], [-0.034, 0.273], [-0.084, 0.318], [-0.074, 0.388]].map(([x, y]) => nut(v(x, y, 0.0965), RIGHT, 0.0048, 0.005)));
      add(mat.plastik, turn([[0.0155, 0], [0.0155, 0.004], [0.0125, 0.006], [0.0125, 0.017], [0.0105, 0.019], [0, 0.019]], v(-0.03, 0.412, 0.084), v(-0.25, 1, 0.12), 12));
      // engkol kaki
      const k = v(-0.066, 0.308, 0);
      add(mat.baja, rod(k.clone().setZ(0.09), k.clone().setZ(0.128), 0.0095)); add(mat.krom, pipe([k.clone().setZ(0.122), k.clone().add(v(-0.012, 0.03, 0.128)), v(-0.13, 0.455, 0.142), v(-0.134, 0.47, 0.16)], 0.0078, 0.02, 12), rod(v(-0.134, 0.47, 0.154), v(-0.134, 0.472, 0.226), 0.0075)); add(mat.karet, rod(v(-0.134, 0.47, 0.168), v(-0.134, 0.472, 0.222), 0.0115, 0.0115, 14));
    });

    piece('kopling', [0.02, 0.02, 0.4], (add) => {
      const at = (z) => CLUTCH.clone().setZ(z);
      add(mat.baja, plateAt(at(0.0695), gear(60, 0.0585, [[0, 0, 0.012]]), 0.006, 0.0006, 6));
      const seg = (a0, a1) => { const s = new T.Shape(); s.absarc(0, 0, 0.0555, a0, a1, false); s.absarc(0, 0, 0.0515, a1, a0, true); s.closePath(); return s; };
      add(mat.poles, plateAt(at(0.0745), hole(round(0.0555), 0, 0, 0.012), 0.004, 0.0006, 12), times(10, (k) => plateAt(at(0.0865), seg((k + 0.12) / 10 * TAU, (k + 0.88) / 10 * TAU), 0.022, 0.0006, 5)));
      times(6, (i) => add(i % 2 ? mat.baja : mat.kampas, turn([[0.02, 0], [i % 2 ? 0.0475 : 0.0505, 0], [i % 2 ? 0.0475 : 0.0505, 0.0026], [0.02, 0.0026], [0.02, 0]], at(0.0772 + i * 0.0029), RIGHT, 32)));
      add(mat.poles, turn([[0.045, 0], [0.045, 0.003], [0.04, 0.005], [0.012, 0.005], [0.012, 0.007], [0, 0.007]], at(0.0945), RIGHT, 32));
      times(4, (k) => { const a = (k + 0.5) / 4 * TAU, p = at(0.0985).add(v(Math.cos(a) * 0.027, Math.sin(a) * 0.027)); add(mat.kuningan, turn([[0.0085, 0], [0.0085, 0.0035], [0.0045, 0.0035]], p, RIGHT, 16)); add(mat.krom, nut(p.clone().add(v(0, 0, 0.002)), RIGHT, 0.0052, 0.0045)); });
    });

    piece('porosEngkol', [0.42, 0.04, 0.12], (add) => {
      const web = poly([[-0.02, 0.036, 0.02], [0.02, 0.036, 0.02], [0.03, 0.005, 0.02], [0.046, -0.02, 0.02], [0.03, -0.045, 0.026], [-0.03, -0.045, 0.026], [-0.046, -0.02, 0.02], [-0.03, 0.005, 0.02]], 0.015);
      both((s) => add(mat.baja, plateAt(CRANK.clone().setZ(s * 0.0165), web, 0.014, 0.002, 7), turn([[0.0125, 0.02], [0.0125, 0.045], [0.0105, 0.047], [0.0105, 0.066], [0, 0.066]], CRANK, v(0, 0, s), 22)));
      add(mat.poles, rod(CRANK.clone().add(v(0, 0.022, -0.024)), CRANK.clone().add(v(0, 0.022, 0.024)), 0.0095), both((s) => turn([[0.0125, 0.025], [0.0265, 0.025], [0.0265, 0.036], [0.0125, 0.036]], CRANK, v(0, 0, s), 26)));
      add(mat.gelap, plateAt(CRANK.clone().setZ(0.052), gear(20, 0.0205, [[0, 0, 0.0108]]), 0.01, 0.0006, 6), both((s) => turn([[0.0165, 0.0245], [0.0225, 0.0245], [0.0225, 0.0365], [0.0165, 0.0365]], CRANK, v(0, 0, s), 26)));
    });

    piece('piston', [0.42, 0.2, 0.12], (add) => {
      const g = [0.0545, 0.06, 0.0655];
      add(mat.poles, turn([[0.0225, 0.028], [0.0275, 0.028], [0.0283, 0.033], ...g.flatMap((h) => [[0.0283, h], [0.0262, h + 0.0002], [0.0262, h + 0.002], [0.0283, h + 0.0022]]), [0.0283, 0.0705], [0.0272, 0.072], [0, 0.072]], C(0), cUp, 36), rod(C(0.045, 0, -0.0265), C(0.045, 0, 0.0265), 0.0068));
      add(mat.gelap, g.map((h) => turn([[0.0262, 0], [0.0289, 0], [0.0289, 0.0016], [0.0262, 0.0016]], C(h + 0.0003), cUp, 36)));
      // batang piston
      const top = C(0.045), low = CRANK.clone().add(v(0, 0.022)), d = top.clone().sub(low), len = d.length(), s = poly([[-0.008, 0.012, 0.004], [-0.006, len - 0.01, 0.003], [0.006, len - 0.01, 0.003], [0.008, 0.012, 0.004]], 0.003);
      const rodPlace = (gm) => lay(gm, low.clone(), RIGHT, v(d.y, -d.x));
      add(mat.baja, rodPlace(plate(s, 0.0085, 0.001)), rodPlace(plate(hole(round(0.0185), 0, 0, 0.0096), 0.0125, 0.0012, 12)), rodPlace(plate(hole(round(0.0112), 0, 0, 0.0069), 0.0125, 0.0012, 10).translate(0, len, 0)));
    });

    piece('blokSilinder', [0.02, 0.18, 0.12], (add) => {
      add(mat.blok, turn([[0.0288, 0], [0.047, 0], [0.047, 0.086], [0.0288, 0.086], [0.0288, 0]], C(0), cUp, 40), lay(plate(hole(rect(0.13, 0.12, 0.02), 0, 0, 0.0292), 0.009, 0.0015, 6), C(0.005), cUp, cFront),
        times(7, (i) => lay(fin(0.15, 0.14, 0.0465), C(0.0155 + i * 0.0112), cUp, cFront)), lay(box(0.052, 0.03, 0.082, 0.006), C(0.043, 0, -0.056), cUp, cFront));
      add(mat.krom, both((a) => both((b) => rod(C(-0.004, a * 0.042, b * 0.041), C(0.087, a * 0.042, b * 0.041), 0.0042, 0.0042, 8))));
    });

    piece('kepalaSilinder', [0.02, 0.36, 0.12], (add) => {
      add(mat.alu, lay(plate(rect(0.108, 0.1, 0.022), 0.07, 0.003, 6), C(0.123), cUp, cFront), times(5, (i) => lay(plate(rect(0.156 - Math.abs(i - 1) * 0.004, 0.146, 0.026), 0.0038, 0.0008, 5), C(0.095 + i * 0.0122), cUp, cFront)));
      add(mat.poles, lay(plate(rect(0.114, 0.106, 0.018), 0.042, 0.006, 6), C(0.176), cUp, cFront), both((s) => turn([[0.0235, 0], [0.0235, 0.008], [0.0205, 0.012], [0, 0.012]], C(0.178, s * 0.056), cFront.clone().multiplyScalar(s), 28)), turn([[0.031, 0], [0.031, 0.006], [0.027, 0.01], [0, 0.0105]], C(0.166, 0, -0.052), LEFT, 30));
      add(mat.krom, both((a) => both((b) => nut(C(0.196, a * 0.042, b * 0.039), cUp, 0.0068, 0.007))), both((s) => nut(C(0.178, s * 0.067), cFront.clone().multiplyScalar(s), 0.0085, 0.006)));
      add(mat.gelap, rod(C(0.112, 0.05), C(0.106, 0.086), 0.0225, 0.0235, 24), rod(C(0.122, -0.05), C(0.128, -0.079), 0.021, 0.021, 24));
    });

    // Busi miring keluar di sisi kanan kepala silinder.
    const plugAt = C(0.118, 0.014, 0.0555), plugDir = v(0.12, 0.44, 0.88).normalize(), onPlug = (h) => plugAt.clone().addScaledVector(plugDir, h);
    piece('busi', [0.06, 0.52, 0.34], (add) => {
      add(mat.baja, rod(onPlug(-0.034), onPlug(-0.006), 0.0058, 0.0058, 14), times(7, (i) => turn([[0.0058, 0], [0.0068, 0.0012], [0.0058, 0.0024]], onPlug(-0.031 + i * 0.0032), plugDir, 14)), nut(onPlug(0.002), plugDir, 0.0118, 0.0105), turn([[0.0094, 0], [0.0094, 0.004], [0.0082, 0.0055]], onPlug(0.0122), plugDir, 20), hose([onPlug(-0.034).add(v(0.0048, 0, 0)), onPlug(-0.0405).add(v(0.0042, 0, 0)), onPlug(-0.041)], 0.0013, 6));
      add(mat.kuningan, turn([[0.007, 0], [0.0098, 0.0005], [0.0098, 0.0022], [0.007, 0.0028]], onPlug(-0.001), plugDir, 20), rod(onPlug(-0.038), onPlug(-0.032), 0.0013, 0.0013, 8));
      add(mat.keramik, turn([[0.0074, 0], [0.0072, 0.006], [0.0062, 0.009], ...times(4, (i) => [[0.0062, 0.011 + i * 0.0045], [0.0068, 0.012 + i * 0.0045], [0.0068, 0.0135 + i * 0.0045], [0.0062, 0.0145 + i * 0.0045]]).flat(), [0.0054, 0.033], [0.003, 0.0335]], onPlug(0.0165), plugDir, 20));
      add(mat.poles, turn([[0.003, 0], [0.003, 0.002], [0.0042, 0.003], [0.0042, 0.007], [0.003, 0.0085], [0, 0.0085]], onPlug(0.0495), plugDir, 14));
    });

    piece('koil', [0.14, 0.62, 0.3], (add) => {
      const at = v(0.215, 0.7, 0.03);
      add(mat.plastik, boxAt(at, 0.05, 0.034, 0.034, 0.006, -0.25)); add(mat.baja, boxAt(at, 0.03, 0.05, 0.016, 0.001, -0.25), boxAt(v(0.208, 0.727, 0.026), 0.022, 0.034, 0.004, 0.001, -0.2), boxAt(v(0.208, 0.742, 0.016), 0.022, 0.004, 0.024, 0.001, -0.2)); add(mat.krom, nut(v(0.21, 0.722, 0.027), RIGHT, 0.005, 0.005));
      add(mat.merah, hose([at.clone().add(v(0.02, -0.012, 0.01)), v(0.262, 0.668, 0.062), v(0.262, 0.636, 0.118), onPlug(0.092).add(v(0.012, 0.008, 0)), onPlug(0.07)], 0.0042, 8));
      add(mat.karet, turn([[0.0085, 0.03], [0.0112, 0.031], [0.0112, 0.04], [0.0098, 0.044], [0.0098, 0.07], [0.0065, 0.078], [0, 0.078]], plugAt, plugDir, 20));
    });

    piece('karburator', [-0.34, 0.24, 0.2], (add) => {
      const a = C(0.128, -0.079), m = v(0.024, 0.5845), b = v(-0.038, 0.5895), up = v(0.09, 1);
      add(mat.karet, rod(a, m, 0.0205, 0.0215, 24)); add(mat.baja, [a.clone().lerp(m, 0.2), a.clone().lerp(m, 0.85)].map((p) => aim(new T.CylinderGeometry(0.0232, 0.0232, 0.006, 24), p, m.clone().sub(a))));
      add(mat.alu, rod(m, b, 0.0225, 0.0245, 26), boxAt(v(-0.004, 0.585), 0.042, 0.05, 0.046, 0.006, -0.08), boxAt(v(-0.006, 0.5475), 0.05, 0.036, 0.052, 0.008, -0.08), boxAt(v(-0.0055, 0.5655), 0.056, 0.005, 0.058, 0.002, -0.08), turn([[0.0195, 0], [0.0195, 0.036], [0.018, 0.038]], v(-0.002, 0.605), up, 26));
      add(mat.plastik, turn([[0.0212, 0], [0.0212, 0.012], [0.017, 0.016], [0.006, 0.018], [0.006, 0.03], [0, 0.03]], v(0.0015, 0.64), up, 20), boxAt(v(-0.02, 0.61, 0.03), 0.026, 0.008, 0.006, 0.002, 0.6));
      add(mat.kuningan, nut(v(-0.007, 0.5305), v(0, -1), 0.0095, 0.009), rod(v(0.006, 0.578, 0.022), v(0.008, 0.576, 0.042), 0.0036), nut(v(0.008, 0.576, 0.036), RIGHT, 0.0055, 0.004), rod(v(-0.014, 0.572, -0.02), v(-0.016, 0.574, -0.044), 0.0042), both((s) => nut(v(-0.006 + s * 0.02, 0.531, 0.02), v(0, -1), 0.0032, 0.003)));
    });

    piece('saringanUdara', [-0.56, 0.3, 0.12], (add) => {
      const at = v(-0.162, 0.6);
      add(mat.karet, rod(v(-0.037, 0.5895), v(-0.092, 0.597), 0.0245, 0.031, 26)); add(mat.baja, aim(new T.CylinderGeometry(0.0265, 0.0265, 0.006, 26), v(-0.044, 0.5905), v(-1, 0.12)));
      add(mat.plastik, boxAt(at, 0.14, 0.15, 0.108, 0.016), both((s) => [boxAt(at.clone().add(v(0, 0.064, s * 0.058)), 0.128, 0.01, 0.016, 0.004), boxAt(at.clone().add(v(0, -0.064, s * 0.058)), 0.128, 0.01, 0.016, 0.004), both((k) => boxAt(at.clone().add(v(k * 0.06, 0, s * 0.058)), 0.01, 0.132, 0.016, 0.004))]));
      add(mat.kertas, both((s) => times(15, (i) => boxAt(at.clone().add(v(-0.049 + i * 0.007, 0, s * 0.056)), 0.0042, 0.118, 0.014, 0.0016))));
    });

    piece('knalpot', [0.02, -0.02, 0.46], (add) => {
      add(mat.krom, pipe([C(0.107, 0.082), v(0.268, 0.514, 0.014), v(0.318, 0.44, 0.05), v(0.314, 0.31, 0.092), v(0.25, 0.212, 0.134), v(0.1, 0.182, 0.154), v(-0.1, 0.184, 0.16), v(-0.225, 0.199, 0.166)], 0.0168, 0.085, 20));
      const a = v(-0.21, 0.198, 0.1655), d = v(-0.648, 0.074, 0.014).normalize(), on = (h) => a.clone().addScaledVector(d, h);
      add(mat.krom, turn([[0.0175, 0], [0.021, 0.02], [0.036, 0.1], [0.0445, 0.155], [0.0455, 0.18], [0.0455, 0.56], [0.043, 0.585], [0.03, 0.615], [0.022, 0.618], [0.022, 0.64], [0.0185, 0.64], [0.0185, 0.61]], a, d, 40), aim(new T.CylinderGeometry(0.0205, 0.0205, 0.012, 24), C(0.107, 0.083), cFront.clone().add(v(0, -0.12))));
      add(mat.gelap, aim(new T.CylinderGeometry(0.018, 0.018, 0.004, 20), on(0.612), d), both((s) => aim(new T.CylinderGeometry(0.0468, 0.0468, 0.01, 40), on(s > 0 ? 0.2 : 0.52), d)));
      // pelindung panas berlubang memanjang
      const u = d.clone().cross(RIGHT).normalize(), w = u.clone().cross(d).normalize();
      add(mat.hitam, times(7, (i) => { const p = on(0.245 + i * 0.038).addScaledVector(w, w.z > 0 ? 0.0465 : -0.0465); return lay(plate(rect(0.026, 0.05, 0.006), 0.004, 0.001), p, RIGHT, d); }));
      add(mat.gelap, boxAt(v(-0.4, 0.262, 0.146), 0.03, 0.06, 0.006, 0.002, 0.2));
    });

    /* ---------- Kelistrikan ---------- */
    piece('aki', [-0.52, 0.34, 0.1], (add) => {
      const at = v(-0.312, 0.6);
      add(mat.plastik, boxAt(at, 0.124, 0.104, 0.076, 0.005), boxAt(at.clone().add(v(0, 0.053)), 0.118, 0.012, 0.07, 0.004));
      add(mat.label, both((s) => { const p = new T.PlaneGeometry(0.094, 0.074); if (s < 0) p.rotateY(Math.PI); return p.translate(at.x, at.y - 0.004, s * 0.0386); }));
      both((s) => { const t = at.clone().add(v(s * 0.043, 0.06, 0.018)); add(mat.baja, boxAt(t, 0.016, 0.014, 0.014, 0.002), nut(t.clone().add(v(0, 0, 0.007)), RIGHT, 0.0048, 0.004)); const red = s > 0; add(red ? mat.merah : mat.karet, boxAt(t.clone().add(v(0, 0.011)), 0.02, 0.01, 0.02, 0.003), hose([t.clone().add(v(0, 0.013)), t.clone().add(v(0.004, 0.036, -0.008)), t.clone().add(v(0.03, 0.058, -0.022))], 0.0036)); });
    });

    piece('lampuDepan', [0.62, 0.62, 0], (add) => {
      const at = v(0.478, 0.79), d = v(1, -0.05);
      add(mat.cat, turn([[0, -0.108], [0.03, -0.105], [0.058, -0.088], [0.077, -0.058], [0.0845, -0.02], [0.085, 0]], at, d, 40));
      add(mat.krom, turn([[0.085, -0.006], [0.0905, -0.004], [0.091, 0.006], [0.086, 0.013], [0.079, 0.014], [0.077, 0.006]], at, d, 44)); 
      const glass = turn([[0.079, 0.006], [0.074, 0.0115], [0.05, 0.0175], [0.025, 0.02], [0, 0.021]], at, d, 40), gp = glass.attributes.position, gu = glass.attributes.uv;
      for (let i = 0; i < gp.count; i++) gu.setXY(i, 0.5 - gp.getZ(i) / 0.164, 0.5 + (gp.getY(i) - at.y) / 0.164);
      add(mat.lensa, glass); add(mat.krom, both((s) => nut(v(0.452, 0.79, s * 0.084), v(0, 0, s), 0.0095, 0.024)));
      add(mat.hitam, rod(v(0.43, 0.715, 0), v(0.462, 0.7, 0), 0.008), turn([[0.02, 0], [0.036, 0.004], [0.036, 0.016], [0.03, 0.022], [0.012, 0.026], [0, 0.026]], v(0.46, 0.672, 0), v(1, -0.12), 28)); // klakson
    });

    const signal = (add, at, s, from) => {
      add(mat.krom, rod(from, at.clone().add(v(0, 0, -s * 0.02)), 0.0055, 0.0055, 10), turn([[0, -0.032], [0.014, -0.029], [0.025, -0.017], [0.0275, 0]], at, v(at.x > 0 ? 1 : -1, 0), 26));
      add(mat.lensaKuning, turn([[0.0268, 0], [0.0255, 0.009], [0.0165, 0.016], [0, 0.018]], at, v(at.x > 0 ? 1 : -1, 0), 26));
    };
    both((s) => piece('lampuSein', [0.52, 0.56, s * 0.2], (add) => signal(add, v(0.437, 0.79, s * 0.178), s, v(0.437, 0.79, s * 0.104)), 'lampuDepan'));
    both((s) => piece('lampuSein', [-0.56, 0.4, s * 0.2], (add) => signal(add, v(-0.838, 0.69, s * 0.142), s, v(-0.83, 0.69, s * 0.036)), 'lampuBelakang'));

    piece('lampuBelakang', [-0.66, 0.4, 0], (add) => {
      const at = v(-0.866, 0.7), p = v(-0.924, 0.6), t = -0.52;
      add(mat.krom, boxAt(at.clone().add(v(0.018, 0)), 0.04, 0.076, 0.112, 0.014, -0.12)); add(mat.lensaMerah, boxAt(at.clone().add(v(-0.012, 0.002)), 0.038, 0.066, 0.102, 0.018, -0.12));
      add(mat.hitam, rod(v(-0.862, 0.668, 0), p.clone().add(v(0.012, 0.02)), 0.0075)); add(mat.gelap, boxAt(p, 0.004, 0.076, 0.146, 0.0015, t));
      add(mat.plat, new T.PlaneGeometry(0.138, 0.068).rotateY(-Math.PI / 2).rotateZ(t).translate(p.x - 0.0026 * Math.cos(t), p.y - 0.0026 * Math.sin(t), 0));
    });

    piece('speedometer', [0.34, 1.02, 0], (add) => {
      const at = v(0.383, 0.955), d = v(-0.55, 0.835);
      add(mat.hitam, turn([[0, -0.052], [0.026, -0.05], [0.043, -0.036], [0.0475, -0.012], [0.0475, 0]], at, d, 36)); add(mat.krom, turn([[0.0475, -0.003], [0.051, -0.001], [0.051, 0.008], [0.046, 0.011], [0.0425, 0.004]], at, d, 40));
      add(mat.jam, lay(new T.CircleGeometry(0.0435, 40), at.clone().addScaledVector(d.clone().normalize(), 0.0045), d, RIGHT));
      add(mat.hitam, rod(v(0.405, 0.912), v(0.37, 0.872), 0.009), boxAt(v(0.344, 0.944, 0), 0.03, 0.018, 0.074, 0.006, 0.55)); add(mat.lensaKuning, ball(v(0.336, 0.957, 0.02), 0.006, 10)); add(mat.lensaMerah, ball(v(0.336, 0.957, -0.02), 0.006, 10)); add(mat.bening, ball(v(0.336, 0.957, 0), 0.006, 10));
    });

    /* ---------- Bodi ---------- */
    piece('tangki', [0.06, 0.9, 0], (add) => {
      const wide = along([[0, 0], [0.035, 0.042], [0.12, 0.08], [0.27, 0.112], [0.42, 0.12], [0.6, 0.108], [0.8, 0.088], [0.95, 0.064], [1, 0]]);
      const top = along([[0, 0.812], [0.035, 0.846], [0.12, 0.886], [0.27, 0.92], [0.42, 0.924], [0.6, 0.904], [0.8, 0.872], [0.95, 0.838], [1, 0.8]]), low = along([[0, 0.8], [0.06, 0.77], [0.2, 0.753], [0.5, 0.75], [0.85, 0.753], [0.95, 0.765], [1, 0.785]]);
      add(mat.tangki, loft(56, 64, (u, a) => {
        const t = top(u), b = low(u), mid = b + (t - b) * 0.42, c = Math.cos(a), s = Math.sin(a);
        const knee = u > 0.42 ? 0.13 * Math.sin(Math.min(1, (u - 0.42) / 0.4) * Math.PI / 2) * Math.exp(-Math.pow((s + 0.15) / 0.5, 2)) : 0; // cekungan lutut
        return v(0.306 - 0.452 * u, s > 0 ? mid + (t - mid) * pow(s, 0.92) : mid + (mid - b) * pow(s, 0.55), wide(u) * pow(c, 0.78) * (1 - knee));
      }));
      add(mat.krom, turn([[0.031, -0.006], [0.031, 0.002], [0.0285, 0.007], [0.012, 0.0095], [0, 0.0095]], v(0.118, 0.924), v(0.02, 1), 32)); add(mat.gelap, aim(new T.CylinderGeometry(0.0045, 0.0045, 0.002, 12), v(0.1185, 0.934), UP));
      add(mat.kuningan, rod(v(0.0, 0.752, 0.052), v(0.0, 0.727, 0.056), 0.0062), boxAt(v(0.0, 0.727, 0.062), 0.014, 0.012, 0.02, 0.003)); // keran bensin
    });

    piece('jok', [-0.12, 0.86, 0], (add) => {
      const wide = along([[0, 0], [0.03, 0.055], [0.1, 0.074], [0.35, 0.108], [0.6, 0.118], [0.9, 0.104], [0.975, 0.08], [1, 0]]), top = along([[0, 0.8], [0.03, 0.836], [0.1, 0.842], [0.3, 0.822], [0.48, 0.822], [0.62, 0.846], [0.85, 0.862], [0.96, 0.856], [1, 0.82]]);
      const low = along([[0, 0.775], [0.05, 0.759], [0.4, 0.756], [0.7, 0.766], [0.96, 0.788], [1, 0.8]]);
      add(mat.jok, loft(120, 40, (u, a) => {
        const rib = u > 0.12 && u < 0.92 ? 0.0032 * Math.pow(Math.abs(Math.sin((u - 0.12) / 0.8 * Math.PI * 17)), 0.6) : 0, t = top(u), b = low(u), mid = b + (t - b) * 0.45, c = Math.cos(a), s = Math.sin(a);
        return v(-0.096 - 0.646 * u, s > 0 ? mid + (t - mid) * pow(s, 0.72) + rib * Math.max(0, s) : mid + (mid - b) * pow(s, 0.4), wide(u) * pow(c, 0.6));
      }));
      const edge = (s) => times(15, (i) => { const u = 0.05 + i / 14 * 0.92; return v(-0.096 - 0.646 * u, low(u) + 0.0165, s * (wide(u) + 0.0012)); });
      add(mat.krom, both((s) => hose(edge(s), 0.0034, 6)));
    });

    const fender = (at, r, a0, a1, width, crown) => {
      const nu = 40, na = 14, skin = (lift) => loft(nu, na * 2, (u, a) => {
        const t = a / TAU, k = (t < 0.5 ? t * 4 - 1 : 3 - t * 4), inner = t < 0.5 ? 0 : lift, th = (a0 + (a1 - a0) * u) * Math.PI / 180, end = 1 - Math.pow(Math.abs(2 * u - 1), 14) * 0.45;
        const rr = r + crown * Math.cos(k * 1.45) - inner; return v(at.x + Math.cos(th) * rr, at.y + Math.sin(th) * rr, width * end * Math.sin(k * 1.45));
      });
      return skin(0.0022);
    };
    piece('spakbor', [0.5, 0.3, 0], (add) => {
      add(mat.krom, fender(FA, 0.307, 14, 158, 0.058, 0.022)); both((s) => add(mat.baja, rod(F(0.235, -0.012, s * 0.076), v(FA.x + Math.cos(2.02) * 0.316, FA.y + Math.sin(2.02) * 0.316, s * 0.054), 0.005), rod(F(0.02, 0.012, s * 0.1), v(FA.x + Math.cos(2.58) * 0.312, FA.y + Math.sin(2.58) * 0.312, s * 0.055), 0.0035, 0.0035, 8)));
    }, 'garpu');
    piece('spakbor', [-0.5, 0.3, 0], (add) => {
      add(mat.krom, fender(RA, 0.33, 58, 152, 0.066, 0.024)); add(mat.hitam, rod(v(-0.77, 0.783, 0), v(-0.8, 0.665, 0), 0.009), rod(v(-0.45, 0.74, 0), v(-0.47, 0.64, 0), 0.008), rod(v(-0.8, 0.69, -0.03), v(-0.8, 0.69, 0.03), 0.007), rod(v(-0.8, 0.69), v(-0.842, 0.69), 0.007));
    }, 'lampuBelakang');

    // Kabel dan selang hanya tampil saat motor utuh, karena ujung-ujungnya menempel pada komponen yang berbeda.
    const cables = piece(null, [0, 0, 0], (add) => {
      const g = v(0.31, 1.0, 0.19);
      add(mat.karet, hose([v(0.322, 1.022, 0.176), v(0.405, 0.985, 0.13), v(0.452, 0.86, 0.112), v(0.47, 0.7, 0.112), F(0.2, -0.03, 0.115), F(0.12, 0.05, 0.112), F(0.095, 0.092, 0.088)], 0.0036), // selang rem depan
        hose([g, v(0.36, 0.96, 0.1), v(0.33, 0.86, 0.055), v(0.24, 0.775, 0.045), v(0.08, 0.735, 0.045), v(0.02, 0.71, 0.02), v(0.0042, 0.672, 0)], 0.003), // kabel gas
        hose([v(0.31, 1.0, -0.19), v(0.38, 0.95, -0.12), v(0.362, 0.8, -0.065), v(0.31, 0.6, -0.06), v(0.24, 0.47, -0.055), v(0.2, 0.42, 0.03), v(0.06, 0.425, 0.095)], 0.003), // kabel kopling
        hose([v(0.4, 0.915, 0), v(0.462, 0.88, -0.05), v(0.5, 0.7, -0.118), F(0.2, -0.03, -0.115), F(0.04, -0.012, -0.112), F(0, 0, -0.062)], 0.003)); // kabel speedometer
    }, 'kabel');

    return { root, pieces, cables, mat };
  };
})(window.Motor);
