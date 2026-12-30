// Enam jenis aktivitas: pilihan, benarSalah, cocokkan, urutkan, kelompokkan, hitung.
// Setiap aktivitas menghitung jawaban yang tepat pada percobaan pertama, lalu memanggil ui.finish(tepat, jumlah).
window.Misi = window.Misi || {};
(function (M) {
  'use strict';
  const h = M.h = (tag, props, ...kids) => {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else if (v !== false && v != null) n.setAttribute(k, v);
    });
    n.append(...kids.flat(2).filter((x) => x != null && x !== false));
    return n;
  };
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // Urutan acak yang pasti berbeda dari kunci jawaban.
  const mixed = (n) => {
    const base = Array.from({ length: n }, (_, i) => i);
    let out = base;
    while (n > 1 && out.every((v, i) => v === i)) out = shuffle(base);
    return out;
  };
  const num = (n) => n.toLocaleString('id-ID');
  M.rupiah = (n) => (n < 0 ? '−' : '') + 'Rp' + num(Math.abs(n));

  const shake = (node) => { node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); };
  const mark = (node, good) => {
    node.classList.add(good ? 'right' : 'wrong');
    node.append(h('span', { class: 'mark' }, good ? '✓' : '✗', h('span', { class: 'sr' }, good ? ' tepat' : ' belum tepat')));
  };
  const recap = (right, total) => right === total ? 'Semuanya tepat pada percobaan pertama!' : right + ' dari ' + total + ' tepat pada percobaan pertama.';

  function quiz(list, ui, big) {
    let i = 0, right = 0;
    const show = () => {
      const q = list[i];
      ui.step('Soal ' + (i + 1) + ' dari ' + list.length);
      ui.clear();
      const order = big ? [0, 1] : shuffle(q.options.map((_, k) => k));
      const buttons = order.map((k, n) => h('button', { type: 'button', class: 'option' + (big ? (k ? ' no' : ' yes') : ''), 'data-key': n + 1, 'data-i': k, onclick: () => answer(k) },
        !big && h('span', { class: 'key', 'aria-hidden': 'true' }, 'ABCDE'[n]), h('span', { class: 'option-text' }, q.options[k])));
      const answer = (k) => {
        const good = k === q.right;
        if (good) right++;
        buttons.forEach((b) => { b.disabled = true; const bi = Number(b.dataset.i); if (bi === q.right) mark(b, true); else if (bi === k) mark(b, false); });
        ui.say(good, (good ? 'Tepat! ' : 'Belum tepat. ') + q.why);
        ui.next(i < list.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil', () => { i++; if (i < list.length) show(); else ui.finish(right, list.length); });
      };
      ui.body(h('div', { class: 'quiz' + (big ? ' big' : '') }, h('h3', { class: 'ask', tabindex: '-1' }, q.ask), h('div', { class: 'options' }, buttons)));
    };
    show();
  }

  M.activities = {
    pilihan: (act, ui) => quiz(act.soal.map((q) => ({ ask: q.tanya, options: q.opsi, right: q.benar, why: q.alasan })), ui),
    benarSalah: (act, ui) => quiz(act.pernyataan.map((q) => ({ ask: q.teks, options: ['Benar', 'Salah'], right: q.benar ? 0 : 1, why: q.alasan })), ui, true),

    cocokkan: (act, ui) => {
      const total = act.pasangan.length;
      const missed = new Set();
      let picked = null, found = 0;
      const choose = (side, i, button) => {
        if (picked && picked.side === side) {
          picked.button.setAttribute('aria-pressed', 'false');
          if (picked.button === button) { picked = null; return; }
          picked = null;
        }
        if (!picked) { picked = { side, i, button }; button.setAttribute('aria-pressed', 'true'); ui.play('klik'); return; }
        const pair = [picked.button, button];
        const left = side === 'L' ? i : picked.i;
        const good = picked.i === i;
        pair.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        picked = null;
        if (!good) { missed.add(left); pair.forEach(shake); ui.say(false, 'Belum cocok. Coba pasangan lain.'); return; }
        found++;
        pair.forEach((b) => { b.disabled = true; b.classList.add('locked', 'tone' + found); b.prepend(h('span', { class: 'pair-no' }, String(found), h('span', { class: 'sr' }, ' pasangan '))); });
        ui.step('Pasangan ' + found + ' dari ' + total);
        if (found < total) ui.say(true, 'Cocok! Lanjutkan ke pasangan berikutnya.');
        else { ui.say(true, 'Lengkap! ' + recap(total - missed.size, total)); ui.next('Lihat Hasil', () => ui.finish(total - missed.size, total)); }
      };
      const card = (side, text, i) => { const b = h('button', { type: 'button', class: 'pair', 'aria-pressed': 'false', 'data-side': side, onclick: () => choose(side, i, b) }, h('span', {}, text)); return b; };
      ui.step('Pasangan 0 dari ' + total);
      ui.body(h('div', { class: 'match rows' + total },
        h('div', { class: 'col', role: 'group', 'aria-label': 'Kolom kiri' }, act.pasangan.map((p, i) => card('L', p[0], i))),
        h('div', { class: 'col', role: 'group', 'aria-label': 'Kolom kanan' }, mixed(total).map((i) => card('R', act.pasangan[i][1], i)))));
    },

    urutkan: (act, ui) => {
      const total = act.langkah.length;
      const missed = new Set();
      let at = 0;
      const slots = act.langkah.map((_, i) => h('li', { class: i ? 'slot' : 'slot now' }, h('span', { class: 'slot-no' }, String(i + 1)), h('span', { class: 'slot-text' }, '…')));
      const pick = (i, button) => {
        if (i !== at) { missed.add(at); shake(button); ui.say(false, 'Belum tepat untuk nomor ' + (at + 1) + '. Coba pilih yang lain.'); return; }
        slots[at].querySelector('.slot-text').textContent = act.langkah[at];
        slots[at].classList.remove('now'); slots[at].classList.add('filled');
        button.disabled = true; button.classList.add('used');
        at++;
        ui.step('Urutan ' + at + ' dari ' + total);
        if (at < total) { slots[at].classList.add('now'); ui.say(true, 'Tepat! Sekarang pilih nomor ' + (at + 1) + '.'); return; }
        ui.say(true, 'Urutannya lengkap! ' + recap(total - missed.size, total));
        ui.next('Lihat Hasil', () => ui.finish(total - missed.size, total));
      };
      ui.step('Urutan 0 dari ' + total);
      ui.body(h('div', { class: 'order rows' + total }, h('ol', { class: 'slots', 'aria-label': 'Susunan jawaban' }, slots),
        h('div', { class: 'pool', role: 'group', 'aria-label': 'Pilihan' }, mixed(total).map((i, n) => { const b = h('button', { type: 'button', class: 'pair', 'data-key': n + 1, onclick: () => pick(i, b) }, h('span', {}, act.langkah[i])); return b; }))));
    },

    kelompokkan: (act, ui) => {
      const queue = shuffle(act.benda);
      let i = 0, right = 0;
      const now = h('p', { class: 'item', 'aria-live': 'polite' });
      const bins = act.wadah.map((name, w) => h('button', { type: 'button', class: 'bin', 'data-key': w + 1, onclick: () => drop(w) }, h('strong', {}, name), h('span', { class: 'chips' })));
      const show = () => { ui.step('Bahan ' + (i + 1) + ' dari ' + queue.length); now.textContent = queue[i][0]; now.classList.remove('pop'); void now.offsetWidth; now.classList.add('pop'); };
      const drop = (w) => {
        const [text, home] = queue[i];
        const good = w === home;
        if (good) right++; else shake(bins[w]);
        bins[home].querySelector('.chips').append(h('span', { class: 'chip ' + (good ? 'right' : 'wrong') }, (good ? '✓ ' : '✗ ') + text));
        ui.say(good, good ? 'Tepat! ' + text + ' masuk ke ' + act.wadah[home] + '.' : 'Belum tepat. ' + text + ' seharusnya masuk ke ' + act.wadah[home] + '.');
        i++;
        if (i < queue.length) { show(); return; }
        now.textContent = recap(right, queue.length);
        bins.forEach((b) => { b.disabled = true; });
        ui.next('Lihat Hasil', () => ui.finish(right, queue.length));
      };
      ui.body(h('div', { class: 'sort' }, now, h('div', { class: 'bins bins' + act.wadah.length }, bins)));
      show();
    },

    hitung: (act, ui) => {
      const sum = (rows) => rows.reduce((a, r) => a + r[1], 0);
      const cost = sum(act.biaya), income = sum(act.pendapatan), profit = income - cost;
      const name = profit < 0 ? 'rugi' : 'laba';
      const plus = (rows) => rows.map((r) => num(r[1])).join(' + ');
      const steps = [
        { ask: 'Berapa total biaya?', value: cost, cell: 'cost', hint: 'Jumlahkan semua biaya: ' + plus(act.biaya) + '.' },
        { ask: 'Berapa total pendapatan?', value: income, cell: 'income', hint: 'Jumlahkan semua pendapatan: ' + plus(act.pendapatan) + '.' },
        { ask: profit < 0 ? 'Berapa ruginya?' : 'Berapa labanya?', value: Math.abs(profit), cell: 'profit', hint: profit < 0 ? 'Rugi = biaya − pendapatan: ' + num(cost) + ' − ' + num(income) + '.' : 'Laba = pendapatan − biaya: ' + num(income) + ' − ' + num(cost) + '.' },
      ];
      let i = 0, right = 0, tries = 0, typed = '', open = true;
      const cells = {};
      const row = (label, key) => h('tr', { class: 'sum' }, h('th', { scope: 'row' }, label), cells[key] = h('td', {}, '…'));
      const rows = (list) => list.map((r) => h('tr', {}, h('th', { scope: 'row' }, r[0]), h('td', {}, M.rupiah(r[1]))));
      const book = h('table', { class: 'book' }, h('caption', {}, 'Catatan Usaha Bulan Ini'),
        h('tbody', {}, h('tr', { class: 'head' }, h('th', { colspan: 2, scope: 'colgroup' }, 'Biaya')), rows(act.biaya), row('Total biaya', 'cost')),
        h('tbody', {}, h('tr', { class: 'head' }, h('th', { colspan: 2, scope: 'colgroup' }, 'Pendapatan')), rows(act.pendapatan), row('Total pendapatan', 'income'), row(name === 'laba' ? 'Laba' : 'Rugi', 'profit')));
      const ask = h('h3', { class: 'ask', tabindex: '-1' }), view = h('output', { class: 'typed' });
      const check = h('button', { type: 'button', class: 'btn green', onclick: () => submit() }, 'Periksa');
      const pads = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '000', '0', '⌫'].map((k) => h('button', { type: 'button', class: 'digit', 'aria-label': k === '⌫' ? 'Hapus' : k, onclick: () => type(k) }, k));
      const draw = () => { view.textContent = 'Rp' + (typed ? num(Number(typed)) : ''); check.disabled = !typed || !open; pads.forEach((p) => { p.disabled = !open; }); };
      const type = (k) => { if (!open) return; typed = k === '⌫' ? typed.slice(0, -1) : (typed + k).replace(/^0+(?=\d)/, '').slice(0, 10); draw(); };
      const show = () => {
        ui.step('Hitungan ' + (i + 1) + ' dari ' + steps.length); ui.clear();
        ask.textContent = steps[i].ask; typed = ''; tries = 0; open = true;
        Object.values(cells).forEach((c) => c.classList.remove('now')); cells[steps[i].cell].classList.add('now');
        draw();
      };
      const submit = () => {
        if (!open || !typed) return;
        const s = steps[i], good = Number(typed) === s.value;
        tries++;
        if (!good && tries < 2) { shake(view); typed = ''; draw(); ui.say(false, 'Belum tepat. ' + s.hint); return; }
        if (good && tries === 1) right++;
        open = false; typed = String(s.value); draw();
        cells[s.cell].textContent = M.rupiah(s.value); cells[s.cell].classList.add('filled');
        ui.say(good, (good ? 'Tepat! ' : 'Jawabannya ' + M.rupiah(s.value) + '. ') + s.hint);
        ui.next(i < steps.length - 1 ? 'Hitungan Berikutnya' : 'Lihat Hasil', () => { i++; if (i < steps.length) show(); else ui.finish(right, steps.length); });
      };
      ui.key = (e) => {
        if (/^\d$/.test(e.key)) type(e.key);
        else if (e.key === 'Backspace') type('⌫');
        else if (e.key === 'Enter' && open && typed && !(e.target.closest && e.target.closest('button'))) submit();
        else return false;
        return true;
      };
      ui.body(h('div', { class: 'count' }, book, h('div', { class: 'calc' }, ask, view, h('div', { class: 'pads' }, pads), check)));
      show();
    },
  };
})(window.Misi);
