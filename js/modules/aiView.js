// Dialog "Isi dengan AI": permintaan disalin ke AI di tab lain, lalu jawabannya ditempel di sini.
(function (P) {
  var el = P.dom.el;
  var byId = P.dom.byId;
  var READY = 'Permintaannya ikut tersalin saat salah satu tombol ini ditekan.';
  // Langkah Studio yang memperlihatkan tiap bagian.
  var STEPS = { deskripsi: 'deskripsi', misi: 'flowchart', flowchart: 'flowchart', implementasi: 'implementasi' };
  var scene; // nomor scene, jika hanya satu scene yang ditulis ulang

  function picked() { return Array.from(byId('ai-parts').querySelectorAll('input:checked')).map(function (n) { return n.value; }); }

  // now = salinan harus selesai sebelum tab AI mengambil fokus. Mengembalikan false jika permintaannya belum bisa dibuat.
  function copyRequest(now) {
    var dialog = byId('ai-dialog');
    var status = byId('ai-copied');
    var title = P.text.clean(P.state.config.identity.title);
    var parts = scene === undefined ? picked() : ['scene'];
    if (!title || !parts.length) {
      status.textContent = title ? 'Centang dulu paling sedikit satu bagian.' : 'Isi judul media di langkah A dulu, supaya AI tahu apa yang harus ditulis.';
      return false;
    }
    var text = P.aiRequest(P.state.config, parts, scene);
    P.exporter.copyToClipboard(text, now).then(function (ok) {
      if (!ok) P.exporter.downloadTextFile(text, 'permintaan-ai.txt');
      status.textContent = ok
        ? 'Permintaan untuk "' + title + '" disalin. Jawaban AI nanti berbentuk kode, jadi salin saja semuanya.'
        : 'Browser menolak akses clipboard, jadi permintaannya diunduh sebagai permintaan-ai.txt.';
      dialog.scrollTop = dialog.scrollHeight; // langkah 3 sudah terlihat saat guru kembali dari tab AI
    });
    return true;
  }

  function apply() {
    var data;
    var result;
    try {
      data = P.readAiAnswer(byId('ai-answer').value);
      result = P.applyAi(P.state.config, data, scene);
    } catch (err) {
      byId('ai-error').textContent = err.message;
      byId('ai-apply').focus(); // papan ketik ponsel menutup, jadi pesannya terlihat
      return;
    }
    var filled = result.filled.join(', ');
    byId('ai-dialog').close();
    P.studio.load(result.config, data.terpotong
      ? 'Jawaban AI tampaknya terpotong. Yang terisi: ' + filled + '. Ulangi Isi dengan AI untuk sisanya.'
      : 'Jawaban AI dipakai: ' + filled + '. Periksa kebenaran isinya.');
    if (scene !== undefined) { byId('scene-' + scene + '-title').focus(); return; }
    // Tanpa ini guru tetap di langkah A yang tidak berubah, seolah-olah tidak terjadi apa-apa.
    var first = P.aiParts.filter(function (p) { return data[p.id]; })[0];
    P.studio.jumpTo({ step: first ? STEPS[first.id] || 'storyboard' : 'identitas' });
  }

  P.aiView = {
    // parts kosong berarti semua bagian.
    open: function (parts, index) {
      scene = index;
      var one = index !== undefined;
      var unit = P.mediaTypes[P.state.config.meta.genre].unit;
      byId('ai-title').textContent = one ? 'Tulis ulang Scene ' + (index + 1) + ' dengan AI' : 'Isi dengan AI';
      byId('ai-parts').replaceChildren(
        el('legend', {}, el('h3', {}, one ? '1. Hanya Scene ' + (index + 1) + ' yang ditulis ulang' : '1. Pilih bagian yang ditulis AI. Isi lamanya diganti, gambar tetap.')),
        el('div', { class: 'chips' }, one ? null : P.aiParts.map(function (p) {
          return el('label', { class: 'pick' }, el('input', { type: 'checkbox', value: p.id, checked: !parts || parts.indexOf(p.id) !== -1 }), el('span', {}, p.label.replace('misi', unit)));
        })));
      byId('ai-copied').textContent = READY;
      byId('ai-answer').value = '';
      byId('ai-error').textContent = '';
      byId('ai-dialog').showModal();
    },

    init: function () {
      byId('ai-open').addEventListener('click', function () { P.aiView.open(); });
      byId('ai-copy').addEventListener('click', function () { copyRequest(); });
      byId('ai-open-site').addEventListener('click', function (e) {
        if (e.target.tagName === 'A' && !copyRequest(true)) e.preventDefault();
      });
      // Ditangkap di seluruh dialog: sepulang dari tab AI, Ctrl+V bekerja tanpa mengeklik kotaknya dulu.
      byId('ai-dialog').addEventListener('paste', function (e) {
        e.preventDefault();
        byId('ai-answer').value = e.clipboardData.getData('text');
        apply();
      });
      byId('ai-apply').addEventListener('click', apply);
    },
  };
})(window.Portal = window.Portal || {});
