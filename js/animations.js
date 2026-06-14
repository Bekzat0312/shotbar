/* CHECHIL — Animations Module v1.0
 * Управляется из панели: Дизайн → ✨ Анимации
 * Флаг хранится в design.json → themeSettings.animationsEnabled
 * GSAP грузится с CDN только если анимации включены (~27 KB gzip)
 * Если CDN недоступен — сайт работает без анимаций, без ошибок
 */
(function () {
  'use strict';

  /* Уважаем системную настройку «уменьшить движение» */
  if (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var PAGE = (function () {
    var p = (location.pathname.split('/').pop() || '').toLowerCase();
    if (p.indexOf('menu') !== -1)     return 'menu';
    if (p.indexOf('quiz') !== -1)     return 'quiz';
    if (p.indexOf('delivery') !== -1) return 'delivery';
    return 'index';
  }());

  /* CDN GSAP 3.12.5 — независим от GitHub-репозитория GreenSock:
   * cdnjs.cloudflare.com кэширует npm-пакет самостоятельно.
   * Запасной вариант: jsdelivr тоже не зависит от GitHub.      */
  var GSAP_PRIMARY = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
  var GSAP_FALLBACK = 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js';

  var _gsap = null;
  var _enabled = null;   /* null=ещё не знаем, true/false=решено */
  var _preloaderDone = false;

  /* ── Координация: запускаем когда готово всё три ── */
  function maybeStart() {
    if (_enabled !== true || !_gsap || !_preloaderDone) return;
    runAnimations(_gsap);
  }

  /* ── 1. Грузим GSAP с CDN (с fallback) ── */
  function loadScript(src, onDone, onFail) {
    var s = document.createElement('script');
    s.src = src;
    s.onload  = onDone;
    s.onerror = onFail;
    document.head.appendChild(s);
  }

  if (window.gsap) {
    _gsap = window.gsap;
  } else {
    loadScript(GSAP_PRIMARY, function () {
      _gsap = window.gsap;
      maybeStart();
    }, function () {
      /* primary CDN failed — пробуем fallback */
      loadScript(GSAP_FALLBACK, function () {
        _gsap = window.gsap;
        maybeStart();
      }, function () { /* оба CDN недоступны — тихо пропускаем */ });
    });
  }

  /* ── 2. Проверяем флаг из design.json ── */
  fetch('design.json', { cache: 'default' })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (data) {
      var ts = data && data.themeSettings;
      _enabled = !(ts && ts.animationsEnabled === false);
      maybeStart();
    })
    .catch(function () {
      /* Если design.json недоступен — включаем по умолчанию */
      _enabled = true;
      maybeStart();
    });

  /* ── 3. Ждём, пока прелоадер уйдёт со страницы ── */
  /* Вызывается из скрипта удаления прелоадера на каждой странице.
   * На страницах без прелоадера (quiz) флаг может быть выставлен
   * до загрузки этого скрипта — проверяем сразу. */
  window._chechilAnimReady = function () {
    _preloaderDone = true;
    maybeStart();
  };
  if (window._chechilPreloaderDone) {
    _preloaderDone = true;
    /* maybeStart() сработает когда _gsap и _enabled тоже готовы */
  }

  /* Fallback: если страница не имеет прелоадера или скрипт не вызвал нас */
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (!_preloaderDone) {
        _preloaderDone = true;
        maybeStart();
      }
    }, 450);
  });

  /* ═══════════════════════════════════════════════════════════
     АНИМАЦИИ ПО СТРАНИЦАМ
  ═══════════════════════════════════════════════════════════ */

  function runAnimations(gsap) {
    if (PAGE === 'index')    runIndex(gsap);
    else if (PAGE === 'menu')     runMenu(gsap);
    else if (PAGE === 'quiz')     runQuiz(gsap);
    else if (PAGE === 'delivery') runDelivery(gsap);
  }

  /* ── Главная (index.html) ── */
  function runIndex(gsap) {
    var tl = gsap.timeline({
      defaults: { ease: 'power3.out', clearProps: 'all' }
    });

    /* Героя — мягко вниз */
    tl.from('.hero', { opacity: 0, y: -16, duration: 0.62 }, 0);

    /* Лейблы секций */
    tl.from('.section-label', { opacity: 0, y: 8, duration: 0.44, stagger: 0.09 }, 0.14);

    /* Кнопки — снизу, одна за другой */
    tl.from('.btn', { opacity: 0, y: 20, duration: 0.5, stagger: 0.055 }, 0.18);

    /* Промо-карточки — из правого края */
    tl.from('.promo-card', {
      opacity: 0, x: 16, duration: 0.45, stagger: 0.07, ease: 'power2.out'
    }, 0.36);

    /* Соцсети — масштаб + отскок */
    tl.from('.social-icon', {
      opacity: 0, scale: 0.74, duration: 0.44, stagger: 0.06, ease: 'back.out(1.7)'
    }, 0.50);

    /* Бейджи (время, адрес, бар) */
    tl.from('.badge', {
      opacity: 0, y: 10, duration: 0.38, stagger: 0.06, ease: 'power2.out'
    }, 0.60);
  }

  /* ── Меню (menu.html) ── */
  function runMenu(gsap) {
    /* Пилюли категорий появляются чуть позже чем DOM */
    setTimeout(function () {
      var pills = document.querySelectorAll('.cat-pill');
      if (pills.length) {
        gsap.from(pills, {
          opacity: 0, y: -9, scale: 0.9,
          duration: 0.36, stagger: 0.04,
          ease: 'back.out(1.4)', clearProps: 'all'
        });
      }
    }, 120);

    /* Карточки меню — ленивый вход через IntersectionObserver */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        gsap.from(e.target, {
          opacity: 0, y: 14, duration: 0.4, ease: 'power2.out', clearProps: 'all'
        });
        io.unobserve(e.target);
      });
    }, { threshold: 0.07 });

    /* Меню строится асинхронно → опрашиваем пока не появятся карточки */
    var tries = 0;
    var observed = new Set();
    var poll = setInterval(function () {
      document.querySelectorAll('.menu-card').forEach(function (el) {
        if (!observed.has(el)) { observed.add(el); io.observe(el); }
      });
      if (++tries > 16) clearInterval(poll);
    }, 250);
  }

  /* ── Квиз (quiz.html) ── */
  function runQuiz(gsap) {
    gsap.from('.card', {
      opacity: 0, scale: 0.93, y: 22,
      duration: 0.58, ease: 'power3.out', clearProps: 'all'
    });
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
      document.querySelectorAll('.menu-card, .sec-head').forEach(function (el) {
        io.observe(el);
      });
    }, 200);
  }

}());
