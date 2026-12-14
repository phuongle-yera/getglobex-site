/* GetGlobex product search: typeahead combobox, sitewide dialog and card highlight.
   Self-contained. Needs /data/search-index.json (built by search/build_index.py). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.GXSearch) return;
  var lang = (D.documentElement.lang || '').slice(0, 2).toLowerCase();
  if (lang !== 'es' && lang !== 'vi') { var pm = location.pathname.match(/^\/(es|vi)\//); lang = pm ? pm[1] : 'en'; }
  var S = {
    en: { t: 'Search products', cl: 'Close', n1: '1 result', nn: '{n} results', e: ['No exact match. ', 'Browse the catalog', ' or ', 'request a sample', '.'], cat: { cashew: 'Cashew', pepper: 'Black pepper', coffee: 'Coffee', dried: 'Dried fruit', plastics: 'Plastics', furniture: 'Furniture' } },
    es: { t: 'Buscar productos', cl: 'Cerrar', n1: '1 resultado', nn: '{n} resultados', e: ['Sin coincidencia exacta. ', 'Explore el catálogo', ' o ', 'solicite una muestra', '.'], cat: { cashew: 'Anacardo', pepper: 'Pimienta negra', coffee: 'Café', dried: 'Fruta deshidratada', plastics: 'Plásticos', furniture: 'Muebles' } },
    vi: { t: 'Tìm sản phẩm', cl: 'Đóng', n1: '1 kết quả', nn: '{n} kết quả', e: ['Chưa có kết quả khớp chính xác. ', 'Xem danh mục sản phẩm', ' hoặc ', 'yêu cầu mẫu', '.'], cat: { cashew: 'Hạt điều', pepper: 'Hồ tiêu đen', coffee: 'Cà phê', dried: 'Trái cây sấy', plastics: 'Nhựa', furniture: 'Nội thất' } }
  }[lang];
  var STOP = ' a an the for from of and or to in on i me my we want need needs looking look find show some any please with do you have is are can get buy price prices pricing cost how much quiero necesito busco buscar de del el la los las un una para con y o por favor precio precios costo toi can tim mua muon cho gia ';
  var idx, loading, FZ;

  function norm(s) { return s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function stem(w) { return w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + 'y' : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w; }
  function toks(s) { return norm(s).split(' ').filter(Boolean).map(stem); }
  function ed(a, b, m) {
    var la = a.length, lb = b.length, i, j, r0 = [], r1 = [], r2, c;
    if (Math.abs(la - lb) > m) return m + 1;
    for (j = 0; j <= lb; j++) r1[j] = j;
    for (i = 1; i <= la; i++) {
      r2 = [i];
      for (j = 1; j <= lb; j++) {
        c = Math.min(r1[j] + 1, r2[j - 1] + 1, r1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c = Math.min(c, r0[j - 2] + 1);
        r2[j] = c;
      }
      r0 = r1; r1 = r2;
    }
    return r1[lb];
  }
  /* Best score of query token t against token list ws; w = [exact, prefix, contains, fuzzy] weights. */
  function mt(t, ws, w) {
    var b = 0, i, x, s, tol = t.length < 4 ? 0 : t.length < 8 ? 1 : 2;
    for (i = 0; i < ws.length; i++) {
      x = ws[i];
      if (x === t) s = w[0];
      else if (x.indexOf(t) === 0) s = w[1];
      else if (t.length > 2 && x.indexOf(t) > 0) s = w[2];
      else if (FZ && tol && (ed(t, x.slice(0, t.length), tol) <= tol || ed(t, x, tol) <= tol)) s = w[3];
      else s = 0;
      if (s > b) b = s;
    }
    return b;
  }
  var MOD = ' honey salted chili chilli garlic wasabi cheese bbq sesame curry ginger caramel chocolate coconut lime onion ';
  var WN = [100, 85, 55, 65], WS = [75, 60, 40, 45], WG = [35, 28, 18, 18];

  function prep(d) {
    var cats = d.c || {};
    d.e = d.s.map(function (r) {
      var g = d.g[r[4]], c = cats[g[3]] || [], syn = (r[2] + '|' + (c[2] || '')).split('|'), st = [], i;
      for (i = 0; i < syn.length; i++) st = st.concat(toks(syn[i]));
      var nt = toks(r[1]);
      return {
        id: r[5] || r[0], name: r[1], nt: nt, n: nt.join(' '),
        st: st, sy: '|' + syn.map(function (x) { return toks(x).join(' '); }).join('|') + '|',
        gt: toks(g[1] + ' ' + (c[0] || '')), gk: toks(g[0].replace(/-/g, ' ') + ' ' + g[1]), ht: norm(r[3]).split(' ').concat(r[3].replace(/\D/g, '')),
        hs: r[3], gl: g[1], gid: g[0], ck: g[3], page: d.p[g[2]], thumb: d.tp + r[6], moq: d.m[r[7]]
      };
    });
    return d;
  }
  function load() {
    return loading || (loading = fetch('/data/search-index.json').then(function (r) { return r.json(); }).then(function (d) { return (idx = prep(d)); }));
  }
  function score(e, qt, q, loose) {
    var tot = 0, tier = 0, hit = 0, i, a, b, c, h, best, ty;
    for (i = 0; i < qt.length; i++) {
      a = mt(qt[i], e.nt, WN); b = mt(qt[i], e.st, WS); c = mt(qt[i], e.gt, WG);
      h = /^\d{3,}$/.test(qt[i]) ? mt(qt[i], e.ht, [70, 70, 0, 0]) : 0;
      best = a; ty = 0;
      if (b > best) { best = b; ty = 1; }
      if (h > best) { best = h; ty = 1; }
      if (c > best) { best = c; ty = 2; }
      if (!best) { if (loose) continue; return 0; }
      hit++; tot += best; if (ty > tier) tier = ty;
    }
    if (!hit) return 0;
    if (e.n.indexOf(q) > -1) tot += 40; else if (e.sy.indexOf('|' + q) > -1 || e.sy.indexOf(' ' + q) > -1) tot += 25;
    /* Ranking: a query word that exactly names the group (label or key) lifts that group's products.
       Flavour / modifier words in the product name only count when the query uses them; otherwise the
       plainer product (fewer unrequested modifiers) ranks first. */
    var gm = 0, ux = 0;
    for (i = 0; i < qt.length; i++) if (e.gk.indexOf(qt[i]) > -1) gm++;
    for (i = 0; i < e.nt.length; i++) if (MOD.indexOf(' ' + e.nt[i] + ' ') > -1 && qt.indexOf(e.nt[i]) < 0) ux++;
    tot += 30 * gm - 12 * ux;
    return tot + (2 - tier) * 1000 - (qt.length - hit) * 600;
  }
  function words(q) { return toks(q).filter(function (t) { return STOP.indexOf(' ' + t + ' ') < 0; }); }
  function find(query, n, loose) {
    if (!idx) return [];
    var qt = words(query), q, out, num = query.replace(/[\s.]/g, '');
    if (!qt.length) qt = toks(query);
    q = qt.join(' ');
    if (/^\d{3,}$/.test(num)) return idx.e.filter(function (e) { return e.ht[e.ht.length - 1].indexOf(num) === 0; }).slice(0, n);
    for (FZ = false; ; FZ = true) {
      out = [];
      idx.e.forEach(function (e, i) { var s = score(e, qt, q, loose); if (s > 0) out.push([s, e, i]); });
      if (out.length || FZ || loose) break;
    }
    out.sort(function (x, y) { return y[0] - x[0] || x[2] - y[2]; });
    return out.slice(0, n).map(function (x) { return x[1]; });
  }
  function el(tag, cls, attrs, text) {
    var n = D.createElement(tag), k;
    if (cls) n.className = cls;
    for (k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function catName(k) { return S.cat[k] || k; }
  function url(e) { return e.page + '#' + e.id; }

  var hitTimer;
  var calm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(id, quiet) {
    var c = id && D.getElementById(id);
    if (!c) return;
    c.scrollIntoView({ behavior: calm && calm.matches ? 'auto' : 'smooth', block: c.offsetHeight > innerHeight - 150 ? 'start' : 'center', inline: 'center' });
    if (quiet) return;
    D.querySelectorAll('.gx-hit').forEach(function (x) { x.classList.remove('gx-hit'); });
    c.classList.add('gx-hit');
    c.setAttribute('tabindex', '-1');
    c.focus({ preventScroll: true });
    clearTimeout(hitTimer);
    hitTimer = setTimeout(function () { c.classList.remove('gx-hit'); }, 3000);
  }
  function go(e, done) {
    if (done) done();
    var same = location.pathname.replace(/\.html$/, '') === e.page.replace(/\.html$/, '');
    if (same) { history.pushState(null, '', url(e)); reveal(e.id); } else location.assign(url(e));
  }
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var c = id && D.getElementById(id);
    if (!c || !c.classList.contains('catalog-card')) return;
    reveal(id);
    setTimeout(function () { var r = c.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) reveal(id, true); }, 1000);
  }
  addEventListener('load', function () { setTimeout(fromHash, 250); });
  addEventListener('hashchange', fromHash);

  /* Combobox: input + listbox + live region + empty state. */
  function combo(o) {
    var inp = o.input, ul = o.list, live = o.live, emp = o.empty, items = [], act = -1;
    function close() { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); act = -1; }
    function set(i) {
      var os = ul.children;
      if (act > -1) os[act].setAttribute('aria-selected', 'false');
      act = i;
      if (i > -1) { os[i].setAttribute('aria-selected', 'true'); inp.setAttribute('aria-activedescendant', os[i].id); os[i].scrollIntoView({ block: 'nearest' }); }
      else inp.removeAttribute('aria-activedescendant');
    }
    function render() {
      var q = inp.value.trim();
      ul.textContent = ''; emp.hidden = true; emp.textContent = ''; act = -1;
      if (!q) { close(); live.textContent = ''; return; }
      items = find(q, 8);
      if (!items.length) {
        close();
        emp.appendChild(D.createTextNode(S.e[0]));
        emp.appendChild(el('a', '', { href: '/catalog/' }, S.e[1]));
        emp.appendChild(D.createTextNode(S.e[2]));
        emp.appendChild(el('a', '', { href: '/catalog/request-sample.html' }, S.e[3]));
        emp.appendChild(D.createTextNode(S.e[4]));
        emp.hidden = false;
        live.textContent = S.e[0].trim();
        return;
      }
      items.forEach(function (e, i) {
        var li = el('li', 'gx-opt', { role: 'option', id: o.id + '-' + i, 'aria-selected': 'false' }), t = el('span', 'gx-opt-t');
        var im = el('img', '', { src: e.thumb, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' });
        t.appendChild(el('span', 'gx-opt-n', {}, e.name));
        t.appendChild(el('span', 'gx-opt-c', {}, catName(e.ck) + ' · ' + e.gl));
        t.appendChild(el('span', 'gx-opt-m', {}, 'MOQ: ' + e.moq));
        li.appendChild(im); li.appendChild(t);
        li.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
        li.addEventListener('click', function () { go(e, o.done); });
        li.addEventListener('mousemove', function () { if (act !== i) set(i); });
        ul.appendChild(li);
      });
      ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
      live.textContent = items.length === 1 ? S.n1 : S.nn.replace('{n}', items.length);
    }
    inp.addEventListener('focus', function () { load(); });
    inp.addEventListener('input', function () { load().then(render); });
    inp.addEventListener('keydown', function (ev) {
      var k = ev.key, n = items.length;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        ev.preventDefault();
        if (ul.hidden) { load().then(render); return; }
        set(k === 'ArrowDown' ? (act + 1) % n : act < 1 ? n - 1 : act - 1);
      } else if (k === 'Enter') {
        ev.preventDefault();
        if (!ul.hidden && n) go(items[act > -1 ? act : 0], o.done);
      } else if (k === 'Escape' && !ul.hidden && !o.escClose) { ev.preventDefault(); ev.stopPropagation(); close(); }
    });
    D.addEventListener('click', function (ev) { if (!o.root.contains(ev.target)) close(); });
    return { reset: function () { inp.value = ''; render(); } };
  }

  /* Inline bars (catalog pages). */
  var uid = 0;
  function bindBar(root) {
    var inp = root.querySelector('input'), id = 'gxb' + (uid++);
    var ul = root.querySelector('[role=listbox]'), live = root.querySelector('.gx-live'), emp = root.querySelector('.gx-empty');
    inp.setAttribute('aria-controls', ul.id);
    combo({ input: inp, list: ul, live: live, empty: emp, id: id, root: root });
    var f = root.querySelector('form');
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  /* Sitewide dialog. */
  var dlg, opener, dcombo;
  function build() {
    var ov = el('div', 'gx-s-ov', { hidden: '' }), box = el('div', 'gx-s-box', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gx-s-t' });
    var head = el('div', 'gx-s-head'), lab = el('label', 'gx-s-t', { id: 'gx-s-t', 'for': 'gx-s-in' }, S.t);
    var x = el('button', 'gx-s-x', { type: 'button', 'aria-label': S.cl }, '×');
    var inp = el('input', 'gx-s-in', { id: 'gx-s-in', type: 'search', role: 'combobox', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: S.t, 'aria-expanded': 'false', 'aria-controls': 'gx-s-list', 'aria-autocomplete': 'list', enterkeyhint: 'search' });
    var ul = el('ul', 'gx-list', { id: 'gx-s-list', role: 'listbox', 'aria-label': S.t, hidden: '' });
    var emp = el('p', 'gx-empty', { hidden: '' }), live = el('div', 'gx-vh gx-live', { 'aria-live': 'polite', role: 'status' });
    head.appendChild(lab); head.appendChild(x);
    [head, inp, ul, emp, live].forEach(function (n) { box.appendChild(n); });
    ov.appendChild(box); D.body.appendChild(ov);
    dcombo = combo({ input: inp, list: ul, live: live, empty: emp, id: 'gxd', root: box, escClose: true, done: shut });
    x.addEventListener('click', shut);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) shut(); });
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); shut(); }
      else if (e.key === 'Tab') {
        var f = [].filter.call(box.querySelectorAll('input,button,a[href]'), function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    dlg = ov;
  }
  function open(from) {
    if (!dlg) build();
    opener = from || D.activeElement;
    dcombo.reset();
    dlg.hidden = false;
    D.documentElement.classList.add('gx-lock');
    dlg.querySelector('input').focus();
    load();
    if (opener && opener.setAttribute) opener.setAttribute('aria-expanded', 'true');
  }
  function shut() {
    if (!dlg || dlg.hidden) return;
    dlg.hidden = true;
    D.documentElement.classList.remove('gx-lock');
    if (opener && opener.focus) { opener.setAttribute('aria-expanded', 'false'); opener.focus(); }
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-gx-search-open]');
    if (b) { e.preventDefault(); open(b); }
  });
  /* Header fit: when the icon makes the inline desktop nav touch the viewport edge, tighten spacing. */
  function fit() {
    var w = D.querySelector('.nav-wrap'), n = w && w.querySelector('.nav');
    if (!n || !w.querySelector('.gx-search-btn')) return;
    function bad() { return getComputedStyle(n).position !== 'fixed' && n.getBoundingClientRect().right > D.documentElement.clientWidth - 24; }
    ['gx-tight', 'gx-tighter', 'gx-tightest'].forEach(function (c) { w.classList.remove(c); });
    ['gx-tight', 'gx-tighter', 'gx-tightest'].forEach(function (c) { if (bad()) w.classList.add(c); });
  }
  var ft;
  addEventListener('resize', function () { clearTimeout(ft); ft = setTimeout(fit, 100); });
  addEventListener('load', fit);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(fit);
  function init() { fit(); D.querySelectorAll('[data-gx-searchbar]').forEach(bindBar); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();

  W.GXSearch = { lang: lang, S: S, load: load, find: find, words: words, norm: norm, toks: toks, url: url, index: function () { return idx; }, open: open };
})();
