// Keluaran yang butuh browser: clipboard, unduhan, gambar, cetak, dan berkas proyek.
(function (P) {
  var byId = P.dom.byId;
  var MAX_IMAGE = 800; // piksel; lebarnya di kertas 8 cm, jadi tetap di atas 250 titik per inci

  function legacyCopy(text) {
    var focused = document.activeElement;
    var area = P.dom.el('textarea', { value: text, readonly: true, style: 'position:fixed;top:0;opacity:0' });
    // Di luar dialog modal yang terbuka, kolom ini tidak bisa menerima fokus.
    (document.querySelector('dialog[open]') || document.body).append(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    if (focused) focused.focus();
    return ok;
  }

  function download(content, filename, mime) {
    var url = URL.createObjectURL(new Blob([content], { type: mime }));
    var link = P.dom.el('a', { href: url, download: filename });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { if (img.naturalWidth) resolve(img); else reject(new Error()); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function draw(img, width, height, type) {
    var canvas = P.dom.el('canvas', { width: Math.round(width), height: Math.round(height) });
    var ctx = canvas.getContext('2d');
    // JPEG tidak punya bagian tembus pandang; tanpa alas putih hasilnya hitam.
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL(type, 0.8);
  }

  var pen = document.createElement('canvas').getContext('2d');
  function measure(text, bold) {
    pen.font = (bold ? 'bold ' : '') + '13px Arial, Helvetica, sans-serif';
    return pen.measureText(text).width;
  }

  var last = { key: '' };
  // Bagan alur dari isian saat ini; null jika kerangkanya kosong.
  function flow(config) {
    var outline = P.designOf(config).outline;
    var key = config.design.flowTheme + '\n' + outline;
    if (last.key !== key) last = { key: key, picture: P.flow.svg(outline, { theme: config.design.flowTheme, measure: measure }) };
    return last.picture;
  }
  function flowPng(config) {
    var picture = flow(config);
    if (!picture) return Promise.resolve(null);
    return loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(picture.svg)).then(function (img) { return draw(img, picture.width * 2, picture.height * 2, 'image/png'); });
  }

  P.exporter = {
    // navigator.clipboard tidak selalu ada di file:// atau http lokal, dan ditolak begitu tab lain mengambil fokus.
    // now = selesai saat itu juga, karena tombolnya sekaligus membuka tab lain.
    copyToClipboard: function (text, now) {
      if (now && legacyCopy(text)) return Promise.resolve(true);
      if (!navigator.clipboard) return Promise.resolve(legacyCopy(text));
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    },

    downloadTextFile: function (content, filename, mime) { download(content, filename, (mime || 'text/plain') + ';charset=utf-8'); },

    flow: flow,

    downloadFlow: function (config) {
      flowPng(config).then(function (url) {
        if (!url) { P.dom.toast('Kerangka alurnya masih kosong.'); return; }
        download(P.dataBytes(url), 'flowchart-' + P.format.slugify(config.identity.title) + '.png', 'image/png');
        P.dom.toast('Gambar bagan alur diunduh.');
      });
    },

    downloadWord: function (config, format) {
      var name = P.docName(config, format);
      // Bagan yang gagal digambar tidak boleh menggagalkan seluruh dokumen.
      return (format === 'rancangan' ? flowPng(config).catch(function () { return null; }) : Promise.resolve(null)).then(function (src) {
        var bytes = P.docxBytes(P.designDoc(config, format), { paper: config.design.paper, title: config.identity.title, author: config.hud.credits.author, flow: src && { src: src } });
        download(bytes, name, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        P.dom.toast('Dokumen Word diunduh: ' + name + (format === 'rancangan' && !src ? ' (tanpa gambar bagan)' : ''));
      });
    },

    // Dialog cetak browser juga menyediakan "Simpan sebagai PDF".
    print: function (config, format) {
      var root = document.documentElement;
      var area = byId('print-area');
      var title = document.title;
      var papers = P.designData.papers;
      var picture = flow(config);
      var page = P.dom.el('style', {}, '@page { size: ' + (papers[config.design.paper] || papers.A4).css + '; margin: 18mm; @bottom-center { content: "Halaman " counter(page) " dari " counter(pages); font: 9pt Arial, sans-serif; } }');
      area.innerHTML = P.designDoc(config, format).map(function (part) { return '<section>' + P.docHtml(part.blocks, { flow: picture ? picture.svg : '' }) + '</section>'; }).join('');
      document.head.append(page);
      root.classList.add('printing');
      document.title = P.docName(config, format).replace(/\.docx$/, ''); // menjadi nama berkas PDF
      function clean() {
        ['pointerdown', 'keydown'].forEach(function (type) { window.removeEventListener(type, clean, true); });
        root.classList.remove('printing');
        document.title = title;
        area.replaceChildren();
        page.remove();
      }
      // Gambar yang belum selesai dibaca akan tercetak kosong.
      return Promise.all(Array.from(area.querySelectorAll('img')).map(function (img) { return img.decode().catch(function () {}); })).then(function () {
        window.print();
        // Di ponsel print() langsung kembali selagi pratinjau cetaknya dibuat, jadi isinya baru dibuang saat halaman disentuh lagi.
        ['pointerdown', 'keydown'].forEach(function (type) { window.addEventListener(type, clean, true); });
      });
    },

    shrinkImage: function (file) {
      var url = URL.createObjectURL(file);
      return loadImage(url).then(function (img) {
        var scale = Math.min(1, MAX_IMAGE / img.naturalWidth, MAX_IMAGE / img.naturalHeight);
        return draw(img, img.naturalWidth * scale, img.naturalHeight * scale, 'image/jpeg');
      }).catch(function () {
        throw new Error('Berkas ini bukan gambar yang bisa dibaca browser. Pakai JPG atau PNG.');
      }).finally(function () { URL.revokeObjectURL(url); });
    },

    // Selesai dengan konfigurasi yang sudah dibersihkan, atau gagal dengan pesan untuk pengguna.
    importConfigJson: function (file) {
      return new Promise(function (resolve, reject) {
        if (file.size > 40 * 1024 * 1024) { reject(new Error('Berkas terlalu besar (maksimal 40 MB).')); return; }
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error('Berkas tidak bisa dibaca.')); };
        reader.onload = function () {
          var data;
          try { data = JSON.parse(reader.result); } catch (e) { reject(new Error('Berkas bukan JSON yang valid.')); return; }
          var ok = data && ['identity', 'flow', 'gameplay'].every(function (k) { return data[k] && typeof data[k] === 'object'; });
          if (ok) resolve(P.sanitizeConfig(data));
          else reject(new Error('Berkas ini bukan proyek Studio Prompt.'));
        };
        reader.readAsText(file);
      });
    },
  };
})(window.Portal = window.Portal || {});
