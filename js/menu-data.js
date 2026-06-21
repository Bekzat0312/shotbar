// ===== IMAGE LOADING UTILITIES =====

function transparentImgSrc() {
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="108" height="115" viewBox="0 0 108 115"%3E%3C/svg%3E';
}

// Экранирование значения для вставки в HTML-атрибут (защита от инъекции через ").
function escAttr(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// Разрешаем только безопасные схемы URL картинки (никаких javascript:/data: извне).
function safeImgUrl(u) {
  const s = String(u || '').trim();
  if (/^https?:\/\//i.test(s) || s.startsWith('/') || s.startsWith('./')) return escAttr(s);
  return '';
}

function buildMenuImg(imgUrl, safeName, itemId) {
  const url = safeImgUrl(imgUrl);
  if (!url) return '';
  const srcAttrs = USE_LIGHT_IOS_MODE
    ? `src="${transparentImgSrc()}" data-src="${url}"`
    : `src="${url}"`;
  return `<img ${srcAttrs} alt="${safeName}" loading="lazy" decoding="async" fetchpriority="low" width="108" height="115" onerror="handleMenuImageError(this, ${itemId})">`;
}

// Показываем эмодзи-заглушку если фото не загрузилось.
// Если у img ещё есть data-src — это ошибка на SVG-заглушке при отложенной
// загрузке (iOS Safari / Instagram), а не на реальном фото. Игнорируем.
function handleMenuImageError(img, itemId) {
  if (img.dataset && img.dataset.src) return;
  img.style.display = 'none';
  const fallback = img.nextElementSibling;
  if (fallback) fallback.style.display = 'flex';
}

function loadDeferredImage(img) {
  if (!img || !img.dataset || !img.dataset.src) return;
  // Восстанавливаем видимость — onerror мог сработать на SVG-заглушке
  img.style.display = '';
  const fallback = img.nextElementSibling;
  if (fallback && fallback.classList.contains('fallback')) {
    fallback.style.display = 'none';
  }
  img.src = img.dataset.src;
  img.removeAttribute('data-src');
}

let _menuImgObserver = null;

// Подгружает все отложенные фото, попавшие в зону видимости (+запас).
// Работает НЕ завися от IntersectionObserver — это страховка для
// in-app браузера Instagram и iOS Safari, где Observer иногда молчит.
function _flushNearViewportImages(margin) {
  const remaining = document.querySelectorAll('img[data-src]');
  if (!remaining.length) return;
  const limit = window.innerHeight + (margin || 600);
  remaining.forEach(img => {
    const rect = img.getBoundingClientRect();
    if (rect.top < limit && rect.bottom > -limit) {
      loadDeferredImage(img);
      if (_menuImgObserver) _menuImgObserver.unobserve(img);
    }
  });
}

// Глобальная страховка на скролл/тач — вешается один раз.
let _scrollFlushBound = false;
function _bindScrollFlush() {
  if (_scrollFlushBound) return;
  _scrollFlushBound = true;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { _flushNearViewportImages(800); ticking = false; });
  };
  // passive — чтобы не тормозить скролл в Safari/Instagram
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('touchmove', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

function initDeferredMenuImages(root) {
  const scope = root || document;
  const imgs = Array.from(scope.querySelectorAll('img[data-src]'));
  if (!imgs.length) return;

  _bindScrollFlush();

  if ('IntersectionObserver' in window) {
    if (!_menuImgObserver) {
      _menuImgObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          loadDeferredImage(entry.target);
          _menuImgObserver.unobserve(entry.target);
        });
      }, { rootMargin: USE_LIGHT_IOS_MODE ? '600px 0px' : '300px 0px' });
    }
    imgs.forEach(img => _menuImgObserver.observe(img));

    // Fallback: Safari/Instagram иногда не стреляют Observer при первом рендере.
    // Instagram особенно ненадёжен — прогоняем несколько раз с нарастающим интервалом.
    const margin = IS_INSTAGRAM ? 1200 : 600;
    requestAnimationFrame(() => _flushNearViewportImages(margin));
    setTimeout(() => _flushNearViewportImages(margin), 300);
    setTimeout(() => _flushNearViewportImages(margin), 1000);
    if (IS_INSTAGRAM) setTimeout(() => _flushNearViewportImages(margin), 2500);
    return;
  }

  imgs.forEach((img, i) => setTimeout(() => loadDeferredImage(img), i * 40));
}
