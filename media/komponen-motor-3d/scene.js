// Panggung 3D: cahaya, lantai bengkel, kamera, dan cara motor ditampilkan (utuh, tembus pandang, terurai, dirakit).
window.Motor = window.Motor || {};
(function (M) {
  'use strict';

  const RAD = Math.PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (x) => x * x * (3 - 2 * x);
  const wrap = (deg) => ((deg + 180) % 360 + 360) % 360 - 180;

  // opts: { still, onFrame(), onTap(id, titik), onHover(id, titik), onUse(), onLost(hilang) }
  M.stage = (canvas, opts) => {
    const T = window.THREE, still = opts.still, v = (x, y, z) => new T.Vector3(x, y, z);
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.05, 40);

    /* ---------- Pantulan dan cahaya ---------- */
    // Logam hanya tampak seperti logam bila ada yang dipantulkan: ruang gelap dengan deretan lampu panjang.
    const room = new T.Scene();
    const glow = (x, y, z, w, h, d, k, color = '#ffffff') => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ side: k < 0 ? T.BackSide : T.FrontSide }));
      m.material.color.set(color).multiplyScalar(Math.abs(k)); m.position.set(x, y, z); room.add(m);
    };
    glow(0, 4, 0, 22, 12, 22, -0.42, '#aebcbf'); glow(0, -1.96, 0, 22, 0.05, 22, 0.2, '#8d9896');
    glow(0, 9.8, 0, 4.5, 0.1, 13, 13); glow(10.8, 4.4, 1, 0.1, 5, 8, 4.4); glow(-10.8, 4.4, -1, 0.1, 5, 8, 3.4);
    glow(2, 4.8, 10.8, 13, 1.6, 0.1, 9); glow(-2, 4.8, -10.8, 13, 1.6, 0.1, 8);
    const reflect = () => { const p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(room).texture; p.dispose(); };
    const sun = new T.DirectionalLight('#fffaf0', 2.3); sun.position.set(1.7, 4.4, 2.2); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.004; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -1.8, near: 0.5, far: 9 });
    scene.add(sun);

    /* ---------- Lantai: garis kotak servis dan bayangan ---------- */
    const paint = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const flat = (w, d, material, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), material); m.position.y = y; m.renderOrder = -1; scene.add(m); return m; };
    flat(5, 5, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: paint(1024, (c, s) => {
      const u = s / 5, line = (x, y, w, h) => c.fillRect(s / 2 + x * u, s / 2 + y * u, w * u, h * u);
      c.fillStyle = '#e8b310'; line(-1.3, -0.68, 2.6, 0.045); line(-1.3, 0.635, 2.6, 0.045); line(-1.3, -0.68, 0.045, 1.36); line(1.255, -0.68, 0.045, 1.36);
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { c.globalAlpha = 0.25 + (i * 37 % 60) / 100; c.fillRect((i * 7919) % s, (i * 104729) % s, 1 + i % 4, 1 + i % 3); } // cat yang mulai aus
    }) }), 0.0015);
    const contact = flat(3.1, 1.7, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: '#0d1716', map: paint(256, (c, s) => {
      const blob = (x, y, rx, ry, a) => { c.save(); c.translate(x * s, y * s); c.scale(rx * s, ry * s); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.5, 'rgba(255,255,255,' + a * 0.45 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
      blob(0.5, 0.5, 0.44, 0.3, 0.42); blob(0.708, 0.5, 0.12, 0.09, 0.8); blob(0.292, 0.5, 0.13, 0.1, 0.8);
    }) }), 0.002);
    flat(9, 9, new T.ShadowMaterial({ opacity: 0.26, depthWrite: false }), 0.003).receiveShadow = true;

    /* ---------- Motor ---------- */
    // Komponen yang tidak sedang dipelajari digambar seperti kaca. Kedalamannya digambar lebih dulu supaya lapisan di belakangnya tidak menumpuk.
    const depthOnly = new T.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const glassMat = (color, low, high) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { warna: { value: new T.Color(color) }, tipis: { value: low }, tebal: { value: high } },
      vertexShader: 'varying vec3 n, w; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; w = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 warna; uniform float tipis, tebal; varying vec3 n, w; void main() { float f = 1.0 - abs(dot(normalize(n), normalize(w))); gl_FragColor = vec4(warna, mix(tipis, tebal, f * f));\n#include <colorspace_fragment>\n}' });
    const glass = glassMat('#38565c', 0.07, 0.6), glassHot = glassMat('#a86a00', 0.3, 0.9);
    // Kartu grafis butuh sekitar satu detik untuk menyiapkan bahan. Mulai sekarang dengan contoh kecil, sambil bentuk motor disusun.
    reflect();
    const contoh = new T.Scene(), dot = paint(4, (c) => c.fillRect(0, 0, 4, 4));
    [{}, { map: dot }, { map: dot, bumpMap: dot }].map((o) => new T.MeshStandardMaterial(o)).concat(depthOnly, glass).forEach((m) => { const mesh = new T.Mesh(new T.BoxGeometry(), m); mesh.receiveShadow = true; contoh.add(mesh); });
    renderer.compile(contoh, camera, scene); renderer.compile(scene, camera);
    const bike = M.build(); scene.add(bike.root);
    const lit = new Map(); // salinan bahan yang menyala
    const hot = (m) => { if (!lit.has(m)) { const c = m.clone(); c.emissive.set('#ffae00'); lit.set(m, c); } return lit.get(m); };

    // Saat motor diurai, komponen terluar lepas lebih dulu, bagian dalam mesin terakhir.
    const WAVE = [['jok', 'tangki', 'spakbor', 'lampuDepan', 'lampuSein', 'lampuBelakang', 'speedometer', 'setang'], ['rodaDepan', 'cakram', 'kaliper', 'rodaBelakang', 'tromol', 'girBelakang', 'rantai', 'knalpot', 'standar'], ['garpu', 'peredamKejut', 'lenganAyun', 'karburator', 'saringanUdara', 'aki', 'koil', 'rangka']];
    const parts = bike.pieces.map((p) => {
      const wave = WAVE.findIndex((w) => w.includes(p.id));
      p.meshes.forEach((m) => { const d = new T.Mesh(m.geometry, depthOnly); d.visible = false; d.renderOrder = 1; m.add(d); m.userData.depth = d; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); });
      const box = new T.Box3(); p.meshes.forEach((m) => box.union(m.geometry.boundingBox));
      return Object.assign(p, { wave: p.id ? (wave < 0 ? 3 : wave) : 2, terbang: 0, box });
    });
    const of = (ids) => parts.filter((p) => ids.includes(p.id));

    /* ---------- Keadaan ---------- */
    let warna = null, ada = null, hover = null, urai = 0, lamp = false; // warna/ada = Set, null berarti semua
    let width = 1, height = 1, ratio = 1, moved = true, raf = 0, last = 0, slow = 0;
    const view = { az: 35, el: 14, d: 3.4, x: 0, y: 0.52, z: 0 }, spin = { az: 0, el: 0 };
    let zoom = view.d, touched = false, wanted = null;
    const tweens = new Set();

    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const tween = (seconds, step, group) => new Promise((done) => {
      tweens.forEach((t) => { if (t.group === group) { tweens.delete(t); t.done(false); } });
      if (still || seconds <= 0) { step(1); ask(); done(true); return; }
      tweens.add({ t: 0, seconds, step, group, done }); ask();
    });

    const dress = () => {
      parts.forEach((p) => {
        const there = p.langkah === 'kabel' ? !urai && !ada : !ada || !p.langkah || ada.has(p.langkah), on = !warna || warna.has(p.id), h = hover && p.id === hover;
        p.group.visible = there;
        p.meshes.forEach((m) => {
          m.material = on ? (h || p.kilau ? hot(m.userData.asli) : m.userData.asli) : h ? glassHot : glass;
          m.renderOrder = on ? 0 : 2; m.castShadow = on; m.userData.depth.visible = !on;
        });
      });
      moved = true; ask();
    };
    const lepas = (p, e) => smooth(clamp(e * 2.05 - p.wave * 0.35, 0, 1)); // seberapa jauh satu potongan sudah lepas, 0 sampai 1
    const place = () => {
      parts.forEach((p) => p.group.position.copy(p.urai).multiplyScalar(lepas(p, urai) + p.terbang * 1.7));
      contact.material.opacity = 1 - smooth(urai); contact.visible = !ada || (ada.has('rodaDepan') && ada.has('rodaBelakang')); bike.cables.group.visible = !urai && !ada; moved = true;
    };

    /* ---------- Kamera ---------- */
    // Sudut-sudut semua potongan pada keadaan urai "e".
    const sudut = (list, e) => list.flatMap((p) => { const k = lepas(p, e), { min, max } = p.box; return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => v(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).addScaledVector(p.urai, k)); });
    // Jarak terdekat yang memuat semua titik, dengan ruang kosong di tepi layar (kiri, kanan, atas, bawah).
    const fit = (pts, az, el, [l, r, t, b] = [0, 0, 0, 0]) => {
      const a = az * RAD, e = el * RAD, z = v(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), x = v(Math.cos(a), 0, -Math.sin(a)), y = z.clone().cross(x);
      const tv = Math.tan(camera.fov * RAD / 2), th = tv * width / height, sx = Math.max(0.2, 1 - (l + r) / width), sy = Math.max(0.2, 1 - (t + b) / height);
      const mid = (axis) => { const q = pts.map((p) => p.dot(axis)); return (Math.min(...q) + Math.max(...q)) / 2; };
      const c = v(0, 0, 0).addScaledVector(x, mid(x)).addScaledVector(y, mid(y)).addScaledVector(z, mid(z));
      const d = pts.reduce((far, p) => { const q = p.clone().sub(c), n = q.dot(z); return Math.max(far, Math.abs(q.dot(x)) / (th * sx) + n, Math.abs(q.dot(y)) / (tv * sy) + n); }, 0);
      c.addScaledVector(x, (r - l) / width * th * d).addScaledVector(y, (t - b) / height * tv * d);
      return { az, el, d, x: c.x, y: c.y, z: c.z };
    };
    // Tujuan kamera. w = { az, el, ids, longgar, ruang, urai }. Tanpa ids, seluruh motor dimuat. urai = keadaan motor saat kamera tiba.
    const goalOf = (w) => {
      const g = fit(sudut(w.ids ? of(w.ids) : parts, w.urai === undefined ? urai : w.urai), w.az, w.el, w.ruang);
      g.d = clamp(g.d * (w.longgar || 1.04), w.ids ? 0.62 : 0.5, 12);
      return g;
    };
    const look = (w, seconds = 0.9) => {
      wanted = w; touched = false; spin.az = spin.el = 0;
      const a = Object.assign({}, view), g = goalOf(w), turn = wrap(g.az - a.az);
      return tween(seconds, (k) => { const s = smooth(k); ['el', 'd', 'x', 'y', 'z'].forEach((f) => { view[f] = a[f] + (g[f] - a[f]) * s; }); view.az = a.az + turn * s; zoom = view.d; }, 'kamera');
    };
    const use = () => { tweens.forEach((t) => { if (t.group === 'kamera') { tweens.delete(t); t.done(false); } }); if (!touched) { touched = true; if (opts.onUse) opts.onUse(); } };
    const turnBy = (az, el) => { view.az = wrap(view.az + az); view.el = clamp(view.el + el, -4, 84); };

    /* ---------- Gambar per bingkai ---------- */
    function frame(now) {
      raf = 0;
      const real = last ? now - last : 16, dt = Math.min(0.05, real / 1000); last = now;
      tweens.forEach((t) => { t.t = Math.min(1, t.t + dt / t.seconds); t.step(t.t); if (t.t === 1) { tweens.delete(t); t.done(true); } });
      if (!held && (Math.abs(spin.az) > 1 || Math.abs(spin.el) > 1)) { turnBy(spin.az * dt, spin.el * dt); spin.az *= Math.exp(-dt * 5); spin.el *= Math.exp(-dt * 5); } else if (!held) spin.az = spin.el = 0;
      if (Math.abs(zoom - view.d) > 0.002) view.d += (zoom - view.d) * (still ? 1 : 1 - Math.exp(-dt * 14)); else view.d = zoom;
      const a = view.az * RAD, e = view.el * RAD;
      camera.position.set(view.x + Math.sin(a) * Math.cos(e) * view.d, Math.max(0.03, view.y + Math.sin(e) * view.d), view.z + Math.cos(a) * Math.cos(e) * view.d);
      camera.lookAt(view.x, view.y, view.z); camera.updateMatrixWorld();
      if (moved) { renderer.shadowMap.needsUpdate = true; moved = false; }
      renderer.render(scene, camera);
      if (opts.onFrame) opts.onFrame();
      if (tweens.size || spin.az || spin.el || view.d !== zoom) {
        // Laptop lama: jika gerakannya tersendat, resolusi diturunkan sedikit demi sedikit.
        slow = real > 40 && real < 400 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 10 && ratio > 0.7) { slow = 0; ratio = Math.max(0.7, ratio - 0.2); renderer.setPixelRatio(ratio); }
        ask();
      } else last = 0;
    }

    /* ---------- Menunjuk komponen ---------- */
    const ray = new T.Raycaster(), spot = new T.Vector2();
    const hit = (x, y) => {
      spot.set(x / width * 2 - 1, 1 - y / height * 2); ray.setFromCamera(spot, camera);
      const seen = parts.filter((p) => p.id && p.group.visible), first = (list) => { const h = ray.intersectObjects(list.flatMap((p) => p.meshes), false)[0]; return h && h.object.userData.id; };
      return (warna && first(seen.filter((p) => warna.has(p.id)))) || first(seen);
    };
    // Jari tidak setepat kursor: jika meleset, periksa juga titik-titik di sekitarnya.
    const pick = (x, y, wide) => {
      const got = hit(x, y); if (got) return got;
      for (const r of [wide / 2, wide]) for (let i = 0; i < 8; i++) { const g = hit(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r); if (g) return g; }
      return null;
    };

    const fingers = new Map(); let held = false, tap = null, gap = 0, over = null;
    const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; };
    const setHover = (id, p) => { if (id === hover) { if (id && opts.onHover) opts.onHover(id, p); return; } hover = id; dress(); if (opts.onHover) opts.onHover(id, p); };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const p = at(e); fingers.set(e.pointerId, p); tap = fingers.size === 1 ? p : null; held = true; spin.az = spin.el = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* jari sudah terangkat */ }
      if (fingers.size === 2) { const [a, b] = [...fingers.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = at(e), old = fingers.get(e.pointerId);
      if (!old) { if (e.pointerType === 'mouse' && !over) over = requestAnimationFrame(() => { over = null; if (!held && opts.bisaTunjuk()) setHover(hit(p.x, p.y) || null, p); }); return; }
      if (tap && Math.hypot(p.x - tap.x, p.y - tap.y) > (e.pointerType === 'mouse' ? 4 : 9)) { tap = null; use(); setHover(null); }
      if (tap) return;
      const dx = p.x - old.x, dy = p.y - old.y, ms = Math.max(1, p.t - old.t); fingers.set(e.pointerId, p);
      if (fingers.size === 1) {
        const k = 210 / Math.max(320, Math.min(width, 900)); turnBy(-dx * k, dy * k * 0.8);
        if (!still) { const m = 0.6; spin.az = spin.az * m + (-dx * k / ms * 1000) * (1 - m); spin.el = spin.el * m + (dy * k * 0.8 / ms * 1000) * (1 - m); }
      } else if (fingers.size === 2) { const [a, b] = [...fingers.values()], g = Math.hypot(a.x - b.x, a.y - b.y); use(); zoom = view.d = clamp(view.d * gap / Math.max(20, g), 0.5, 12); gap = g; spin.az = spin.el = 0; }
      ask();
    });
    const lift = (e) => {
      const p = fingers.get(e.pointerId); if (!p) return;
      fingers.delete(e.pointerId); held = fingers.size > 0;
      if (e.type === 'pointerup' && tap) { const q = at(e); if (opts.onTap) opts.onTap(pick(q.x, q.y, e.pointerType === 'mouse' ? 8 : 18), q); }
      if (at(e).t - p.t > 90) spin.az = spin.el = 0; // jari berhenti dulu sebelum diangkat
      tap = null; ask();
    };
    canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
    canvas.addEventListener('pointerleave', () => { if (!held) setHover(null); });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); use(); zoom = clamp(zoom * Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * 0.0012), 0.5, 12); ask(); }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key], k = { '+': 0.88, '=': 0.88, '-': 1.14 }[e.key];
      if (!step && !k) return;
      e.preventDefault(); use(); if (step) turnBy(...step); else zoom = clamp(zoom * k, 0.5, 12); ask();
    });

    /* ---------- Kartu grafis berhenti lalu pulih ---------- */
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (opts.onLost) opts.onLost(true); });
    canvas.addEventListener('webglcontextrestored', () => { reflect(); moved = true; if (opts.onLost) opts.onLost(false); ask(); });

    place(); dress();

    const flash = { value: 0 };
    return {
      still, view, parts,
      get urai() { return urai; },
      ukuran(w, h) {
        if (w < 2 || h < 2) return;
        width = w; height = h; ratio = Math.min(window.devicePixelRatio || 1, 1.5); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        if (wanted && !touched) look(wanted, 0); else ask();
      },
      siap: () => renderer.compileAsync(scene, camera),
      skala: (w) => height / (2 * Math.tan(camera.fov * RAD / 2) * goalOf(w).d), // piksel per meter setelah kamera tiba
      lihat: look,
      // Satu putaran penuh untuk merayakan motor yang selesai.
      putar(seconds) { const from = view.az, g = goalOf({ az: from, el: 12, ruang: [0, 0, 6, 54] }), a = Object.assign({}, view); wanted = null; return tween(seconds, (k) => { const s = smooth(k), q = smooth(Math.min(1, k * 3)); ['el', 'd', 'x', 'y', 'z'].forEach((f) => { view[f] = a[f] + (g[f] - a[f]) * q; }); view.az = from + 360 * s; zoom = view.d; }, 'kamera'); },
      // Berwarna hanya untuk komponen di "ids", sisanya kaca. null = semua berwarna.
      warnai(ids) { warna = ids && new Set(ids); hover = null; dress(); },
      // Mode Rakit: hanya langkah di "ids" yang sudah terpasang. null = motor utuh.
      pasang(ids) { ada = ids && new Set(ids); place(); dress(); },
      setUrai(x, seconds = 0) { const a = urai; return tween(seconds, (k) => { urai = a + (x - a) * k; place(); if (k === 1 || k < 0.05) dress(); }, 'urai'); },
      terbang(step) {
        const mine = parts.filter((p) => p.langkah === step); mine.forEach((p) => { p.terbang = 1; });
        return tween(1, (k) => { mine.forEach((p) => { p.terbang = Math.pow(1 - k, 2.4); }); place(); }, 'rakit');
      },
      // Kilau kuning sebentar supaya mata menemukan komponen yang baru dipilih.
      kilau(cocok, seconds = 0.9) {
        parts.forEach((p) => { p.kilau = cocok(p); }); dress();
        return tween(seconds, (k) => { flash.value = 0.75 * (1 - k); lit.forEach((m) => { m.emissiveIntensity = flash.value; }); if (k === 1) { parts.forEach((p) => { p.kilau = false; }); lit.forEach((m) => { m.emissiveIntensity = 0.4; }); dress(); } }, 'kilau');
      },
      nyalakanLampu(on) { if (on === lamp) return; lamp = on; const m = bike.mat.lensa; m.emissive.set(on ? '#fff0c2' : '#000000'); m.emissiveIntensity = on ? 1.1 : 1; m.emissiveMap = on ? m.map : null; m.needsUpdate = true; ask(); },
      // Letak titik pada layar (piksel CSS), ikut bergeser saat motor diurai.
      layar(t, id) {
        const p = v(t[0], t[1], t[2]), own = id && parts.find((q) => q.id === id && Math.sign(q.box.getCenter(v(0, 0, 0)).z || t[2]) === Math.sign(t[2] || 1)) || (id && parts.find((q) => q.id === id));
        if (own) p.add(own.group.position);
        p.project(camera);
        return { x: (p.x + 1) / 2 * width, y: (1 - p.y) / 2 * height };
      },
      // Tepi kiri dan kanan sekelompok komponen pada layar, supaya nama tidak menutupinya.
      tepi(list) {
        const xs = of(list).flatMap((p) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (v(i & 1 ? p.box.max.x : p.box.min.x, i & 2 ? p.box.max.y : p.box.min.y, i & 4 ? p.box.max.z : p.box.min.z).add(p.group.position).project(camera).x + 1) / 2 * width));
        return [Math.min(...xs), Math.max(...xs)];
      },
      gambar: ask, renderer, scene, camera, // renderer, scene, camera, parts: untuk membuat gambar komponen di luar halaman ini
    };
  };
})(window.Motor);
