// Musik dan efek suara dibuat dengan Web Audio, jadi tidak ada berkas suara. Jika browser menolak, game tetap jalan tanpa suara.
window.Misi = window.Misi || {};
(function (M) {
  'use strict';
  const Context = window.AudioContext || window.webkitAudioContext;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const on = { musik: true, efek: true };
  let ctx, musicGain, noise, song, building;

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n) => 440 * Math.pow(2, (NOTE[n[0]] + (Number(n[1]) - 4) * 12 - 9) / 12);

  // Lagu asli 16 birama, tempo 96. Satu kolom = setengah ketukan, "-" = diam.
  const BEAT = 60 / 96;
  const MELODY = ('E5 - G5 - A5 G5 E5 -|C5 - E5 - D5 - C5 A4|A4 - C5 - D5 - C5 -|D5 - - E5 D5 - - -|' +
    'E5 - G5 - A5 G5 E5 -|C6 - A5 - G5 - E5 -|D5 - E5 - D5 - C5 A4|C5 - - - - - G4 A4|' +
    'C5 - C5 - A4 - C5 -|E5 - D5 - C5 - G4 -|D5 - E5 - D5 - A4 -|C5 - - - E5 - - -|' +
    'A5 - G5 - E5 - D5 -|G5 - E5 - D5 - - -|C5 - E5 - G4 - A4 -|C5 - - - - - - -').split('|');
  const CHORDS = 'C3 G3 E4|A2 E3 C4|F2 C3 A3|G2 D3 B3|C3 G3 E4|A2 E3 C4|F2 C3 A3|C3 G3 E4|F2 C3 A3|C3 G3 E4|D3 A3 F4|A2 E3 C4|F2 C3 A3|G2 D3 B3|C3 G3 E4|C3 G3 E4'.split('|').map((c) => c.split(' '));

  function tone(c, out, type, freq, at, length, volume, slide) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + length);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + length + 0.02);
  }
  function hiss(c, out, at, length, volume, type, freq) {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(volume, at); g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    s.connect(f); f.connect(g); g.connect(out); s.start(at, Math.random() * 0.5, length + 0.02);
  }

  const render = (off) => new Promise((ok, no) => { off.oncomplete = (e) => ok(e.renderedBuffer); const p = off.startRendering(); if (p && p.catch) p.catch(no); });
  // Lagu dirender sekali ke memori, birama demi birama, lalu diulang. Merender semuanya sekaligus terlalu berat untuk HP.
  async function buildSong() {
    const rate = ctx.sampleRate, bar = 4 * BEAT, size = Math.floor(MELODY.length * bar * rate);
    const loop = ctx.createBuffer(1, size, rate), out = loop.getChannelData(0);
    for (let b = 0; b < MELODY.length; b++) {
      const off = new Offline(1, Math.ceil((bar + 1) * rate), rate);
      const soft = off.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 3800; soft.connect(off.destination);
      MELODY[b].split(' ').forEach((n, i) => {
        if (n === '-') return;
        const at = i * BEAT / 2;
        tone(off, soft, 'sine', hz(n), at, 0.9, 0.3); tone(off, soft, 'sine', hz(n) * 4, at, 0.14, 0.07);
      });
      const [root, fifth, third] = CHORDS[b];
      [0, 2].forEach((beat) => tone(off, soft, 'triangle', hz(root), beat * BEAT, 0.8, 0.2));
      [fifth, third, fifth, third].forEach((n, i) => tone(off, soft, 'sine', hz(n), (i + 0.5) * BEAT, 0.5, 0.1));
      for (let i = 0; i < 8; i++) hiss(off, soft, i * BEAT / 2, 0.05, i % 2 ? 0.03 : 0.012, 'highpass', 5200);
      const part = (await render(off)).getChannelData(0), from = Math.round(b * bar * rate);
      for (let i = 0; i < part.length; i++) out[(from + i) % size] += part[i];
    }
    return loop;
  }

  function startMusic() {
    if (!ctx || song || building || !on.musik) return;
    building = true;
    buildSong().then((buffer) => {
      song = ctx.createBufferSource(); song.buffer = buffer; song.loop = true; song.connect(musicGain); song.start();
    }).catch(() => {}).then(() => { building = false; });
  }

  const SOUNDS = {
    klik: (t, o) => tone(ctx, o, 'sine', 620, t, 0.07, 0.16, 440),
    langkah: (t, o) => hiss(ctx, o, t, 0.07, 0.1, 'lowpass', 420 + Math.random() * 160),
    notifikasi: (t, o) => { tone(ctx, o, 'sine', 659, t, 0.28, 0.2); tone(ctx, o, 'sine', 988, t + 0.13, 0.42, 0.2); },
    benar: (t, o) => [523, 659, 784].forEach((f, i) => tone(ctx, o, 'triangle', f, t + i * 0.08, 0.32, 0.22)),
    salah: (t, o) => { tone(ctx, o, 'triangle', 262, t, 0.22, 0.2, 220); tone(ctx, o, 'triangle', 208, t + 0.16, 0.34, 0.2, 165); },
    bintang: (t, o) => [1047, 1319, 1568, 2093].forEach((f, i) => tone(ctx, o, 'sine', f, t + i * 0.055, 0.4, 0.13)),
    tepuk: (t, o) => { for (let i = 0; i < 90; i++) hiss(ctx, o, t + Math.random() * 1.9, 0.04, 0.05 + Math.random() * 0.09, 'bandpass', 900 + Math.random() * 1500); },
  };

  M.audio = {
    on,
    // Browser baru mengizinkan suara setelah sentuhan atau tombol pertama.
    unlock() {
      try {
        if (!ctx) {
          if (!Context) return;
          ctx = new Context();
          musicGain = ctx.createGain(); musicGain.gain.value = on.musik ? 0.42 : 0; musicGain.connect(ctx.destination);
          noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
          const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state !== 'running') Promise.resolve(ctx.resume()).catch(() => {});
        startMusic();
      } catch (e) { ctx = null; }
    },
    play(name) {
      if (!ctx || !on.efek || ctx.state !== 'running') return;
      try { SOUNDS[name](ctx.currentTime + 0.01, ctx.destination); } catch (e) { /* suara gagal tidak menghentikan game */ }
    },
    set(kind, value) {
      on[kind] = value;
      if (kind !== 'musik' || !ctx) return;
      musicGain.gain.setTargetAtTime(value ? 0.42 : 0, ctx.currentTime, 0.08);
      startMusic();
    },
    pause(hidden) { if (ctx) Promise.resolve(hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
    get state() { return { ctx: ctx ? ctx.state : 'none', playing: !!song }; },
  };
})(window.Misi);
