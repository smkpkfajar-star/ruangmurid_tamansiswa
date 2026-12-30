(function (P) {
  // Teks selalu masuk sebagai text node, jadi isian pengguna tidak pernah dibaca sebagai HTML.
  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked') node[k] = v;
      else node.setAttribute(k, v === true ? '' : v);
    });
    var children = Array.prototype.slice.call(arguments, 2).flat();
    node.append.apply(node, children.filter(function (c) { return c !== null && c !== undefined && c !== false; }));
    return node;
  }

  function debounce(fn, ms) {
    var timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
  }

  var hideTimer;
  // action: { label, run } menampilkan tombol, misalnya Urungkan.
  function toast(message, action) {
    // Wadah role="status" selalu ada di halaman; hanya isinya yang berganti, supaya dibacakan pembaca layar.
    var region = document.getElementById('toast');
    function hide() { region.replaceChildren(); }
    region.replaceChildren(el('div', { class: 'toast' },
      el('span', {}, message),
      action && el('button', { type: 'button', class: 'toast-action', onclick: function () { hide(); action.run(); } }, action.label)));
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, action ? 9000 : 4000);
  }

  P.dom = {
    el: el,
    debounce: debounce,
    toast: toast,
    byId: function (id) { return document.getElementById(id); },
  };
})(window.Portal = window.Portal || {});
