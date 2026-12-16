/* /assets/src/core/portfolio-website.js
   Page behaviour for portfolio-website pages:
   - scrollable "browser window" with progress + pins + notes sync
   - pointer-driven 3D tilt for the hero screenshot
   GSAP / Lottie / cursor / blur-up / i18n are handled by the core engine. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function getLocale() {
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  var map = { fa: 'fa-IR', ar: 'ar-EG', tr: 'tr-TR', en: 'en-US', de: 'de-DE', it: 'it-IT' };
  return map[lang] || 'en-US';
}

function getPercentSuffix() {
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  return (lang === 'fa' || lang === 'ar') ? '٪' : '%';
}

function initDevice(stage) {
  var device = stage.querySelector('[data-pw-device]');
  if (!device) return;

  var viewport = device.querySelector('[data-pw-viewport]');
  var bar = device.querySelector('[data-pw-bar]');
  var pct = device.querySelector('[data-pw-pct]');
  var pins = Array.prototype.slice.call(device.querySelectorAll('[data-pw-pin]'));
  var notes = Array.prototype.slice.call(stage.querySelectorAll('[data-pw-note]'));
  if (!viewport) return;
  var nf = new Intl.NumberFormat(getLocale());
pins.forEach(function (pin, k) {
  var idx = Number(pin.getAttribute('data-index')) || (k + 1);
  pin.textContent = nf.format(idx);
});

  var current = -1;
  var ticking = false;
  var manual = false;

  function setActive(i) {
    if (i === current) return;
    current = i;
    pins.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
    notes.forEach(function (n, k) {
      var on = k === i;
      n.classList.toggle('is-active', on);
      n.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }

  function update() {
    ticking = false;
    var max = viewport.scrollHeight - viewport.clientHeight;
    var p = max > 0 ? viewport.scrollTop / max : 0;
    p = Math.min(1, Math.max(0, p));
    if (bar) bar.style.setProperty('--p', p.toFixed(3));
if (pct) pct.textContent = new Intl.NumberFormat(getLocale()).format(Math.round(p * 100)) + getPercentSuffix();

    var scrollable = viewport.scrollHeight > viewport.clientHeight + 1;
    device.setAttribute('data-end', p > 0.97 ? 'true' : 'false');
    device.setAttribute('data-scrollable', scrollable ? 'true' : 'false');

    if (manual) return;

    if (pins.length) {
      var center = viewport.scrollTop + viewport.clientHeight * 0.4;
      var best = 0;
      var bestDist = Infinity;
      pins.forEach(function (pin, k) {
        var d = Math.abs(pin.offsetTop - center);
        if (d < bestDist) { bestDist = d; best = k; }
      });
      setActive(best);
    }
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function goTo(i) {
    var pin = pins[i];
    if (!pin) return;
    var max = viewport.scrollHeight - viewport.clientHeight;
    if (max <= 0) return; // اسکرول‌ناپذیر → کاری نکن
    viewport.scrollTo({
      top: Math.max(0, pin.offsetTop - viewport.clientHeight * 0.35),
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  }

  function handleSelect(k) {
    manual = true;
    goTo(k);
    setActive(k);
  }

  viewport.addEventListener('scroll', function () {
    manual = false;
    requestUpdate();
  }, { passive: true });

  pins.forEach(function (pin, k) {
    pin.addEventListener('click', function () { handleSelect(k); });
  });
  notes.forEach(function (note, k) {
    note.addEventListener('click', function () { handleSelect(k); });
  });

  var img = viewport.querySelector('img');
  if (img && !img.complete) img.addEventListener('load', requestUpdate);
  if ('ResizeObserver' in window) {
    new ResizeObserver(requestUpdate).observe(viewport);
    if (img) new ResizeObserver(requestUpdate).observe(img);
  }
  window.addEventListener('resize', requestUpdate);

  update();
}

  function initTilt(el) {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var raf = null;
    var MAX = 6;

    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.classList.add('is-active');
        el.style.setProperty('--ry', ((x - 0.5) * MAX * 2).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * MAX * 2).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
    });

    el.addEventListener('pointerleave', function () {
      if (raf) cancelAnimationFrame(raf);
      el.classList.remove('is-active');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  }

  function boot() {
    document.querySelectorAll('[data-pw-stage]').forEach(initDevice);
    document.querySelectorAll('[data-pw-tilt]').forEach(initTilt);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();