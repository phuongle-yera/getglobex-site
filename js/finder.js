/* GetGlobex Product finder: rule-based helper that points to catalog cards.
   Uses the index and matcher from search.js. No network calls except the index JSON. */
(function () {
  'use strict';
  var D = document, G = window.GXSearch;
  if (!G || window.GXFinder) return;
  var L = {
    en: { t: 'Product finder', i: "Tell me what you're looking for, like 'roasted cashews' or 'outdoor chairs', and I'll show you where it is in the catalog.", ph: 'e.g. roasted cashews', go: 'Send', f: 'Found in the catalog for “{q}”:', p: "I couldn't find all of those words. These are the closest entries in the catalog:", all: 'See all {g}', n: "I couldn't find that in the catalog. Try another word, or browse a category:", pr: "The catalog doesn't show prices. Tell me a product and I'll show you where it is.", pn: 'Prices are not shown in the catalog.', sm: 'To request a sample, use the sample page:', smb: 'Request a sample', hi: 'Hello. What product are you looking for?', ft: 'Request a free match or a sample from the site forms.', er: 'The catalog list is not available right now. You can browse it here:', cb: 'Browse the catalog' },
    es: { t: 'Buscador de productos', i: 'Dígame qué busca, por ejemplo «anacardos tostados» o «sillas de exterior», y le muestro dónde está en el catálogo.', ph: 'p. ej. anacardos tostados', go: 'Enviar', f: 'Esto aparece en el catálogo para «{q}»:', p: 'No encontré todas esas palabras. Estas son las entradas más cercanas del catálogo:', all: 'Ver todo en {g}', n: 'No encontré eso en el catálogo. Pruebe con otra palabra o explore una categoría:', pr: 'El catálogo no muestra precios. Dígame un producto y le muestro dónde está.', pn: 'El catálogo no muestra precios.', sm: 'Para pedir una muestra, use la página de muestras:', smb: 'Solicitar una muestra', hi: 'Hola. ¿Qué producto busca?', ft: 'Solicite una conexión o una muestra con los formularios del sitio.', er: 'La lista del catálogo no está disponible ahora. Puede explorarla aquí:', cb: 'Explorar el catálogo' },
    vi: { t: 'Công cụ tìm sản phẩm', i: 'Hãy cho tôi biết bạn đang tìm gì, ví dụ “hạt điều rang” hoặc “ghế ngoài trời”, tôi sẽ chỉ cho bạn vị trí trong danh mục.', ph: 'ví dụ: hạt điều rang', go: 'Gửi', f: 'Kết quả trong danh mục cho “{q}”:', p: 'Tôi không tìm thấy đủ các từ đó. Đây là các mục gần nhất trong danh mục:', all: 'Xem tất cả {g}', n: 'Tôi không tìm thấy mục đó trong danh mục. Hãy thử từ khác hoặc xem theo nhóm sản phẩm:', pr: 'Danh mục không hiển thị giá. Hãy cho tôi biết sản phẩm, tôi sẽ chỉ vị trí của nó.', pn: 'Danh mục không hiển thị giá.', sm: 'Để yêu cầu mẫu, hãy dùng trang yêu cầu mẫu:', smb: 'Yêu cầu mẫu', hi: 'Xin chào. Bạn đang tìm sản phẩm nào?', ft: 'Gửi yêu cầu kết nối hoặc yêu cầu mẫu bằng biểu mẫu trên trang.', er: 'Danh sách danh mục hiện chưa dùng được. Bạn có thể xem tại đây:', cb: 'Xem danh mục sản phẩm' }
  }[G.lang];
  var PRICE = /\b(price|prices|pricing|cost|how much|precio|precios|costo|cuanto|bao nhieu|gia ban|gia ca)\b/;
  var SAMPLE = /\b(sample|samples|muestra|muestras|hang mau|yeu cau mau|mau thu)\b/;
  var HELLO = /^(hi|hello|hey|hola|buenas|xin chao|chao)\b/;
  var CATS = ['cashew', 'pepper', 'coffee', 'dried', 'plastics', 'furniture'];
  function el(tag, cls, attrs, text) {
    var n = D.createElement(tag), k;
    if (cls) n.className = cls;
    for (k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  var btn = el('button', 'gx-f-btn', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'gx-f-panel', 'aria-label': L.t });
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var panel = el('section', 'gx-f-panel', { id: 'gx-f-panel', role: 'dialog', 'aria-labelledby': 'gx-f-t', hidden: '' });
  var head = el('div', 'gx-f-head'), title = el('h2', 'gx-f-title', { id: 'gx-f-t' }, L.t);
  var x = el('button', 'gx-f-x', { type: 'button', 'aria-label': G.S.cl }, '×');
  var log = el('div', 'gx-f-log', { role: 'log', 'aria-live': 'polite' });
  var form = el('form', 'gx-f-form'), inp = el('input', 'gx-f-in', { type: 'text', 'aria-label': L.ph, placeholder: L.ph, maxlength: 120, autocomplete: 'off', enterkeyhint: 'send' });
  var send = el('button', 'gx-f-send', { type: 'submit' }, L.go);
  var foot = el('p', 'gx-f-foot', {}, L.ft);
  head.appendChild(title); head.appendChild(x); form.appendChild(inp); form.appendChild(send);
  [head, log, form, foot].forEach(function (n) { panel.appendChild(n); });

  function say(who) {
    var m = el('div', 'gx-f-msg gx-f-' + who);
    log.appendChild(m);
    return m;
  }
  function link(href, text) { return el('a', '', { href: href }, text); }
  function chips(m, cats) {
    var u = el('ul', 'gx-f-chips');
    CATS.forEach(function (k) {
      var c = cats[k];
      if (c) { var li = el('li'); li.appendChild(link(c[1], G.S.cat[k])); u.appendChild(li); }
    });
    m.appendChild(u);
  }
  function reply(q) {
    var m = say('bot'), idx = G.index(), n = G.norm(q), pr = PRICE.test(n), sm = SAMPLE.test(n), rs, loose = false;
    var q2 = q.replace(/sample|muestra|mau/gi, ' '), core = G.words(q2);
    if (!idx) { m.appendChild(D.createTextNode(L.er + ' ')); m.appendChild(link('/catalog/', L.cb)); return; }
    if (!core.length) {
      if (pr) m.textContent = L.pr;
      else if (sm) { m.appendChild(D.createTextNode(L.sm + ' ')); m.appendChild(link('/catalog/request-sample.html', L.smb)); }
      else m.textContent = L.hi;
      return;
    }
    if (HELLO.test(n) && core.length < 2) { m.textContent = L.hi; return; }
    rs = G.find(q2, 3);
    if (!rs.length) { rs = G.find(q2, 3, true); loose = rs.length > 0; }
    if (!rs.length) { m.textContent = L.n; chips(m, idx.c); return; }
    m.appendChild(D.createTextNode(loose ? L.p : L.f.replace('{q}', q.trim())));
    var u = el('ul', 'gx-f-res');
    rs.forEach(function (e) {
      var li = el('li');
      li.appendChild(link(G.url(e), e.name)); li.appendChild(el('span', '', {}, ' · HS ' + e.hs));
      u.appendChild(li);
    });
    m.appendChild(u);
    var top = rs[0], cat = idx.c[top.ck], ct = G.toks(cat[0] + ' ' + G.S.cat[top.ck]);
    var isCat = !loose && core.every(function (w) { return ct.indexOf(w) > -1; });
    var all = el('p', 'gx-f-all');
    all.appendChild(link(isCat ? cat[1] : top.page + '#' + top.gid, L.all.replace('{g}', isCat ? G.S.cat[top.ck] : top.gl) + ' →'));
    m.appendChild(all);
    if (pr) m.appendChild(el('p', 'gx-f-all', {}, L.pn));
    if (sm) { var s = el('p'); s.appendChild(link('/catalog/request-sample.html', L.smb)); m.appendChild(s); }
  }
  function open() {
    panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
    D.documentElement.classList.add('gx-f-open');
    G.load();
    inp.focus();
  }
  function shut() {
    if (panel.hidden) return;
    panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
    D.documentElement.classList.remove('gx-f-open');
    btn.focus();
  }
  btn.addEventListener('click', function () { panel.hidden ? open() : shut(); });
  x.addEventListener('click', shut);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = inp.value.trim();
    if (!q) return;
    say('me').textContent = q;
    inp.value = '';
    G.load().then(function () { reply(q); }, function () { reply(q); }).then(function () { log.scrollTop = log.scrollHeight; });
  });

  /* Mobile: slide the button aside while it would sit on a button or banner link. */
  function tuck() {
    if (innerWidth > 600 || !panel.hidden) { btn.classList.remove('gx-tuck'); return; }
    var b = btn.getBoundingClientRect(), hit = false;
    D.querySelectorAll('.btn, .sample-banner a, .catalog-cta a').forEach(function (a) {
      var r = a.getBoundingClientRect();
      if (r.width && r.right > b.left - 6 && r.left < b.right && r.bottom > b.top - 6 && r.top < b.bottom + 6) hit = true;
    });
    btn.classList.toggle('gx-tuck', hit);
  }
  var tt;
  function later() { clearTimeout(tt); tt = setTimeout(tuck, 120); }
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);

  function mount() {
    var m = say('bot'); m.textContent = L.i;
    D.body.appendChild(btn); D.body.appendChild(panel);
    later();
  }
  if (D.body) mount(); else D.addEventListener('DOMContentLoaded', mount);
  window.GXFinder = { open: open, close: shut };
})();
