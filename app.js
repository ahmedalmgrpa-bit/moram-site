/* MORAM — interactions */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var WA = '201042997747';
  var P = window.MORAM_PRODUCTS || [];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function waLink(text) {
    return 'https://wa.me/' + WA + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  /* ---------------- intro ---------------- */
  var intro = $('#intro');
  var started = Date.now();
  function endIntro() {
    var wait = Math.max(0, 2000 - (Date.now() - started));
    setTimeout(function () {
      if (intro) intro.classList.add('is-gone');
      document.body.classList.add('is-ready');
      startHero();
    }, wait);
  }
  if (document.readyState === 'complete') endIntro();
  else window.addEventListener('load', endIntro);
  setTimeout(function () { if (intro && !intro.classList.contains('is-gone')) { intro.classList.add('is-gone'); document.body.classList.add('is-ready'); startHero(); } }, 4500);

  /* ---------------- header ---------------- */
  var topbar = $('#topbar');
  var lastY = 0;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (topbar) topbar.classList.toggle('is-stuck', y > 40);
    var letters = $('#hero-letters');
    if (letters && !reduced && y < window.innerHeight * 1.2) {
      letters.style.transform = 'translate3d(0,' + (-y * 0.12).toFixed(1) + 'px,0)';
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- menu ---------------- */
  var menu = $('#menu');
  var menuBtn = $('#menu-btn');
  var menuClose = $('#menu-close');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(true); });
  if (menuClose) menuClose.addEventListener('click', function () { setMenu(false); });
  $$('[data-menu-link]').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); closeQv(); } });

  /* ---------------- hero rotation ---------------- */
  var bottles = $$('.bottle');
  var dots = $$('[data-dot]');
  var heroIdx = $('#hero-idx');
  var heroNm = $('#hero-nm');
  var heroEn = $('#hero-en');
  var featured = 2;
  var timer = null;
  var heroStarted = false;
  var slotMap = { 0: 's2', 1: 's1', 2: 's0', 3: 's4', 4: 's3' };

  function paintHero() {
    var n = P.length || 5;
    bottles.forEach(function (b, i) {
      var off = ((i - featured) % n + n) % n;
      b.classList.remove('s0', 's1', 's2', 's3', 's4');
      b.classList.add(slotMap[off] || 's0');
    });
    var p = P[featured];
    if (p) {
      if (heroIdx) heroIdx.textContent = ('0' + (featured + 1)).slice(-2);
      if (heroNm) heroNm.textContent = p.ar;
      if (heroEn) heroEn.textContent = p.en;
    }
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i === featured); });
  }
  function goTo(i) {
    if (!P.length) return;
    featured = (i + P.length) % P.length;
    paintHero();
  }
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    paintHero();
    if (reduced) return;
    timer = setInterval(function () { goTo(featured + 1); }, 4600);
  }
  function pauseHero() { if (timer) { clearInterval(timer); timer = null; } }
  function resumeHero() { if (!timer && heroStarted && !reduced) { timer = setInterval(function () { goTo(featured + 1); }, 4600); } }
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () { goTo(i); pauseHero(); resumeHero(); });
  });
  var stage = $('.hero');
  if (stage) {
    stage.addEventListener('mouseenter', pauseHero);
    stage.addEventListener('mouseleave', resumeHero);
    stage.addEventListener('focusin', pauseHero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseHero(); else resumeHero();
  });

  /* ---------------- reveal on scroll ---------------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  $$('.reveal').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });

  /* ---------------- films ---------------- */
  var films = $$('.film video');
  var vio = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) {
        if (!v.src && v.dataset.src) v.src = v.dataset.src;
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
      } else if (!v.paused) { v.pause(); }
    });
  }, { threshold: 0.35 }) : null;
  films.forEach(function (v) { if (vio) vio.observe(v); });

  /* ---------------- quick view ---------------- */
  var qv = $('#qv');
  var qvImg = $('#qv-img'), qvEn = $('#qv-en'), qvAr = $('#qv-ar'), qvDesc = $('#qv-desc'), qvWa = $('#qv-wa');
  var qvQtyOut = $('#qv-qty');
  var qvIndex = 2, qvQty = 1;
  var lastFocus = null;

  function paintQv() {
    var p = P[qvIndex];
    if (!p) return;
    if (qvImg) { qvImg.src = 'assets/bottles/' + p.slug + '-460.webp?v=20261230e'; qvImg.alt = 'بريفو ' + p.ar; }
    if (qvEn) qvEn.textContent = p.en;
    if (qvAr) qvAr.textContent = p.ar;
    if (qvDesc) qvDesc.textContent = p.desc;
    if (qvQtyOut) qvQtyOut.textContent = qvQty;
    if (qvWa) {
      qvWa.href = waLink('عايز أعرف سعر بريفو ' + p.ar + ' (650 مل)\nالكمية: ' + qvQty);
    }
  }
  function openQv(i) {
    if (!qv) return;
    qvIndex = i; qvQty = 1;
    paintQv();
    lastFocus = document.activeElement;
    qv.classList.add('is-open');
    document.body.classList.add('is-locked');
    var c = $('#qv-close');
    if (c) c.focus();
  }
  function closeQv() {
    if (!qv || !qv.classList.contains('is-open')) return;
    qv.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-qv]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openQv(parseInt(b.getAttribute('data-qv'), 10) || 0); });
  });
  var qvClose = $('#qv-close');
  if (qvClose) qvClose.addEventListener('click', closeQv);
  if (qv) qv.addEventListener('click', function (e) { if (e.target === qv) closeQv(); });
  var qvPlus = $('#qv-plus'), qvMinus = $('#qv-minus');
  if (qvPlus) qvPlus.addEventListener('click', function () { qvQty = Math.min(99, qvQty + 1); paintQv(); });
  if (qvMinus) qvMinus.addEventListener('click', function () { qvQty = Math.max(1, qvQty - 1); paintQv(); });

  /* ---------------- order form ---------------- */
  var form = $('#qf');
  if (form) {
    var errs = {
      name: { el: $('#q-name'), err: $('#e-name'), test: function (v) { return v.length >= 2 ? '' : 'اكتب اسمك.'; } },
      phone: {
        el: $('#q-phone'), err: $('#e-phone'),
        test: function (v) {
          var d = v.replace(/[\s\-()]/g, '');
          if (!d) return 'اكتب رقم الموبايل.';
          if (!/^(\+?\d{8,15})$/.test(d)) return 'الرقم مش مظبوط. اكتبه كده: 01012345678';
          return '';
        }
      },
      flavor: { el: $('#q-flavor'), err: $('#e-flavor'), test: function (v) { return v ? '' : 'اختار النكهة.'; } },
      qty: { el: $('#q-qty'), err: $('#e-qty'), test: function (v) { return v ? '' : 'اكتب الكمية.'; } }
    };
    Object.keys(errs).forEach(function (k) {
      var f = errs[k];
      if (!f.el) return;
      f.el.addEventListener('input', function () { if (f.err) f.err.textContent = ''; });
      f.el.addEventListener('change', function () { if (f.err) f.err.textContent = ''; });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = false;
      Object.keys(errs).forEach(function (k) {
        var f = errs[k];
        if (!f.el) return;
        var msg = f.test(f.el.value.trim());
        if (f.err) f.err.textContent = msg;
        if (msg) { bad = true; if (!bad || f.el === errs.name.el) { } }
      });
      if (bad) {
        var first = Object.keys(errs).map(function (k) { return errs[k]; }).filter(function (f) { return f.err && f.err.textContent; })[0];
        if (first && first.el) first.el.focus();
        return;
      }
      var lines = [
        'طلب سعر — بريفو / مورام',
        'الاسم: ' + errs.name.el.value.trim(),
        'الموبايل: ' + errs.phone.el.value.trim(),
        'النكهة: ' + errs.flavor.el.value,
        'الكمية: ' + errs.qty.el.value.trim()
      ];
      var shop = $('#q-shop');
      if (shop && shop.value.trim()) lines.push('المحل/المدينة: ' + shop.value.trim());
      var url = waLink(lines.join('\n'));
      var link = $('#qf-link');
      if (link) link.href = url;
      form.classList.add('sent');
      var w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
  }

  /* ---------------- year ---------------- */
  var yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
