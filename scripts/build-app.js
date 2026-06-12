const fs   = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const www  = path.join(root, 'www');
fs.mkdirSync(www, { recursive: true });

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// 1. viewport-fit=cover — нужно для iOS safe-area
html = html.replace(
  'content="width=device-width, initial-scale=1.0"',
  'content="width=device-width, initial-scale=1.0, viewport-fit=cover"'
);

// 2. class="app-mode" на body
html = html.replace('<body>', '<body class="app-mode">');

// 3. App-specific CSS + splash стили
const appCSS = `
<style id="app-styles">
/* === APP: баннер на всю ширину, без боковых отступов === */
body.app-mode .hero {
  margin: 0 0 8px;
  border-radius: 0 0 26px 26px;
  height: clamp(200px, 55vw, 280px);
}
body.app-mode .wrap {
  max-width: 100%;
  padding-top: env(safe-area-inset-top, 0px);
}
body.app-mode .content {
  padding-top: 14px;
}

/* === SPLASH SCREEN === */
#app-splash {
  position: fixed; inset: 0; z-index: 99999;
  background: #fecc00;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 10px;
  transition: opacity 0.45s ease;
}
.splash-logo {
  font-family: -apple-system, BlinkMacSystemFont, 'Gilroy', system-ui, sans-serif;
  font-weight: 900;
  font-size: clamp(64px, 22vw, 96px);
  color: #111;
  letter-spacing: 5px;
  line-height: 1;
}
.splash-sub {
  font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 3.5px;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
}
</style>`;
html = html.replace('</head>', appCSS + '\n</head>');

// 4. Splash HTML + dismiss logic сразу после <body class="app-mode">
const splashHTML = `<div id="app-splash">
  <div class="splash-logo">CHECHIL</div>
  <div class="splash-sub">Ресторан &amp; Бар</div>
</div>
<script>
(function () {
  var sp = document.getElementById('app-splash');
  var t0 = Date.now();
  function hide() {
    var wait = Math.max(0, 1600 - (Date.now() - t0));
    setTimeout(function () {
      sp.style.opacity = '0';
      setTimeout(function () { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); }, 450);
    }, wait);
  }
  if (document.readyState === 'complete') { hide(); }
  else { window.addEventListener('load', hide); }
})();
</script>`;
html = html.replace('<body class="app-mode">', '<body class="app-mode">\n' + splashHTML);

// 5. Пишем www/index.html
fs.writeFileSync(path.join(www, 'index.html'), html);

// 6. Копируем остальные ассеты
['style.css', 'script.js', 'menu.json', 'manifest.json'].forEach(function (f) {
  fs.copyFileSync(path.join(root, f), path.join(www, f));
});
['js', 'fonts'].forEach(function (d) {
  fs.cpSync(path.join(root, d), path.join(www, d), { recursive: true });
});

console.log('✓ www/ обновлён для приложения');
