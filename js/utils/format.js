(function (P) {
  P.format = {
    escapeHtml: function (s) {
      return String(s).replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
      });
    },
    slugify: function (s) {
      return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-+|-+$/g, '') || 'karya';
    },
    stats: function (text) {
      return {
        chars: text.length,
        words: (text.match(/\S+/g) || []).length,
        estimatedTokens: Math.ceil(text.length / 4), // perkiraan kasar
      };
    },
    number: function (n) { return Number(n).toLocaleString('id-ID'); },
    date: function (iso) {
      var d = new Date(iso);
      return isNaN(d) ? String(iso || '') : d.toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'UTC' });
    },
    genreLabel: function (id) {
      var genre = P.school.genres.filter(function (g) { return g.id === id; })[0];
      return genre ? genre.label : id;
    },
  };
})(window.Portal = window.Portal || {});
