/* Behaviour only: language selection, localStorage (language code only), menu toggle. */
(function () {
  'use strict';
  var LANGS = ['en', 'ru', 'kk'];
  var KEY = 'portfolio-lang';
  var C = window.CONTENT;
  var doc = document;

  function readLang() {
    try { var v = localStorage.getItem(KEY); return LANGS.indexOf(v) > -1 ? v : 'en'; }
    catch (e) { return 'en'; }
  }
  function saveLang(l) { try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ } }
  function filled(l, key) { var v = C[l][key]; return typeof v === 'string' && v.trim() !== ''; }
  function has(keys) {
    return keys.split(/\s+/).every(function (k) { return LANGS.every(function (l) { return filled(l, k); }); });
  }
  function safeHref(h) { return /^(https:\/\/|mailto:[0-9]{8,15}$)/.test(h); }

  function apply(l) {
    var d = C[l];
    doc.documentElement.lang = l;
    doc.title = d['meta.title'];
    doc.querySelector('meta[name="description"]').setAttribute('content', d['meta.desc']);
    doc.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (filled(l, k)) { el.textContent = d[k]; }
    });
    doc.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = d[el.getAttribute('data-i18n-aria')];
      if (typeof v === 'string' && v !== '') { el.setAttribute('aria-label', v); }
    });
    doc.querySelectorAll('[data-requires]').forEach(function (el) {
      el.hidden = !has(el.getAttribute('data-requires'));
    });
    doc.querySelectorAll('[data-href-key]').forEach(function (el) {
      var h = d[el.getAttribute('data-href-key')];
      if (h && safeHref(h)) {
        el.setAttribute('href', h);
        el.setAttribute('rel', 'noopener noreferrer');
        if (h.indexOf('https://') === 0) { el.setAttribute('target', '_blank'); }
      } else { el.hidden = true; el.removeAttribute('href'); }
    });
    doc.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l));
    });
  }

  doc.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      if (LANGS.indexOf(l) === -1) { return; }
      apply(l);
      saveLang(l);
    });
  });

  var toggle = doc.querySelector('.toggle');
  var nav = doc.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    setMenu(open);
    if (open) { nav.querySelector('a').focus(); } /* menu links come before the toggle in DOM order */
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { setMenu(false); } });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

  apply(readLang());
}());
