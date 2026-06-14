/* CHECHIL — Animations Module v2.0 (adaptive)
 * Управляется из панели: Дизайн → ✨ Анимации
 * Режим хранится в design.json → themeSettings.animationsMode:
 *   'auto' — определяет мощность устройства и сам решает (по умолчанию)
 *   'on'   — всегда включены
 *   'off'  — всегда выключены (прежний вид сайта)
 * GSAP грузится с CDN ТОЛЬКО если по итогу решено анимировать.
 * Если CDN недоступен — сайт работает без анимаций, без ошибок.
 */
(function () {
  'use strict';

  /* ── 0. Системная настройка «уменьшить движение» — всегда главнее ── */
  if (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var PAGE = (function () {
    var p = (location.pathname.split('/').pop() || '').toLowerCase();
    if (p.indexOf('menu') !== -1)     return 'menu';
    if (p.indexOf('quiz') !== -1)     return 'quiz';
    if (p.indexOf('delivery') !== -1) return 'delivery';
    return 'index';
  }());

  /* CDN GSAP 3.12.5 — независим от GitHub-репозитория GreenSock.
   * Запасной вариант — jsdelivr, тоже не зависит от GitHub. */
  var GSAP_PRIMARY  = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
  var GSAP_FALLBACK = 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js';

  var _gsap = null;
  var _preloaderDone = false;

  /* ═══════════════════════════════════════════════════════════
     ОПРЕДЕЛЕНИЕ МОЩНОСТИ УСТРОЙСТВА
     Консервативно: выключаем только на ЯВНО слабых телефонах,
     чтобы случайно не лишить анимаций нормальный iPhone/Android.
  ═══════════════════════════════════════════════════════════ */
  function deviceIsWeak() {
    var n = navigator;

    /* 1. Пользователь сам просит экономить трафик (Android/Chromium) */
    var conn = n.connection || n.webkitConnection || n.mozConnection;
    if (conn) {
      if (conn.saveData) return true;
      if (/2g/.test(conn.effectiveType || '')) return true; // 2g и slow-2g
    }

    /* 2. Оперативная память (только Chromium/Android, iOS не отдаёт) */
    if (typeof n.deviceMemory === 'number' && n.deviceMemory <= 2) return true;

    /* 3. Ядра процессора (есть и на iOS Safari). 2 ядра = старый iPhone 6/SE
          или дешёвый Android */
    if (typeof n.hardwareConcurrency === 'number' && n.hardwareConcurrency <= 2) return true;

    return false; // во всех остальных случаях считаем устройство нормальным
  }

  /* Решение: что делать с режимом + устройством → true/false */
  function shouldAnimate(mode) {
    if (mode === 'off') return false;
    if (mode === 'on')  return true;
    /* 'auto' и всё неизвестное */
    return !deviceIsWeak();
  }

  /* ── Координация запуска: ждём и GSAP, и уход прелоадера ── */
  function maybeStart() {
    if (_gsap && _preloaderDone) runAnimations(_gsap);
  }

  function loadScript(src, onDone, onFail) {
    var s = document.createElement('script');
    s.src = src; s.onload = onDone; s.onerror = onFail;
    document.head.appendChild(s);
  }

  function loadGSAP() {
    if (window.gsap) { _gsap = window.gsap; maybeStart(); return; }
    loadScript(GSAP_PRIMARY, function () {
      _gsap = window.gsap; maybeStart();
    }, function () {
      loadScript(GSAP_FALLBACK, function () {
        _gsap = window.gsap; maybeStart();
      }, function () { /* оба CDN недоступны — тихо пропускаем */ });
    });
  }

  /* ── Прелоадер сообщает, что ушёл (см. инлайн-скрипты страниц) ── */
  window._chechilAnimReady = function () { _preloaderDone = true; maybeStart(); };
  if (window._chechilPreloaderDone) _preloaderDone = true; // страницы без прелоадера (quiz)

  /* Подстраховка: если прелоадер не дёрнул нас — стартуем по load */
  window.addEventListener('load', function () {
    setTimeout(function () { if (!_preloaderDone) { _preloaderDone = true; maybeStart(); } }, 450);
  });

  /* ── Читаем режим из design.json и только потом грузим GSAP ── */
  fetch('design.json', { cache: 'default' })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (data) {
      var ts = (data && data.themeSettings) || {};
      /* Совместимость со старым булевым флагом animationsEnabled */
      var mode = ts.animationsMode;
      if (!mode) mode = (ts.animationsEnabled === false) ? 'off' : 'auto';
      if (shouldAnimate(mode)) loadGSAP();
      /* иначе — ничего не грузим, сайт остаётся в прежнем виде */
    })
    .catch(function () {
      /* design.json недоступен → решаем по устройству (как 'auto') */
      if (shouldAnimate('auto')) loadGSAP();
    });

  /* ═══════════════════════════════════════════════════════════
     АНИМАЦИИ ПО СТРАНИЦАМ
  ═══════════════════════════════════════════════════════════ */

  function runAnimations(gsap) {
    if (PAGE === 'index')         runIndex(gsap);
    else if (PAGE === 'menu')     runMenu(gsap);
    else if (PAGE === 'quiz')     runQuiz(gsap);
    else if (PAGE === 'delivery') runDelivery(gsap);
  }

  /* ── Главная (index.html) ── */
  function runIndex(gsap) {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'all' } });
    tl.from('.hero',          { opacity: 0, y: -16, duration: 0.62 }, 0);
    tl.from('.section-label', { opacity: 0, y: 8,  duration: 0.44, stagger: 0.09 }, 0.14);
    tl.from('.btn',           { opacity: 0, y: 20, duration: 0.5,  stagger: 0.055 }, 0.18);
    tl.from('.promo-card',    { opacity: 0, x: 16, duration: 0.45, stagger: 0.07, ease: 'power2.out' }, 0.36);
    tl.from('.social-icon',   { opacity: 0, scale: 0.74, duration: 0.44, stagger: 0.06, ease: 'back.out(1.7)' }, 0.50);
    tl.from('.badge',         { opacity: 0, y: 10, duration: 0.38, stagger: 0.06, ease: 'power2.out' }, 0.60);
  }

  /* ── Меню (menu.html) ── */
  function runMenu(gsap) {
    setTimeout(function () {
      var pills = document.querySelectorAll('.cat-pill');
      if (pills.length) gsap.from(pills, {
        opacity: 0, y: -9, scale: 0.9, duration: 0.36, stagger: 0.04,
        ease: 'back.out(1.4)', clearProps: 'all'
      });
    }, 120);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        gsap.from(e.target, { opacity: 0, y: 14, duration: 0.4, ease: 'power2.out', clearProps: 'all' });
        io.unobserve(e.target);
      });
    }, { threshold: 0.07 });

    var tries = 0, observed = new Set();
    var poll = setInterval(function () {
      document.querySelectorAll('.menu-card').forEach(function (el) {
        if (!observed.has(el)) { observed.add(el); io.observe(el); }
      });
      if (++tries > 16) clearInterval(poll);
    }, 250);
  }

  /* ── Квиз (quiz.html) ── */
  function runQuiz(gsap) {
    gsap.from('.card', { opacity: 0, scale: 0.93, y: 22, duration: 0.58, ease: 'power3.out', clearProps: 'all' });
  }

  /* ── Доставка (delivery.html) ── */
  function runDelivery(gsap) {
    gsap.from('.app-header', { opacity: 0, y: -10, duration: 0.4, ease: 'power2.out', clearProps: 'all' });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        gsap.from(e.target, { opacity: 0, y: 12, duration: 0.38, ease: 'power2.out', clearProps: 'all' });
        io.unobserve(e.target);
      });
    }, { threshold: 0.07 });
    setTimeout(function () {
      document.querySelectorAll('.menu-card, .sec-head').forEach(function (el) { io.observe(el); });
    }, 200);
  }

}());
