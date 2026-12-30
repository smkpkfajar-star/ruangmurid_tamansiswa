// Bagan alur dari teks menjorok: satu baris satu kotak, "->" untuk tautan ke halaman lain.
(function (P) {
  var LINE = 17, PAD_X = 10, PAD_Y = 7, GAP_X = 44, GAP_Y = 10, WRAP = 190, LINK = 34, EDGE = 12;
  var THEMES = {
    warna: { line: '#8F8AA8', link: ['#FEF3C7', '#F59E0B', '#7A3E0A'], boxes: [['#13151A', '#13151A', '#FFFFFF'], ['#5B4CE0', '#5B4CE0', '#FFFFFF'], ['#ECEAFE', '#C9C3FB', '#13151A'], ['#FFFFFF', '#B9B9C0', '#13151A']] },
    cetak: { line: '#000000', link: ['#FFFFFF', '#000000', '#000000'], boxes: [['#FFFFFF', '#000000', '#000000']] },
  };

  function parse(text) {
    var stack = [];
    String(text).split('\n').forEach(function (raw) {
      var line = raw.replace(/\t/g, '  ');
      var parts = line.trim().replace(/^[-•*]\s+/, '').split(/\s*(?:->|→|=>)\s*/).filter(Boolean);
      if (!parts.length) return;
      var node = { label: parts[0], link: parts.slice(1).join(', '), children: [], indent: line.search(/\S/) };
      // Kotak pertama selalu menjadi akar, juga saat guru lupa menjorokkan baris berikutnya.
      while (stack.length > 1 && stack[stack.length - 1].indent >= node.indent) stack.pop();
      if (stack.length) stack[stack.length - 1].children.push(node);
      stack.push(node);
    });
    return stack[0] || null;
  }

  function count(node) { return node ? node.children.reduce(function (n, c) { return n + count(c); }, 1) : 0; }

  function describe(root) {
    var join = P.text.join;
    if (!root) return '';
    if (!root.children.length) return 'Media terdiri atas satu layar, yaitu ' + root.label + '.';
    return ['Media dibuka dari ' + root.label + '. Alurnya terbagi menjadi ' + root.children.length + ' bagian:'].concat(root.children.map(function (branch, i) {
      var items = branch.children.map(function (n) {
        return n.label + (n.link ? ' (menuju ' + n.link + ')' : '') + (n.children.length ? ' (berisi ' + join(n.children.map(function (x) { return x.label; }), 'dan') + ')' : '');
      });
      return (i + 1) + '. ' + branch.label + (branch.link ? ' (menuju ' + branch.link + ')' : '') + (items.length ? ': ' + join(items, 'dan') : '') + '.';
    })).join('\n');
  }

  function box(text, measure, bold) {
    var lines = [];
    text.split(/\s+/).forEach(function (word) {
      var next = lines.length ? lines[lines.length - 1] + ' ' + word : word;
      if (lines.length && measure(next, bold) <= WRAP) lines[lines.length - 1] = next;
      else lines.push(word);
    });
    var wide = Math.max.apply(null, lines.map(function (l) { return measure(l, bold); }));
    return { lines: lines, w: Math.ceil(wide) + 2 * PAD_X, h: lines.length * LINE + 2 * PAD_Y };
  }

  // measure(teks, tebal) = lebar teks dalam piksel pada huruf 13px.
  function svg(outline, options) {
    var root = parse(outline);
    if (!root) return null;
    var theme = THEMES[options.theme] || THEMES.warna;
    var columns = [];
    var lines = [];
    var boxes = [];
    var esc = P.format.escapeHtml;
    function round(n) { return Math.round(n * 10) / 10; }

    (function size(n, depth) {
      n.box = box(n.label, options.measure, depth < 2);
      n.target = n.link && box(n.link, options.measure, false);
      columns[depth] = Math.max(columns[depth] || 0, n.box.w + (n.target ? LINK + n.target.w : 0));
      n.inner = n.children.reduce(function (sum, c, i) { size(c, depth + 1); return sum + c.tall + (i ? GAP_Y : 0); }, 0);
      n.tall = Math.max(n.box.h, n.target ? n.target.h : 0, n.inner);
    })(root, 0);

    function draw(b, x, y, colors, extra, bold) {
      var top = y - b.h / 2;
      boxes.push('<rect x="' + round(x) + '" y="' + round(top) + '" width="' + b.w + '" height="' + b.h + '" rx="6" fill="' + colors[0] + '" stroke="' + colors[1] + '"' + extra + '/>');
      b.lines.forEach(function (l, i) {
        boxes.push('<text x="' + round(x + PAD_X) + '" y="' + round(top + PAD_Y + LINE * i + 12.5) + '" fill="' + colors[2] + '"' + (bold ? ' font-weight="bold"' : '') + '>' + esc(l) + '</text>');
      });
    }

    (function place(n, depth, x, top) {
      var y = top + n.tall / 2;
      var right = x + n.box.w;
      draw(n.box, x, y, theme.boxes[Math.min(depth, theme.boxes.length - 1)], '', depth < 2);
      if (n.target) {
        var tip = right + LINK - 3;
        lines.push('<path d="M' + round(right) + ' ' + round(y) + 'H' + round(tip - 6) + '" stroke="' + theme.link[1] + '" fill="none" stroke-width="1.5"/><path d="M' + round(tip) + ' ' + round(y) + 'l-8 -4.5v9z" fill="' + theme.link[1] + '"/>');
        draw(n.target, right + LINK, y, theme.link, ' stroke-dasharray="4 3"', false);
      }
      var next = x + columns[depth] + GAP_X;
      var at = top + (n.tall - n.inner) / 2;
      n.children.forEach(function (c) {
        var cy = at + c.tall / 2;
        var mid = (right + next) / 2;
        lines.push('<path d="M' + round(right) + ' ' + round(y) + 'C' + round(mid) + ' ' + round(y) + ' ' + round(mid) + ' ' + round(cy) + ' ' + round(next) + ' ' + round(cy) + '" stroke="' + theme.line + '" fill="none" stroke-width="1.5"/>');
        place(c, depth + 1, next, at);
        at += c.tall + GAP_Y;
      });
    })(root, 0, EDGE, EDGE);

    var width = Math.ceil(columns.reduce(function (a, b) { return a + b; }, 0) + GAP_X * (columns.length - 1) + 2 * EDGE);
    var height = Math.ceil(root.tall + 2 * EDGE);
    return {
      width: width,
      height: height,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Bagan alur, ' + count(root) + ' kotak. Penjelasannya ada di bawah bagan." font-family="Arial, Helvetica, sans-serif" font-size="13">' +
        '<rect x="0" y="0" width="' + width + '" height="' + height + '" fill="#FFFFFF"/>' + lines.join('') + boxes.join('') + '</svg>',
    };
  }

  P.flow = { parse: parse, count: count, describe: describe, svg: svg };
})(window.Portal = window.Portal || {});
