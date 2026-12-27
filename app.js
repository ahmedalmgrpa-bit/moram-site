/* MORAM — إعدادات الموقع.
   كل حاجة بتتظبط من هنا: اللوجو وبيانات التواصل. أي خانة فاضية = العنصر بيتخفي. */
const SITE = {
  logo: 'assets/logo.png',
  phone: '+201042997747',           // الصيغة الدولية للينك tel:
  phoneLabel: '0104 299 7747',      // الشكل اللي بيتعرض للناس
  whatsapp: '201042997747',         // رقم واتساب بصيغة دولية من غير +
  waText: 'عايز أعرف سعر بريفو',    // الرسالة الجاهزة
  email: '',
  address: '',
  facebook: 'https://www.facebook.com/Moram.Industes/',
  instagram: ''
};

const $ = (id) => document.getElementById(id);
const digits = (v) => String(v).replace(/\D/g, '');
const AR = '٠١٢٣٤٥٦٧٨٩';
const arabic = (n) => String(n).replace(/\d/g, (d) => AR[+d]);
const waLink = (text) => 'https://wa.me/' + digits(SITE.whatsapp) + (text ? '?text=' + encodeURIComponent(text) : '');
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- logo ---------- */
(function initLogo() {
  const img = $('brand-logo');
  const brand = img && img.closest('.brand');
  if (!img || !SITE.logo) return;
  img.addEventListener('load', () => {
    img.hidden = false;
    brand && brand.classList.add('has-logo');
  });
  img.addEventListener('error', () => {
    img.hidden = true;
    brand && brand.classList.remove('has-logo');
  });
  img.src = SITE.logo;
})();

/* ---------- header / nav ---------- */
(function initHeader() {
  const toggle = $('nav-toggle');
  const nav = $('nav');
  if (!toggle || !nav) return;
  const head = document.getElementById('site-header');
  const close = () => {
    nav.classList.remove('is-open');
    toggle.classList.remove('is-x');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    document.body.style.overflow = '';
    if (head) head.classList.remove('is-menu');
    const f = document.getElementById('wa-float');
    if (f) f.style.display = '';
  };
  const fab = document.getElementById('wa-float');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    toggle.classList.toggle('is-x', open);
    if (head) head.classList.toggle('is-menu', open);
    if (fab) fab.style.display = open ? 'none' : '';
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });
  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
})();

/* ---------- contact links (header icons, menu, contact cards, footer) ---------- */
(function initLinks() {
  const tel = 'tel:' + String(SITE.phone || '').replace(/\s/g, '');
  const map = { phone: SITE.phone && tel, wa: SITE.whatsapp && waLink(SITE.waText), fb: SITE.facebook };
  document.querySelectorAll('[data-link]').forEach((a) => {
    const href = map[a.dataset.link];
    if (href) {
      a.href = href;
    } else {
      const card = a.closest('.contact-card');
      if (card) card.hidden = true; else a.hidden = true;
    }
  });
})();

/* ---------- contact + social ---------- */
(function initContact() {
  const list = $('contact-list');
  const empty = $('contact-empty');
  const items = [];
  if (SITE.phone) items.push({ icon: 'i-phone', text: '<bdi dir="ltr">' + (SITE.phoneLabel || SITE.phone) + '</bdi>', href: 'tel:' + SITE.phone.replace(/\s/g, '') });
  if (SITE.whatsapp) items.push({ icon: 'i-wa', text: 'واتساب', href: waLink(SITE.waText) });
  if (SITE.email) items.push({ icon: 'i-mail', text: SITE.email, href: 'mailto:' + SITE.email });
  if (SITE.address) items.push({ icon: 'i-pin', text: SITE.address, href: '' });
  if (SITE.facebook) items.push({ icon: 'i-fb', text: 'فيسبوك', href: SITE.facebook });

  if (list) {
    list.innerHTML = items.map((it) => {
      const inner = `<svg class="ico" aria-hidden="true"><use href="#${it.icon}"></use></svg><span>${it.text}</span>`;
      const ext = it.href && it.href.indexOf('tel:') !== 0 ? ' target="_blank" rel="noopener"' : '';
      return `<li>${it.href ? `<a href="${it.href}"${ext}>${inner}</a>` : inner}</li>`;
    }).join('');
    if (empty) empty.hidden = items.length > 0;
  }

  /* الأدوات نفسها بتتظبط في initLinks */

  /* بلوك واتساب الأخضر */
  const ctaWa = $('cta-wa');
  if (ctaWa) {
    if (SITE.whatsapp) {
      ctaWa.href = waLink(SITE.waText);
      ctaWa.hidden = false;
    } else {
      ctaWa.hidden = true;
    }
  }

  const wa = $('wa-float');
  if (wa && SITE.whatsapp) {
    wa.href = waLink(SITE.waText);
    wa.hidden = false;
  }
})();

