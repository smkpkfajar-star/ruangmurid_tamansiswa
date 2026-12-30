// Panel kanan Studio: dokumen rancangan, prompt, storyboard.md, dan prompt thumbnail.
(function (P) {
  var el = P.dom.el;
  var byId = P.dom.byId;
  var FORMATS = { rancangan: 'Rancangan bahan ajar A sampai E', templat: 'Storyboard templat pelatihan', atribut: 'Atribut media' };
  var mode = 'dokumen';
  var step = 'identitas'; // langkah yang sedang disunting
  var current = ''; // bagian dokumen yang sedang disunting, misalnya scene-2
  var prompt;

  function config() { return P.state.config; }
  function format() { return FORMATS[config().design.format] ? config().design.format : 'rancangan'; }
  function slug() { return P.format.slugify(config().identity.title); }

  var MODES = {
    prompt: {
      text: function () { return prompt.text; },
      copy: 'Salin Prompt', done: 'Prompt lengkap berhasil disalin ke clipboard.',
      note: function () { return ' · ' + prompt.sectionsCount + ' blok'; },
      files: [
        { id: 'download-md', label: 'Unduh .md', name: 'prompt-{slug}.md', mime: 'text/markdown', done: 'Berkas prompt (.md) berhasil diunduh.' },
        { id: 'download-txt', label: 'Unduh .txt', name: 'prompt-{slug}.txt', done: 'Berkas prompt (.txt) berhasil diunduh.' },
      ],
    },
    storyboard: {
      text: function () { return P.compileStoryboardTemplate(config()); },
      copy: 'Salin Storyboard', done: 'Kerangka storyboard berhasil disalin ke clipboard.',
      note: function () { return ''; },
      files: [{ id: 'download-storyboard', label: 'Unduh storyboard.md', name: 'storyboard-template-{slug}.md', mime: 'text/markdown', done: 'Kerangka storyboard.md pendamping berhasil diunduh.' }],
    },
    thumbnail: {
      text: function () { return P.compileThumbnailPrompt(config()); },
      copy: 'Salin Prompt Thumbnail', done: 'Prompt thumbnail disalin. Tempel ke AI pembuat gambar, misalnya ChatGPT atau Gemini.',
      note: function () { return ' · adegan dan warna diatur di F2'; },
      files: [{ id: 'download-thumbnail', label: 'Unduh prompt thumbnail (.txt)', name: 'prompt-thumbnail-{slug}.txt', done: 'Prompt thumbnail (.txt) berhasil diunduh.' }],
    },
  };

  /* ---------- Tombol tiap mode ---------- */

  function button(id, label, onclick, kind) { return el('button', { id: id, type: 'button', class: 'btn ' + (kind || 'btn-soft'), onclick: onclick }, label); }

  function download(m, file) {
    P.exporter.downloadTextFile(MODES[m].text(), file.name.replace('{slug}', slug()), file.mime);
    P.dom.toast(file.done);
  }

  function copyText() {
    var copied = mode;
    var text = MODES[mode].text();
    P.exporter.copyToClipboard(text).then(function (ok) {
      if (!ok) P.dom.toast('Browser menolak akses clipboard. Pakai tombol Unduh.');
      else if (copied === 'prompt' && prompt.missingFields.length) P.dom.toast('Prompt disalin, tetapi masih ada ' + prompt.missingFields.length + ' kolom wajib yang kosong.');
      else if (copied === 'thumbnail' && text.indexOf('[ISI:') !== -1) P.dom.toast('Prompt thumbnail disalin, tetapi masih ada bagian [ISI: …] yang perlu dilengkapi.');
      else P.dom.toast(MODES[copied].done);
    });
  }

  function renderActions() {
    var box = byId('preview-actions');
    if (mode !== 'dokumen') {
      box.replaceChildren.apply(box, [button('preview-copy', MODES[mode].copy, copyText, 'btn-accent')].concat(MODES[mode].files.map(function (f) {
        return button(f.id, f.label, function () { download(mode, f); });
      })));
      return;
    }
    var select = el('select', { id: 'doc-format', 'aria-label': 'Dokumen yang ditampilkan', onchange: function (e) { P.state.updatePromptConfig('design.format', e.target.value); byId('preview-doc').scrollTop = 0; } },
      Object.keys(FORMATS).map(function (id) { return el('option', { value: id }, FORMATS[id]); }));
    select.value = format();
    box.replaceChildren(select, button('preview-print', 'Cetak atau PDF', function () { P.exporter.print(config(), format()); }));
  }

  /* ---------- Isi ---------- */

  function editPart(part) {
    var scene = /^scene-(\d+)$/.exec(part.id);
    if (scene) P.designView.openScene(Number(scene[1]));
    P.studio.jumpTo({ step: part.step, fieldId: scene ? part.id + '-title' : '' });
  }

  function newPart(part) {
    var name = /^scene-/.test(part.id) ? 'scene ' + (Number(part.id.slice(6)) + 1) : { identitas: 'identitas', deskripsi: 'deskripsi', flowchart: 'flowchart', implementasi: 'implementasi', storyboard: 'storyboard' }[part.step];
    // Tabel tanpa judul bagian butuh ruang di atasnya untuk tombol Sunting.
    var bare = part.blocks[0].table && !/^scene-/.test(part.id);
    return el('section', { class: 'paper-part' + (bare ? ' bare' : ''), 'data-part': part.id }, part.id === 'judul' && format() === 'rancangan' ? null : el('button', { type: 'button', class: 'paper-edit', 'aria-label': 'Sunting ' + name, onclick: function () { editPart(part); } }, 'Sunting'), el('div', {}));
  }

  // Hanya bagian yang isinya berubah yang digambar ulang, supaya posisi gulir dan gambar tidak berkedip.
  function renderDoc() {
    var box = byId('preview-doc');
    var picture = P.exporter.flow(config());
    var parts = P.designDoc(config(), format());
    parts.forEach(function (part, i) {
      var html = P.docHtml(part.blocks, { flow: picture ? picture.svg : '' });
      var node = box.children[i];
      if (!node || node.dataset.part !== part.id) {
        var fresh = newPart(part);
        if (node) node.replaceWith(fresh); else box.append(fresh);
        node = fresh;
      }
      if (node.html !== html) { node.lastChild.innerHTML = html; node.html = html; }
    });
    while (box.children.length > parts.length) box.lastChild.remove();
  }

  function renderText() {
    var missing = prompt.missingFields;
    var text = MODES[mode].text();
    var stats = P.format.stats(text);
    byId('preview-meter').max = prompt.totalRequired;
    byId('preview-meter').value = prompt.totalRequired - missing.length;
    byId('preview-meter-text').textContent = (prompt.totalRequired - missing.length) + ' dari ' + prompt.totalRequired + ' kolom wajib terisi';
    byId('preview-warning-text').textContent = 'Masih ada ' + missing.length + ' kolom wajib yang belum diisi. Klik item di bawah untuk melengkapi sebelum menyalin prompt.';
    byId('preview-missing').replaceChildren.apply(byId('preview-missing'), missing.map(function (m) {
      return el('li', {}, el('button', { type: 'button', onclick: function () { P.studio.jumpTo(m); } }, P.studio.placeOf(m) + '. ' + m.label));
    }));
    byId('preview-text').innerHTML = P.format.escapeHtml(text).replace(/\[ISI: [^\]]+\]/g, '<mark>$&</mark>');
    byId('preview-stats').textContent = P.format.number(stats.chars) + ' karakter · ' + P.format.number(stats.words) + ' kata · ±' +
      P.format.number(stats.estimatedTokens) + ' token' + MODES[mode].note();
  }

  function render() {
    var doc = mode === 'dokumen';
    prompt = P.compilePrompt(config());
    P.studio.renderTabs(prompt.missingFields);
    ['preview-meter-row', 'preview-text', 'preview-stats'].forEach(function (id) { byId(id).hidden = doc; });
    byId('preview-doc').hidden = !doc;
    byId('preview-warning').hidden = doc || !prompt.missingFields.length;
    if (doc) renderDoc(); else renderText();
  }

  function show(next) {
    mode = next;
    ['dokumen'].concat(Object.keys(MODES)).forEach(function (m) { byId('mode-' + m).setAttribute('aria-pressed', String(m === mode)); });
    renderActions();
    render();
    byId('preview-text').scrollTop = 0;
  }

  // Menggulir kertasnya saja. Di ponsel kertas tidak punya gulir sendiri, jadi halamannya yang digulir saat panel dibuka.
  function scroll(id, page) {
    var box = byId('preview-doc');
    var part = box.querySelector('[data-part="' + id + '"]');
    if (!part || box.hidden || !box.offsetParent) return;
    if (box.scrollHeight > box.clientHeight + 1) box.scrollTop = part === box.firstChild ? 0 : part.offsetTop - 16;
    else if (page) (part === box.firstChild ? byId('studio-layout') : part).scrollIntoView({ block: 'start' });
  }

  function reveal(page) {
    var parts = P.designDoc(config(), format());
    var part = parts.filter(function (x) { return x.id === current; })[0] || parts.filter(function (x) { return x.step === step; })[0];
    if (part) scroll(part.id, page);
  }

  P.previewView = {
    show: show,
    showDoc: function (id) { config().design.format = id; show('dokumen'); P.state.emit(false); },
    download: function (m) { download(m, MODES[m].files[0]); },
    scrollTo: function (id) { current = id; scroll(id); },
    reveal: function () { reveal(true); },

    // Langkah F memperlihatkan promptnya, langkah lain memperlihatkan bagian dokumen yang sedang diisi.
    follow: function (id) {
      step = id;
      current = '';
      show(id === 'prompt' ? 'prompt' : 'dokumen');
      reveal(false);
    },

    init: function () {
      ['dokumen'].concat(Object.keys(MODES)).forEach(function (m) { byId('mode-' + m).addEventListener('click', function () { show(m); }); });
      byId('preview-fill').addEventListener('click', function () { P.studio.fill(); byId('preview-copy').focus(); });
      P.state.subscribe(function (c, structural) {
        if (structural) renderActions();
        render();
      });
      show('dokumen');
    },
  };
})(window.Portal = window.Portal || {});
