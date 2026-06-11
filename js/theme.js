function applyTheme(t) {
  if (!t) return;
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const applyTo = Array.isArray(t.applyTo) ? t.applyTo : ['menu','delivery','index'];
  const isMenu     = page.includes('menu')     && applyTo.includes('menu');
  const isDelivery = page.includes('delivery') && applyTo.includes('delivery');
  if (!isMenu && !isDelivery) return;
  const pageKey = isMenu ? 'menu' : 'delivery';

  // ── Цвета ──────────────────────────────────────────────────────────────────
  // Меню — одна тёмная палитра, плоские ключи применяются как раньше.
  // У доставки два режима (день/ночь): цвета берутся из t.modes.{day,night}
  // и подключаются <style>-тегом, чтобы переключатель body.night продолжал
  // работать (инлайн-стили перебивали оба режима и ломали дневную тему).
  const root = document.documentElement;
  if (isMenu) {
    if (t.accentColor) root.style.setProperty('--yellow', t.accentColor);
    if (t.bgColor)     { root.style.setProperty('--black', t.bgColor); document.body.style.background = t.bgColor; }
    if (t.textColor)   root.style.setProperty('--white', t.textColor);
    if (t.surfaceColor){ root.style.setProperty('--gray', t.surfaceColor); root.style.setProperty('--gray2', t.surfaceColor); }
    if (t.mutedColor)  root.style.setProperty('--text-muted', t.mutedColor);
  } else if (t.modes && typeof t.modes === 'object') {
    const day = t.modes.day || {};
    const night = t.modes.night || {};
    let css = '';
    const dayVars = [];
    if (day.accentColor)  dayVars.push('--yellow:' + day.accentColor);
    if (day.textColor)    dayVars.push('--black:' + day.textColor);
    if (day.cardColor)    dayVars.push('--white:' + day.cardColor);
    if (day.surfaceColor) dayVars.push('--gray:' + day.surfaceColor, '--gray2:' + day.surfaceColor);
    if (day.mutedColor)   dayVars.push('--text-muted:' + day.mutedColor);
    if (dayVars.length) css += ':root{' + dayVars.join(';') + '}';
    if (day.bgColor) css += 'body:not(.night){background:' + day.bgColor + '}body:not(.night) #app{background:' + day.bgColor + '}';
    const nightVars = [];
    if (night.accentColor)  nightVars.push('--yellow:' + night.accentColor);
    if (night.bgColor)      nightVars.push('--nm-bg:' + night.bgColor, '--nm-bg2:' + night.bgColor);
    if (night.cardColor)    nightVars.push('--nm-card:' + night.cardColor, '--nm-card2:' + night.cardColor);
    if (night.textColor)    nightVars.push('--nm-text:' + night.textColor);
    if (night.surfaceColor) nightVars.push('--nm-gray:' + night.surfaceColor, '--nm-gray2:' + night.surfaceColor);
    if (night.mutedColor)   nightVars.push('--nm-muted:' + night.mutedColor);
    if (nightVars.length) css += 'body.night{' + nightVars.join(';') + '}';
    if (css) {
      const style = document.createElement('style');
      style.id = 'cms-theme-colors';
      style.textContent = css;
      document.head.appendChild(style);
    }
  }
  if (t.borderRadius != null) root.style.setProperty('--radius', t.borderRadius + 'px');

  // ── Шрифты ────────────────────────────────────────────────────────────────
  if (t.customFonts && t.customFonts.length) {
    const style = document.createElement('style');
    style.textContent = t.customFonts.map(f =>
      `@font-face{font-family:'${f.name}';src:url('${f.url}');font-weight:${f.weight||400};font-style:normal;font-display:swap}`
    ).join('\n');
    document.head.appendChild(style);
  }
  if (t.bodyFont) document.body.style.fontFamily = `'${t.bodyFont}', system-ui, sans-serif`;

  // ── Логотип ───────────────────────────────────────────────────────────────
  if (t.logoUrl)
    document.querySelectorAll('.header-logo').forEach(el => { el.src = t.logoUrl; });

  // ── Фавикон ───────────────────────────────────────────────────────────────
  if (t.faviconUrl) {
    document.querySelectorAll('link[rel*="icon"]').forEach(el => { el.href = t.faviconUrl; });
  }

  // ── Название сайта ────────────────────────────────────────────────────────
  const name = t.siteName;
  if (name) {
    const metaAppTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (metaAppTitle) metaAppTitle.content = name;
    const metaOgSite = document.querySelector('meta[property="og:site_name"]');
    if (metaOgSite) metaOgSite.content = name;
  }

  // ── OG-изображение ────────────────────────────────────────────────────────
  if (t.ogImageUrl) {
    ['meta[property="og:image"]','meta[name="twitter:image"]'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) el.content = t.ogImageUrl;
    });
  }

  // ── SEO по странице ───────────────────────────────────────────────────────
  const ps = (t.pages || {})[pageKey];
  if (ps) {
    if (ps.title)         document.title = ps.title;
    const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el && val) el.content = val; };
    setMeta('meta[name="description"]',          ps.description);
    setMeta('meta[name="keywords"]',             ps.keywords);
    setMeta('meta[property="og:title"]',         ps.ogTitle   || ps.title);
    setMeta('meta[property="og:description"]',   ps.ogDescription || ps.description);
    setMeta('meta[name="twitter:title"]',        ps.ogTitle   || ps.title);
    setMeta('meta[name="twitter:description"]',  ps.ogDescription || ps.description);
  } else if (name) {
    document.title = document.title.replace(/CHECHIL/g, name);
  }
}
