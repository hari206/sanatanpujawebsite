(function () {
  'use strict';
  var CFG = window.SP_CONFIG || {};
  var PHONE = CFG.PHONE || '918500329642';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // preloader
  var loader = document.getElementById('loader');
  function hideLoader() { if (loader) loader.classList.add('hide'); }
  window.addEventListener('load', function () { setTimeout(hideLoader, 500); });
  setTimeout(hideLoader, 3000);

  // mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('header.site nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  // scroll: progress bar, header shrink, back to top
  var bar = document.getElementById('progress');
  var header = document.querySelector('header.site');
  var top = document.querySelector('.to-top');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    if (header) header.classList.toggle('scrolled', h.scrollTop > 40);
    if (top) top.classList.toggle('show', h.scrollTop > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // scroll reveal (with stagger)
  var items = document.querySelectorAll('.reveal, .step');
  items.forEach(function (el, i) {
    if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', ((i % 3) * 0.12) + 's');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('show'); });
  }

  // falling petals in hero
  var pet = document.querySelector('.petals');
  if (pet && !reduce) {
    var n = window.innerWidth < 600 ? 10 : 20;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'petal' + (i % 3 === 0 ? ' y' : '');
      var size = 10 + Math.random() * 14;
      s.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + size + 'px;height:' + (size * 1.3) + 'px;' +
        '--dx:' + ((Math.random() - 0.5) * 160) + 'px;' +
        'animation-duration:' + (9 + Math.random() * 9) + 's;animation-delay:' + (-Math.random() * 14) + 's';
      pet.appendChild(s);
    }
  }

  // 3D tilt on service cards (pointer devices only)
  if (!reduce && window.matchMedia && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function (c) {
      c.classList.add('tilt');
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(700px) rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 8) + 'deg) translateY(-6px)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  // hero parallax
  var logo = document.querySelector('.logo-wrap');
  if (logo && !reduce) {
    window.addEventListener('scroll', function () {
      var y = Math.min(window.scrollY, 600);
      logo.style.transform = 'translateY(' + (y * 0.18) + 'px)';
    }, { passive: true });
  }

  // button ripple
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    var r = b.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'rip';
    s.style.left = (e.clientX - r.left - 20) + 'px';
    s.style.top = (e.clientY - r.top - 20) + 'px';
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  });

  // ---------- language (Telugu / English) ----------
  var lang = 'te';
  function t(key) {
    var d = (window.I18N && window.I18N[lang]) || {};
    return d[key] !== undefined ? d[key] : key;
  }
  function applyLang(l) {
    if (!window.I18N || !window.I18N[l]) l = 'te';
    lang = l;
    var d = window.I18N[l];
    document.documentElement.lang = l;
    document.body.classList.toggle('lang-en', l === 'en');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (d[k] !== undefined) el.textContent = d[k];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (d[k] !== undefined) el.setAttribute('placeholder', d[k]);
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === l);
    });
    try { localStorage.setItem('sp_lang', l); } catch (e) {}
  }
  var saved = null;
  try { saved = new URLSearchParams(location.search).get('lang') || localStorage.getItem('sp_lang'); } catch (e) {}
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
  });
  if (saved && saved !== 'te') applyLang(saved);

  // download-app buttons
  var toast = document.getElementById('toast');
  var toastTimer;
  document.querySelectorAll('[data-app]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (CFG.APP_URL) { window.open(CFG.APP_URL, '_blank', 'noopener'); return; }
      if (!toast) return;
      toast.textContent = t('app_soon');
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
    });
  });

  // year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // booking form -> WhatsApp (message is written in the chosen language)
  var form = document.getElementById('bookingForm');
  if (form) {
    var sel = document.getElementById('service');
    var pre = new URLSearchParams(location.search).get('service');
    if (pre && sel && sel.options[parseInt(pre, 10)]) sel.selectedIndex = parseInt(pre, 10);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      if (!/^[0-9+\-\s]{10,15}$/.test(phone)) {
        alert(t('alert_phone'));
        form.phone.focus();
        return;
      }
      var msg =
        t('msg_hello') + '\n' +
        t('msg_name') + ': ' + name + '\n' +
        t('msg_phone') + ': ' + phone + '\n' +
        t('msg_service') + ': ' + form.service.value + '\n' +
        t('msg_date') + ': ' + (form.date.value || '-') + '\n' +
        t('msg_place') + ': ' + (form.place.value || '-') + '\n' +
        t('msg_details') + ': ' + (form.message.value || '-');
      window.location.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg);
    });
  }

  // gallery lightbox
  var gItems = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var lbox = document.getElementById('lightbox');
  if (lbox && gItems.length) {
    var lbImg = lbox.querySelector('img'), lbCap = lbox.querySelector('.lb-cap'), cur = 0;
    var show = function (n) {
      cur = (n + gItems.length) % gItems.length;
      lbImg.src = gItems[cur].getAttribute('data-full');
      var c = gItems[cur].querySelector('.cap');
      lbCap.textContent = c ? c.textContent : '';
      lbox.classList.add('open');
    };
    var closeLb = function () { lbox.classList.remove('open'); };
    gItems.forEach(function (g, k) { g.addEventListener('click', function () { show(k); }); });
    lbox.querySelector('.lb-close').addEventListener('click', closeLb);
    lbox.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
    lbox.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
    lbox.addEventListener('click', function (e) { if (e.target === lbox) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }
})();