/* ---------- year ---------- */
(function initYear() {
  const el = $('year');
  if (!el) return;
  el.textContent = arabic(new Date().getFullYear());
})();

/* ---------- scroll: progress bar, sticky header, hero parallax ---------- */
(function initScroll() {
  const header = $('site-header');
  const bar = $('progress-bar');
  const art = document.querySelector('.hero-art');
  const hero = document.querySelector('.hero');
  let ticking = false;

  const paint = () => {
    ticking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-stuck', y > 8);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    }
    if (art && hero && !reduceMotion()) {
      const cap = Math.min(40, y * 0.08);
      art.style.transform = 'translate3d(0,' + cap.toFixed(1) + 'px,0)';
    }
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(paint);
  };

  paint();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
})();

/* ---------- reveal on scroll ---------- */
(function initReveal() {
  if (reduceMotion() || !('IntersectionObserver' in window)) return;

  const groups = [
    ['.section-head', 0],
    ['.card', 70],
    ['.feature', 70],
    ['.stats', 0],
    ['.video-main', 0],
    ['.video-card', 80],
    ['.about-art', 0],
    ['.about-copy', 60],
    ['.why-card', 70],
    ['.strip', 0],
    ['.promise', 60],
    ['.tip', 70],
    ['.cta-wa', 0],
    ['.quote-copy', 0],
    ['.quote-form', 80],
    ['.band', 0]
  ];

  const targets = [];
  groups.forEach(([sel, step]) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (step) el.style.transitionDelay = i * step + 'ms';
      targets.push(el);
    });
  });

  /* العناصر الظاهرة فوق أول ما الصفحة تفتح تفضل زي ما هي (من غير وميض) */
  const pending = targets.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
  pending.forEach((el) => el.classList.add('rv'));
  if (!pending.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('in');
      io.unobserve(el);
      window.setTimeout(() => {
        el.classList.remove('rv', 'in');
        el.style.transitionDelay = '';
      }, 900);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

  pending.forEach((el) => io.observe(el));
})();

/* ---------- counters ---------- */
(function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const run = (el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    if (reduceMotion()) {
      el.textContent = arabic(target) + suffix;
      return;
    }
    const dur = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = arabic(Math.round(target * eased)) + suffix;
      if (p < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
})();

/* ---------- floating whatsapp: hides while the page moves ---------- */
(function initFabHide() {
  const fab = $('wa-float');
  if (!fab) return;
  const small = () => window.matchMedia('(max-width: 760px)').matches;
  const hero = document.querySelector('.hero');
  let timer = null;
  let footerOn = false;
  // on phones the button only appears once the reader is past the hero and the numbers card
  const gate = () => (hero ? hero.offsetHeight * 0.78 : 460);
  const update = () => {
    if (!small()) { fab.classList.remove('is-shown', 'is-hidden'); return; }
    fab.classList.toggle('is-shown', !footerOn && window.scrollY > gate());
  };
  update();

  // keep it away from the footer links
  const footer = document.querySelector('.site-footer');
  if (footer && 'IntersectionObserver' in window) {
    const fo = new IntersectionObserver((entries) => {
      entries.forEach((e) => { footerOn = e.isIntersecting; });
      update();
    }, { threshold: 0.04 });
    fo.observe(footer);
  }

  window.addEventListener('scroll', () => {
    if (!small()) return;
    fab.classList.add('is-hidden');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { fab.classList.remove('is-hidden'); update(); }, 480);
  }, { passive: true });
  window.addEventListener('resize', update);
})();

/* ---------- videos ---------- */
(function initVideos() {
  const main = $('v-main');
  const sound = $('sound-btn');
  const videos = Array.prototype.slice.call(document.querySelectorAll('.video-el'));

  const syncSound = () => {
    if (!main || !sound) return;
    const on = !main.muted;
    sound.classList.toggle('is-on', on);
    sound.setAttribute('aria-pressed', String(on));
    sound.setAttribute('aria-label', on ? 'كتم الصوت' : 'تشغيل الصوت');
  };

  if (main && sound) {
    main.muted = true;
    syncSound();
    main.addEventListener('playing', () => {
      const box = main.closest('.video-main');
      if (box) box.classList.add('is-playing');
    });
    sound.addEventListener('click', () => {
      main.muted = !main.muted;
      if (!main.muted) {
        main.play().catch(() => {});
        videos.forEach((v) => {
          if (v !== main && !v.paused) v.pause();
        });
      }
      syncSound();
    });
    const kick = main.play();
    if (kick && kick.catch) kick.catch(() => {});
  }

  document.querySelectorAll('.video-card').forEach((card) => {
    const video = card.querySelector('video');
    const btn = card.querySelector('.play-btn');
    if (!video || !btn) return;
    const start = () => {
      videos.forEach((v) => {
        if (v !== video) v.pause();
      });
      if (main) {
        main.muted = true;
        syncSound();
      }
      video.controls = true;
      card.classList.add('is-playing');
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    };
    btn.addEventListener('click', start);
    video.addEventListener('click', () => {
      if (!card.classList.contains('is-playing')) start();
    });
  });
})();

/* ---------- quote form ---------- */
(function initQuote() {
  const form = $('quote-form');
  const success = $('quote-success');
  const error = $('form-error');
  const again = $('quote-again');
  const submit = form && form.querySelector('button[type="submit"]');
  if (!form || !success) return;

  document.querySelectorAll('[data-flavor]').forEach((link) => {
    link.addEventListener('click', () => {
      const picked = link.dataset.flavor || '';
      const sel = $('q-flavor');
      if (sel && picked) {
        const hit = Array.prototype.slice.call(sel.options).some((o) => o.value === picked);
        if (hit) sel.value = picked;
      }
      const name = $('q-name');
      if (name && !name.value) name.focus({ preventScroll: true });
    });
  });

  const phoneOk = (v) => /^(\+?\d{8,15})$/.test(v.replace(/[\s-]/g, ''));

  const fields = [
    { el: $('q-name'), err: $('err-q-name'), check: (v) => (v ? '' : 'اكتب اسمك.') },
    { el: $('q-shop'), err: $('err-q-shop'), check: (v) => (v ? '' : 'اكتب اسم المحل أو النشاط.') },
    { el: $('q-phone'), err: $('err-q-phone'), check: (v) => (!v ? 'اكتب رقم الموبايل.' : (phoneOk(v) ? '' : 'الرقم مش مظبوط. اكتبه كده: 01012345678')) },
    { el: $('q-qty'), err: $('err-q-qty'), check: (v) => (v ? '' : 'اكتب الكمية اللي محتاجها.') }
  ].filter((f) => f.el);

  const showError = (field, msg) => {
    field.el.classList.toggle('is-invalid', !!msg);
    field.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (field.err) {
      field.err.textContent = msg;
      field.err.hidden = !msg;
    }
  };

  fields.forEach((field) => {
    field.el.addEventListener('input', () => showError(field, ''));
    field.el.addEventListener('blur', () => {
      if (field.el.value.trim()) showError(field, field.check(field.el.value.trim()));
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;
    fields.forEach((field) => {
      const msg = field.check(field.el.value.trim());
      showError(field, msg);
      if (msg && !firstBad) firstBad = field;
    });

    if (firstBad) {
      if (error) error.hidden = false;
      firstBad.el.focus({ preventScroll: false });
      return;
    }
    if (error) error.hidden = true;

    const value = (id) => ($(id) ? $(id).value.trim() : '');
    const lines = [
      SITE.waText,
      'الاسم: ' + value('q-name'),
      'المحل: ' + value('q-shop'),
      'الموبايل: ' + value('q-phone'),
      'الكمية: ' + value('q-qty')
    ];
    if (value('q-flavor')) lines.push('النكهة: ' + value('q-flavor'));
    const link = waLink(lines.join('\n'));
    const waBtn = $('quote-wa');
    if (waBtn) waBtn.href = link;

    if (submit) {
      submit.disabled = true;
      submit.dataset.label = submit.textContent;
      submit.textContent = 'بيتبعت…';
    }

    window.setTimeout(() => {
      const win = window.open(link, '_blank', 'noopener');
      if (win) win.opener = null;
      if (submit) {
        submit.disabled = false;
        submit.textContent = submit.dataset.label || 'اطلب سعر فوري';
      }
      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 550);
  });

  if (again) {
    again.addEventListener('click', () => {
      form.reset();
      chosen = '';
      flavor.hidden = true;
      fields.forEach((field) => showError(field, ''));
      success.hidden = true;
      form.hidden = false;
      const name = $('q-name');
      if (name) name.focus({ preventScroll: true });
    });
  }
})();

/* ---------- hero background video ---------- */
(function initHeroVideo() {
  const video = document.querySelector('.hero-video');
  if (!video) return;

  // reduced motion: keep the poster frame, never fetch the clip
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.removeAttribute('data-src');
    video.removeAttribute('data-src-m');
    return;
  }

  // starts with the page: pick the right file and play right away
  const src = window.matchMedia('(max-width: 760px)').matches ? video.dataset.srcM : video.dataset.src;
  if (src) {
    video.src = src;
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  }

  // stop decoding while the hero is off screen
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!video.src) return;
        if (entry.isIntersecting) {
          const p = video.play();
          if (p && p.catch) p.catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      });
    }, { threshold: 0.05 });
    io.observe(video);
  }
})();
