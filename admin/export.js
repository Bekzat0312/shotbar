const GITHUB_EXPORT_KEY = 'chechil_github_export';
const DEFAULT_GITHUB_REPO = 'Bekzat0312/chechil-full';
const DEFAULT_GITHUB_BRANCH = 'main';
function getGitHubCfg() {
  try { return JSON.parse(localStorage.getItem(GITHUB_EXPORT_KEY) || 'null') || {}; } catch(e) { return {}; }
}
function saveGitHubCfg(cfg) { localStorage.setItem(GITHUB_EXPORT_KEY, JSON.stringify(cfg)); }
function parseGitHubRepo(value) {
  const v = String(value || '').trim().replace(/\.git$/i, '').replace(/\/+$/,'');
  const m = v.match(/github\.com\/([^/]+)\/([^/#?]+)/i) || v.match(/^([^/\s]+)\/([^/\s]+)$/);
  return m ? { owner: m[1], repo: m[2] } : null;
}
function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}
function stripBase64Data(data) {
  return data.map(cat => ({
    ...cat,
    items: cat.items.map(it => it.img && it.img.startsWith('data:') ? {...it, img: undefined} : it)
  }));
}

// ─── Настройки главной страницы ───
const INDEX_SETTINGS_KEY = 'chechil_index_settings';
const DEFAULT_INDEX_SETTINGS = {
  whatsapp: 'https://wa.me/77774757744',
  whatsappTitle: 'Забронировать стол',
  whatsappDesc: 'Ответим в WhatsApp',
  deliveryEnabled: true,
  deliveryMode: 'soon',
  deliveryUrl: 'delivery.html',
  deliveryTitle: 'Доставка',
  deliveryDesc: 'Заказ на дом',
  menuUrl: 'menu.html',
  menuTitle: 'Меню',
  menuDesc: 'Книга удовольствий',
  quizEnabled: true,
  quizUrl: 'quiz.html',
  loyaltyUrl: 'https://irc.org.kz/app_stores/2',
  gisUrl: 'https://2gis.kz/uralsk/search/%D1%87%D0%B5%D1%87%D0%B8%D0%BB%20%D1%83%D1%80%D0%B0%D0%BB%D1%8C%D1%81%D0%BA/firm/70000001066441458/51.397679%2C51.238834?m=51.397714%2C51.23881%2F17.61',
  instagram: 'https://www.instagram.com/chechil_uralsk/',
  tiktok: 'https://www.tiktok.com/@chechil_oral?_r=1&_t=ZS-966jaGxMZT2',
  youtube: 'https://youtube.com/@chechil_uralsk',
  threads: 'https://www.threads.com/@chechil_uralsk?xmt=AQF0AIazac1nlgXQJZDvjbRxj3igDTQ6LjAUtpLyTp12YDQ',
  quizMinAge: 18,
  quizMaxAge: 99,
  menuPhotos: true,
  indexBanners: [
    {url:'1.png'},{url:'2.png'},{url:'3.png'}
  ],
};
let indexSettings = (()=>{ try { return JSON.parse(localStorage.getItem(INDEX_SETTINGS_KEY)||'null') || DEFAULT_INDEX_SETTINGS; } catch(e){ return DEFAULT_INDEX_SETTINGS; } })();

function saveIndexSettings() {
  localStorage.setItem(INDEX_SETTINGS_KEY, JSON.stringify(indexSettings));
}

const THEME_SETTINGS_KEY = 'chechil_theme_settings';
const DEFAULT_THEME_SETTINGS = {
  // Дизайн (страница «Меню» — одна тёмная палитра)
  accentColor: '#fecc00',
  bgColor: '#111111',
  textColor: '#ffffff',
  surfaceColor: '#1a1a1a',
  mutedColor: '#888888',
  // Доставка — отдельные палитры для дневного и ночного режимов
  modes: {
    day:   { accentColor:'#fecc00', bgColor:'#f6f6f4', cardColor:'#ffffff', surfaceColor:'#f4f4f4', textColor:'#111111', mutedColor:'#888888' },
    night: { accentColor:'#fecc00', bgColor:'#0a0a0a', cardColor:'#161616', surfaceColor:'#1a1a1a', textColor:'#e8e8e8', mutedColor:'#666666' },
  },
  borderRadius: 16,
  bodyFont: 'Mabry Pro',
  headingFont: 'Gilroy',
  customFonts: [],
  logoUrl: '',
  applyTo: ['menu', 'delivery', 'index'],
  // Брендинг
  siteName: 'CHECHIL',
  siteTagline: 'Ресторан и бар',
  siteUrl: 'https://chechil-uralsk.ru',
  faviconUrl: '',
  ogImageUrl: 'https://res.cloudinary.com/dggq4pjq2/image/upload/f_auto,q_auto,w_1200,h_630,c_fill/WhatsApp_Image_2026-06-05_at_14.59.20_q6qvrk',
  // Контакты / Schema.org
  phone: '+77774757744',
  address: 'Абулхаир хана 91/4',
  city: 'Уральск',
  region: 'Западно-Казахстанская область',
  country: 'KZ',
  openingHours: '12:00–02:00',
  cuisine: 'Казахская кухня, Европейская кухня, Гриль',
  // Анимации: 'auto' | 'on' | 'off'
  animationsMode: 'auto',
  // SEO по страницам
  pages: {
    index: {
      title: 'CHECHIL — Ресторан и бар в Уральске | Мангал, стейки, пиво',
      description: 'CHECHIL — ресторан и бар в Уральске. Мангал, стейки, морепродукты, пицца, пиво. Бронирование столов.',
      keywords: 'Чечил, CHECHIL, ресторан Уральск, бар Уральск, мангал, стейки',
      ogTitle: 'CHECHIL — Ресторан и бар в Уральске',
      ogDescription: 'Мангал, стейки, морепродукты, пицца и живое пиво. Бронируйте стол в WhatsApp.',
    },
    menu: {
      title: 'CHECHIL — Меню ресторана в Уральске',
      description: 'CHECHIL — ресторан и бар в Уральске. Мангал, стейки, морепродукты, пицца, паста. Смотрите полное меню онлайн.',
      keywords: 'CHECHIL, меню ресторана, мангал, стейки, шашлык, пицца, паста',
      ogTitle: 'CHECHIL — Меню ресторана',
      ogDescription: 'Мангал, стейки, морепродукты, пицца и бар. Полное меню ресторана CHECHIL.',
    },
    delivery: {
      title: 'CHECHIL — Доставка еды в Уральске',
      description: 'CHECHIL — доставка еды по Уральску. Мангал, стейки, морепродукты, пицца, паста.',
      keywords: 'CHECHIL, доставка еды Уральск, меню доставки, заказ еды',
      ogTitle: 'CHECHIL — Доставка и меню',
      ogDescription: 'Мангал, стейки, морепродукты, пицца и бар. Заказ доставки онлайн.',
    },
  },
};
function mergeThemeSettings(s) {
  if (!s) return JSON.parse(JSON.stringify(DEFAULT_THEME_SETTINGS));
  const d = DEFAULT_THEME_SETTINGS;
  return {
    ...d, ...s,
    modes: {
      day:   { ...d.modes.day,   ...((s.modes||{}).day||{}) },
      night: { ...d.modes.night, ...((s.modes||{}).night||{}) },
    },
  };
}
let themeSettings = (()=>{ try { return mergeThemeSettings(JSON.parse(localStorage.getItem(THEME_SETTINGS_KEY)||'null')); } catch(e){ return mergeThemeSettings(null); } })();
function saveThemeSettings() { localStorage.setItem(THEME_SETTINGS_KEY, JSON.stringify(themeSettings)); }

function renderIndexPage() {
  const s = indexSettings;
  document.getElementById('content').innerHTML = `
  <div class="promo-section">
    <div class="promo-page-title">🔗 Таплинк</div>
    <div class="promo-page-sub">Управление ссылками и кнопками. После сохранения нажмите «Экспорт JSON → 🚀 Экспорт в GitHub»</div>

    <!-- Контакты таплинка -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📍</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Контакты и часы</div>
          <div class="promo-card-sub">Строка под логотипом, кнопка «Позвонить», адрес и статус «Открыто»</div>
        </div>
      </div>
      <div class="promo-fields">
        <div><label>Строка настроения</label><input id="is-tagline" value="${escH(s.tagline||'')}" placeholder="Уральск, после полуночи"></div>
        <div class="fr">
          <div><label>Телефон</label><input id="is-phone" value="${escH(s.phone||'')}" placeholder="+77000000000"></div>
          <div><label>Адрес</label><input id="is-address" value="${escH(s.address||'')}" placeholder="Уральск, ул. …"></div>
        </div>
        <div class="fr">
          <div><label>Открываемся</label><input id="is-hoursOpen" type="time" value="${escH(s.hoursOpen||'18:00')}"></div>
          <div><label>Закрываемся</label><input id="is-hoursClose" type="time" value="${escH(s.hoursClose||'04:00')}"></div>
        </div>
        <div><label>Часы — текст в подвале</label><input id="is-hoursText" value="${escH(s.hoursText||'')}" placeholder="Ежедневно с 18:00 до последнего гостя"></div>
      </div>
    </div>

    <!-- WhatsApp -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">💬</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Кнопка WhatsApp (бронь)</div>
          <div class="promo-card-sub">Зелёная кнопка «Забронировать стол»</div>
        </div>
      </div>
      <div class="promo-fields">
        <div><label>Ссылка WhatsApp</label><input id="is-whatsapp" value="${escH(s.whatsapp)}" placeholder="https://wa.me/7..."></div>
        <div class="fr">
          <div><label>Заголовок</label><input id="is-waTitle" value="${escH(s.whatsappTitle)}"></div>
          <div><label>Описание</label><input id="is-waDesc" value="${escH(s.whatsappDesc)}"></div>
        </div>
      </div>
    </div>

    <!-- Доставка -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🛵</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Кнопка «Доставка»</div>
          <div class="promo-card-sub">Тумблер — показать/скрыть. Режим — вид кнопки.</div>
        </div>
        <label class="promo-toggle" title="Показать / скрыть кнопку доставки">
          <input type="checkbox" id="is-deliveryEnabled" ${s.deliveryEnabled!==false?'checked':''}
            onchange="document.getElementById('is-deliveryBody').style.display=this.checked?'':'none'">
          <span class="promo-toggle-slider"></span>
        </label>
      </div>
      <div id="is-deliveryBody" style="display:${s.deliveryEnabled!==false?'':'none'}">
        <div class="promo-fields" style="margin-bottom:10px">
          <label>Режим кнопки</label>
          <input type="hidden" id="is-deliveryMode" value="${s.deliveryMode||'soon'}">
          <div style="display:flex;gap:8px;margin-top:6px">
            <button id="is-mode-soon" onclick="setDeliveryMode('soon')"
              style="flex:1;padding:9px;border-radius:8px;border:1.5px solid ${(s.deliveryMode||'soon')==='soon'?'#e24b4a':'rgba(0,0,0,.12)'};background:${(s.deliveryMode||'soon')==='soon'?'#fcebeb':'#fff'};color:${(s.deliveryMode||'soon')==='soon'?'#e24b4a':'#888'};font-weight:700;cursor:pointer;font-family:inherit;font-size:13px">
              🔴 СКОРО
            </button>
            <button id="is-mode-active" onclick="setDeliveryMode('active')"
              style="flex:1;padding:9px;border-radius:8px;border:1.5px solid ${(s.deliveryMode||'soon')==='active'?'#3b6d11':'rgba(0,0,0,.12)'};background:${(s.deliveryMode||'soon')==='active'?'#eaf3de':'#fff'};color:${(s.deliveryMode||'soon')==='active'?'#3b6d11':'#888'};font-weight:700;cursor:pointer;font-family:inherit;font-size:13px">
              🟢 Активна
            </button>
          </div>
        </div>
        <div class="promo-fields" id="is-deliveryFields" style="display:${(s.deliveryMode||'soon')==='active'?'':'none'}">
          <div><label>Ссылка</label><input id="is-deliveryUrl" value="${escH(s.deliveryUrl)}" placeholder="delivery.html"></div>
          <div class="fr">
            <div><label>Заголовок</label><input id="is-deliveryTitle" value="${escH(s.deliveryTitle)}"></div>
            <div><label>Описание</label><input id="is-deliveryDesc" value="${escH(s.deliveryDesc)}"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Фото в меню -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🖼️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Фото в меню</div>
          <div class="promo-card-sub">Выключите — меню станет чисто текстовым (без фото блюд)</div>
        </div>
        <label class="promo-toggle" title="Показывать / скрывать фото в меню">
          <input type="checkbox" id="is-menuPhotos" ${s.menuPhotos!==false?'checked':''}>
          <span class="promo-toggle-slider"></span>
        </label>
      </div>
    </div>

    <!-- Меню -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🍽️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Кнопка «Меню»</div>
          <div class="promo-card-sub">Жёлтая кнопка меню</div>
        </div>
      </div>
      <div class="promo-fields">
        <div><label>Ссылка</label><input id="is-menuUrl" value="${escH(s.menuUrl)}" placeholder="menu.html"></div>
        <div class="fr">
          <div><label>Заголовок</label><input id="is-menuTitle" value="${escH(s.menuTitle)}"></div>
          <div><label>Описание</label><input id="is-menuDesc" value="${escH(s.menuDesc)}"></div>
        </div>
      </div>
    </div>

    <!-- Именинник -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🎁</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Кнопка «Именинник»</div>
          <div class="promo-card-sub">Кнопка квиза именинника</div>
        </div>
        <label class="promo-toggle" title="Показывать кнопку">
          <input type="checkbox" id="is-quizEnabled" ${s.quizEnabled!==false?'checked':''} onchange="document.getElementById('is-quizUrl').closest('.promo-fields').style.display=this.checked?'':'none'">
          <span class="promo-toggle-slider"></span>
        </label>
      </div>
      <div class="promo-fields" style="display:${s.quizEnabled!==false?'':'none'}">
        <div><label>Ссылка</label><input id="is-quizUrl" value="${escH(s.quizUrl)}" placeholder="quiz.html"></div>
        <div class="fr">
          <div><label>Минимальный возраст</label><input id="is-quizMinAge" type="number" min="1" max="99" value="${+s.quizMinAge||18}"></div>
          <div><label>Максимальный возраст</label><input id="is-quizMaxAge" type="number" min="1" max="150" value="${+s.quizMaxAge||99}"></div>
        </div>
      </div>
    </div>

    <!-- Лояльность и 2GIS -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📍</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Лояльность и 2GIS</div>
          <div class="promo-card-sub">Ссылки на приложение и карту</div>
        </div>
      </div>
      <div class="promo-fields">
        <div><label>Приложение лояльности (URL)</label><input id="is-loyaltyUrl" value="${escH(s.loyaltyUrl)}"></div>
        <div><label>2GIS (URL)</label><input id="is-gisUrl" value="${escH(s.gisUrl)}"></div>
      </div>
    </div>

    <!-- Соцсети -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📱</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Социальные сети</div>
          <div class="promo-card-sub">Ссылки на иконки соцсетей</div>
        </div>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div><label>Instagram</label><input id="is-instagram" value="${escH(s.instagram)}"></div>
          <div><label>TikTok</label><input id="is-tiktok" value="${escH(s.tiktok)}"></div>
        </div>
        <div class="fr">
          <div><label>YouTube</label><input id="is-youtube" value="${escH(s.youtube)}"></div>
          <div><label>Threads</label><input id="is-threads" value="${escH(s.threads)}"></div>
        </div>
      </div>
    </div>

    <!-- Баннеры главной -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🖼️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Баннеры слайдера</div>
          <div class="promo-card-sub">Изображения в шапке главной страницы · <b style="color:#b8960a">390 × 171 px</b></div>
        </div>
      </div>
      <div id="is-banners-list" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
        ${(s.indexBanners||[{url:'1.png'},{url:'2.png'},{url:'3.png'}]).map((b,i,arr)=>`
        <div class="daily-promo-item" id="is-banner-row-${i}" style="gap:10px">
          <img src="${escH(b.url)}" style="width:60px;height:36px;object-fit:cover;border-radius:6px;border:.5px solid rgba(0,0,0,.1);flex-shrink:0" onerror="this.style.background='#f5f4ef'">
          <div style="flex:1;min-width:0">
            <input value="${escH(b.url)}" style="width:100%;padding:6px 10px;border:.5px solid rgba(0,0,0,.12);border-radius:6px;font-size:12px;font-family:inherit"
              id="is-banner-url-${i}" placeholder="URL или путь к файлу" oninput="updateBannerPreview(${i})">
          </div>
          <button class="ib" onclick="moveIndexBannerRow(${i},-1)" title="Выше" ${i===0?'disabled style="opacity:.3"':''}>⬆️</button>
          <button class="ib" onclick="moveIndexBannerRow(${i},1)" title="Ниже" ${i===arr.length-1?'disabled style="opacity:.3"':''}>⬇️</button>
          <label class="ib" title="Загрузить фото" style="cursor:pointer">📤<input type="file" accept="image/*" style="display:none" onchange="uploadIndexBannerImg(this,${i})"></label>
          <button class="ib" onclick="pickBannerImg(${i})" title="Выбрать из Cloudinary">☁️</button>
          <button class="ib danger" onclick="removeBannerRow(${i})" title="Удалить">🗑</button>
        </div>`).join('')}
      </div>
      <button class="add-promo-btn" onclick="addBannerRow()">+ Добавить баннер</button>
    </div>

    <button class="promo-save-btn" onclick="saveIndexPage()">💾 Сохранить настройки главной</button>
  </div>`;
}

function setDeliveryMode(mode){
  document.getElementById('is-deliveryMode').value = mode;
  document.getElementById('is-mode-soon').style.cssText = 'flex:1;padding:9px;border-radius:8px;font-weight:700;cursor:pointer;font-family:inherit;font-size:13px;border:1.5px solid '+(mode==='soon'?'#e24b4a':'rgba(0,0,0,.12)')+';background:'+(mode==='soon'?'#fcebeb':'#fff')+';color:'+(mode==='soon'?'#e24b4a':'#888');
  document.getElementById('is-mode-active').style.cssText = 'flex:1;padding:9px;border-radius:8px;font-weight:700;cursor:pointer;font-family:inherit;font-size:13px;border:1.5px solid '+(mode==='active'?'#3b6d11':'rgba(0,0,0,.12)')+';background:'+(mode==='active'?'#eaf3de':'#fff')+';color:'+(mode==='active'?'#3b6d11':'#888');
  document.getElementById('is-deliveryFields').style.display = mode==='active' ? '' : 'none';
  document.getElementById('is-mode-soon').dataset.mode = mode;
}

function addBannerRow() {
  const list = document.getElementById('is-banners-list');
  const i = list.children.length;
  const row = document.createElement('div');
  row.className = 'daily-promo-item';
  row.id = 'is-banner-row-' + i;
  row.style.cssText = 'gap:10px';
  row.innerHTML = `
    <img src="" style="width:60px;height:36px;object-fit:cover;border-radius:6px;border:.5px solid rgba(0,0,0,.1);flex-shrink:0;background:#f5f4ef">
    <div style="flex:1;min-width:0">
      <input value="" style="width:100%;padding:6px 10px;border:.5px solid rgba(0,0,0,.12);border-radius:6px;font-size:12px;font-family:inherit"
        id="is-banner-url-${i}" placeholder="URL или путь к файлу" oninput="updateBannerPreview(${i})">
    </div>
    <button class="ib" onclick="moveIndexBannerRow(${i},-1)" title="Выше">⬆️</button>
    <button class="ib" onclick="moveIndexBannerRow(${i},1)" title="Ниже">⬇️</button>
    <label class="ib" title="Загрузить фото" style="cursor:pointer">📤<input type="file" accept="image/*" style="display:none" onchange="uploadIndexBannerImg(this,${i})"></label>
    <button class="ib" onclick="pickBannerImg(${i})" title="Выбрать из Cloudinary">☁️</button>
    <button class="ib danger" onclick="removeBannerRow(${i})" title="Удалить">🗑</button>`;
  list.appendChild(row);
}

function removeBannerRow(i) {
  const row = document.getElementById('is-banner-row-' + i);
  if (row) row.remove();
  notify('Баннер удалён — нажмите 💾 Сохранить');
}

function moveIndexBannerRow(i, dir) {
  const j = i + dir;
  const inp1 = document.getElementById('is-banner-url-' + i);
  const inp2 = document.getElementById('is-banner-url-' + j);
  if (!inp1 || !inp2) return;
  const row1 = document.getElementById('is-banner-row-' + i);
  const row2 = document.getElementById('is-banner-row-' + j);
  [inp1.value, inp2.value] = [inp2.value, inp1.value];
  const img1 = row1 ? row1.querySelector('img') : null;
  const img2 = row2 ? row2.querySelector('img') : null;
  if (img1 && img2) [img1.src, img2.src] = [img2.src, img1.src];
  notify('Порядок изменён — нажмите 💾 Сохранить');
}

function updateBannerPreview(i) {
  const input = document.getElementById('is-banner-url-' + i);
  const row   = document.getElementById('is-banner-row-' + i);
  if (row && input) {
    const img = row.querySelector('img');
    if (img) img.src = input.value;
  }
}

function pickBannerImg(i) {
  openCloudinaryPicker(function(url) {
    const input = document.getElementById('is-banner-url-' + i);
    if (input) { input.value = url; updateBannerPreview(i); }
  });
}

async function uploadIndexBannerImg(input, i) {
  const file = input.files[0]; if (!file) return; input.value = '';
  const cfg = getCloudinaryCfg();
  if (!cfg || !cfg.cloudName || !cfg.preset) {
    alert('Сначала настройте Cloudinary (кнопка «☁️ Cloudinary» вверху).');
    openCloudinarySettings(); return;
  }
  const row = document.getElementById('is-banner-row-' + i);
  const img = row ? row.querySelector('img') : null;
  if (img) img.style.opacity = '0.4';
  try {
    const blob = await compressImage(file, 780, 150);
    const url  = await uploadBlobToCloudinary(blob);
    const inp  = document.getElementById('is-banner-url-' + i);
    if (inp) inp.value = url;
    if (img) { img.src = url; img.style.opacity = '1'; }
    notify('☁️ Баннер загружен');
  } catch(e) {
    if (img) img.style.opacity = '1';
    alert('Не удалось загрузить: ' + e.message);
  }
}

function getBanners() {
  const list = document.getElementById('is-banners-list');
  if (!list) return indexSettings.indexBanners || [];
  return Array.from(list.querySelectorAll('[id^="is-banner-url-"]'))
    .map(inp => inp.value.trim()).filter(Boolean).map(url => ({url}));
}

function saveIndexPage() {
  const g = id => document.getElementById(id);
  indexSettings = {
    ...indexSettings, // сохраняем поля, которых нет в форме
    tagline:   g('is-tagline')?.value.trim() ?? indexSettings.tagline,
    phone:     g('is-phone')?.value.trim() ?? indexSettings.phone,
    address:   g('is-address')?.value.trim() ?? indexSettings.address,
    hoursOpen: g('is-hoursOpen')?.value || indexSettings.hoursOpen,
    hoursClose:g('is-hoursClose')?.value || indexSettings.hoursClose,
    hoursText: g('is-hoursText')?.value.trim() ?? indexSettings.hoursText,
    whatsapp:       g('is-whatsapp').value.trim(),
    whatsappTitle:  g('is-waTitle').value.trim(),
    whatsappDesc:   g('is-waDesc').value.trim(),
    deliveryEnabled: g('is-deliveryEnabled').checked,
    deliveryMode:    g('is-deliveryMode')?.value || 'soon',
    deliveryUrl:    g('is-deliveryUrl')?.value.trim() || 'delivery.html',
    deliveryTitle:  g('is-deliveryTitle')?.value.trim() || 'Доставка',
    deliveryDesc:   g('is-deliveryDesc')?.value.trim() || 'Заказ на дом',
    menuUrl:        g('is-menuUrl').value.trim(),
    menuTitle:      g('is-menuTitle').value.trim(),
    menuDesc:       g('is-menuDesc').value.trim(),
    menuPhotos:     g('is-menuPhotos').checked,
    quizEnabled:    g('is-quizEnabled').checked,
    quizUrl:        g('is-quizUrl')?.value.trim() || 'quiz.html',
    quizMinAge:     parseInt(g('is-quizMinAge')?.value) || 18,
    quizMaxAge:     parseInt(g('is-quizMaxAge')?.value) || 99,
    loyaltyUrl:     g('is-loyaltyUrl').value.trim(),
    gisUrl:         g('is-gisUrl').value.trim(),
    instagram:      g('is-instagram').value.trim(),
    tiktok:         g('is-tiktok').value.trim(),
    youtube:        g('is-youtube').value.trim(),
    threads:        g('is-threads').value.trim(),
    indexBanners:   getBanners(),
  };
  saveIndexSettings();
  notify('✅ Настройки главной сохранены');
}

// ─── Вкладка «Дизайн» ───────────────────────────────────────────────────────
function renderDesignPage() {
  const t = themeSettings;
  const content = document.getElementById('content');

  const colorRow = (id, label, val) =>
    `<div style="display:flex;align-items:center;gap:10px;margin-bottom:11px">
      <input type="color" id="ds-${id}" value="${escH(val)}"
        style="width:42px;height:36px;padding:2px;border:1px solid #ddd;border-radius:8px;cursor:pointer;background:#fff;flex-shrink:0"
        oninput="document.getElementById('ds-${id}-txt').value=this.value;dsUpdatePreview()">
      <input type="text" id="ds-${id}-txt" value="${escH(val)}" maxlength="9"
        style="width:88px;padding:7px 9px;border:1px solid #e0e0e0;border-radius:8px;font-size:13px;font-family:monospace;flex-shrink:0"
        oninput="if(/^#[0-9a-fA-F]{3,8}$/.test(this.value)){document.getElementById('ds-${id}').value=this.value;dsUpdatePreview()}">
      <span style="font-size:13px;font-weight:500">${label}</span>
    </div>`;

  const builtinFonts = ['Mabry Pro','Gilroy','Montserrat','Inter','system-ui'];
  const allFonts = [...builtinFonts, ...(t.customFonts||[]).map(f=>f.name)];
  const fontOpts = (cur) => allFonts.map(f =>
    `<option value="${escH(f)}" ${cur===f?'selected':''}>${escH(f)}${(t.customFonts||[]).find(c=>c.name===f)?' ✦':''}</option>`
  ).join('');

  const customFontsList = (t.customFonts||[]).length
    ? (t.customFonts||[]).map((f,i) => `
      <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#f5f4ef;border-radius:8px;margin-bottom:6px">
        <span style="flex:1;font-size:13px">📄 <b>${escH(f.name)}</b> · вес ${f.weight||400}</span>
        <a href="${escH(f.url)}" target="_blank" style="font-size:11px;color:#888;text-decoration:none" title="Открыть">↗</a>
        <button onclick="removeCustomFont(${i})" style="background:none;border:none;cursor:pointer;color:#e24b4a;font-size:15px;line-height:1;padding:2px 4px" title="Удалить">✕</button>
      </div>`).join('')
    : '<div style="font-size:12px;color:#aaa;padding:4px 0">Нет загруженных шрифтов</div>';

  content.innerHTML = `
  <div class="promo-section">
    <div class="promo-page-title">🎨 Дизайн & оформление</div>
    <div class="promo-page-sub">Настройка цветов, шрифтов и логотипа. После сохранения нажмите «Экспорт JSON → 🚀 Экспорт в GitHub»</div>

    <!-- Цвета: страница Меню -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🍽️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Цвета — страница «Меню»</div>
          <div class="promo-card-sub">Меню зала (menu.html) — одна тёмная палитра</div>
        </div>
      </div>
      <div class="promo-fields" style="gap:0;padding-top:4px">
        ${colorRow('accent', 'Акцентный цвет (жёлтый/золото)', t.accentColor||'#fecc00')}
        ${colorRow('bg', 'Фон страницы', t.bgColor||'#111111')}
        ${colorRow('text', 'Основной текст', t.textColor||'#ffffff')}
        ${colorRow('surface', 'Карточки / поверхности', t.surfaceColor||'#1a1a1a')}
        ${colorRow('muted', 'Приглушённый текст', t.mutedColor||'#888888')}
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:2px;margin-bottom:14px">
        <span style="font-size:13px;font-weight:500">Скругление углов</span>
        <input type="number" id="ds-radius" value="${t.borderRadius!=null?t.borderRadius:16}" min="0" max="40"
          style="width:64px;padding:7px 9px;border:1px solid #e0e0e0;border-radius:8px;font-size:13px;text-align:center">
        <span style="font-size:12px;color:#888">px</span>
      </div>
      <!-- Превью -->
      <div id="ds-color-preview" style="border-radius:12px;overflow:hidden;display:flex;height:72px;gap:0">
        <div id="dsp-bg" style="flex:2;background:${t.bgColor||'#111'};display:flex;align-items:center;justify-content:center;font-size:12px;color:${t.textColor||'#fff'}">Фон</div>
        <div id="dsp-surface" style="flex:2;background:${t.surfaceColor||'#1a1a1a'};display:flex;align-items:center;justify-content:center;font-size:12px;color:${t.textColor||'#fff'}">Карточка</div>
        <div id="dsp-accent" style="flex:1;background:${t.accentColor||'#fecc00'};display:flex;align-items:center;justify-content:center;font-size:12px;color:#111;font-weight:700">Акцент</div>
      </div>
    </div>

    <!-- Цвета: Доставка (день / ночь) -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🛵</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Цвета — Доставка</div>
          <div class="promo-card-sub">У доставки два режима: дневной (по умолчанию) и ночной 🌙 — настраиваются отдельно</div>
        </div>
      </div>
      ${[
        { key:'day',   icon:'☀️', name:'Дневной режим', m: (t.modes||{}).day   || {}, d: DEFAULT_THEME_SETTINGS.modes.day },
        { key:'night', icon:'🌙', name:'Ночной режим',  m: (t.modes||{}).night || {}, d: DEFAULT_THEME_SETTINGS.modes.night },
      ].map(({key,icon,name,m,d}) => `
        <div style="margin-bottom:14px">
          <div style="font-size:13px;font-weight:700;margin-bottom:8px;color:#555">${icon} ${name}</div>
          <div class="promo-fields" style="gap:0;padding-top:0">
            ${colorRow(key+'-accent',  'Акцентный цвет', m.accentColor||d.accentColor)}
            ${colorRow(key+'-bg',      'Фон страницы', m.bgColor||d.bgColor)}
            ${colorRow(key+'-card',    'Карточки блюд', m.cardColor||d.cardColor)}
            ${colorRow(key+'-surface', 'Поверхности (кнопки, плашки)', m.surfaceColor||d.surfaceColor)}
            ${colorRow(key+'-text',    'Основной текст', m.textColor||d.textColor)}
            ${colorRow(key+'-muted',   'Приглушённый текст', m.mutedColor||d.mutedColor)}
          </div>
          <div style="border-radius:12px;overflow:hidden;display:flex;height:56px;gap:0;margin-top:6px">
            <div id="dsp-${key}-bg" style="flex:2;background:${m.bgColor||d.bgColor};display:flex;align-items:center;justify-content:center;font-size:12px;color:${m.textColor||d.textColor}">Фон</div>
            <div id="dsp-${key}-card" style="flex:2;background:${m.cardColor||d.cardColor};display:flex;align-items:center;justify-content:center;font-size:12px;color:${m.textColor||d.textColor}">Карточка</div>
            <div id="dsp-${key}-accent" style="flex:1;background:${m.accentColor||d.accentColor};display:flex;align-items:center;justify-content:center;font-size:12px;color:#111;font-weight:700">Акцент</div>
          </div>
        </div>`).join('<div style="border-top:1px solid #f0f0f0;margin-bottom:14px"></div>')}
    </div>

    <!-- Шрифты -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🔤</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Шрифты</div>
          <div class="promo-card-sub">Встроенные или свои — загрузи woff2 / woff / ttf / otf</div>
        </div>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div>
            <label>Основной текст</label>
            <select id="ds-bodyFont" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px">
              ${fontOpts(t.bodyFont||'Mabry Pro')}
            </select>
          </div>
          <div>
            <label>Заголовки</label>
            <select id="ds-headingFont" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px">
              ${fontOpts(t.headingFont||'Gilroy')}
            </select>
          </div>
        </div>
      </div>
      <div style="margin-top:10px">
        <div style="font-size:13px;font-weight:600;margin-bottom:8px">Загруженные шрифты <span style="font-weight:400;color:#aaa;font-size:11px">(✦ — доступны в списке выше)</span></div>
        <div id="ds-custom-fonts">${customFontsList}</div>
        <label style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:8px 14px;background:#f5f4ef;border:1px dashed #bbb;border-radius:8px;cursor:pointer;font-size:12.5px;font-weight:500">
          📤 Загрузить шрифт
          <input type="file" accept=".woff2,.woff,.ttf,.otf" style="display:none" onchange="uploadCustomFont(this)">
        </label>
        <div style="font-size:11px;color:#aaa;margin-top:5px">Требуется настроенный Cloudinary · Поддерживаются woff2/woff/ttf/otf</div>
      </div>
    </div>

    <!-- Логотип -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🖼️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Логотип</div>
          <div class="promo-card-sub">Заменяет логотип на страницах меню и доставки</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <div id="ds-logo-prv" style="width:100px;height:64px;background:#f5f4ef;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;border:1px solid #e0e0e0">
          ${t.logoUrl?`<img src="${escH(t.logoUrl)}" style="max-width:100%;max-height:100%;object-fit:contain">`:'<span style="font-size:28px">🏷️</span>'}
        </div>
        <div style="flex:1;min-width:200px">
          <label style="display:inline-flex;align-items:center;gap:6px;margin-bottom:8px;padding:7px 12px;background:#f5f4ef;border:1px solid #ddd;border-radius:8px;cursor:pointer;font-size:12.5px;font-weight:500">
            📤 Загрузить логотип
            <input type="file" accept="image/*" style="display:none" onchange="uploadDesignLogo(this)">
          </label>
          <div style="font-size:11.5px;color:#888;margin-bottom:6px">или вставьте URL:</div>
          <input id="ds-logoUrl" value="${escH(t.logoUrl||'')}" placeholder="https://..." style="width:100%;padding:7px 9px;border:1px solid #e0e0e0;border-radius:8px;font-size:13px" oninput="dsPreviewLogo(this.value)">
        </div>
      </div>
    </div>

    <!-- Брендинг -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🏷️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Брендинг</div>
          <div class="promo-card-sub">Название, слоган, сайт и иконки — меняются по всему сайту</div>
        </div>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div>
            <label>Название заведения</label>
            <input id="ds-siteName" value="${escH(t.siteName||'CHECHIL')}" placeholder="CHECHIL" style="font-weight:700">
          </div>
          <div>
            <label>Слоган / подзаголовок</label>
            <input id="ds-siteTagline" value="${escH(t.siteTagline||'')}" placeholder="Ресторан и бар">
          </div>
        </div>
        <div>
          <label>URL сайта (для Schema.org и OG)</label>
          <input id="ds-siteUrl" value="${escH(t.siteUrl||'')}" placeholder="https://example.com">
        </div>
        <div>
          <label>OG-изображение (1200×630 px — для превью в соцсетях и мессенджерах)</label>
          <div style="display:flex;gap:8px;align-items:center">
            <input id="ds-ogImageUrl" value="${escH(t.ogImageUrl||'')}" placeholder="https://..." style="flex:1" oninput="dsPreviewOg(this.value)">
            <label style="flex-shrink:0;padding:7px 10px;background:#f5f4ef;border:1px solid #ddd;border-radius:8px;cursor:pointer;font-size:12px;white-space:nowrap">
              📤 Загрузить<input type="file" accept="image/*" style="display:none" onchange="uploadDesignOgImage(this)">
            </label>
          </div>
          <div id="ds-og-prv" style="margin-top:8px;${t.ogImageUrl?'':'display:none'}">
            ${t.ogImageUrl?`<img src="${escH(t.ogImageUrl)}" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px">`:''}
          </div>
        </div>
      </div>
    </div>

    <!-- Фавикон -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">⭐</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Фавикон и иконка приложения</div>
          <div class="promo-card-sub">Иконка во вкладке браузера и при добавлении на экран телефона</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <div id="ds-fav-prv" style="width:64px;height:64px;background:#f5f4ef;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid #e0e0e0;flex-shrink:0">
          ${t.faviconUrl?`<img src="${escH(t.faviconUrl)}" style="width:32px;height:32px;object-fit:contain">`:'<span style="font-size:24px">⭐</span>'}
        </div>
        <div style="flex:1;min-width:200px">
          <label style="display:inline-flex;align-items:center;gap:6px;margin-bottom:8px;padding:7px 12px;background:#f5f4ef;border:1px solid #ddd;border-radius:8px;cursor:pointer;font-size:12.5px;font-weight:500">
            📤 Загрузить иконку (PNG/SVG, 512×512 px)
            <input type="file" accept="image/*" style="display:none" onchange="uploadDesignFavicon(this)">
          </label>
          <div style="font-size:11.5px;color:#888;margin-bottom:6px">или вставьте URL:</div>
          <input id="ds-faviconUrl" value="${escH(t.faviconUrl||'')}" placeholder="https://..." style="width:100%" oninput="dsPreviewFavicon(this.value)">
          <div style="font-size:11px;color:#aaa;margin-top:4px">Лучший размер — 512×512 px PNG. Применяется динамически при загрузке страницы</div>
        </div>
      </div>
    </div>

    <!-- Контакты / Schema.org -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📍</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Контакты и Schema.org</div>
          <div class="promo-card-sub">Данные для разметки Google: адрес, телефон, часы работы</div>
        </div>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div>
            <label>Телефон</label>
            <input id="ds-phone" value="${escH(t.phone||'')}" placeholder="+7...">
          </div>
          <div>
            <label>Часы работы</label>
            <input id="ds-openingHours" value="${escH(t.openingHours||'')}" placeholder="12:00–02:00">
          </div>
        </div>
        <div>
          <label>Адрес (улица и номер)</label>
          <input id="ds-address" value="${escH(t.address||'')}" placeholder="Абулхаир хана 91/4">
        </div>
        <div class="fr">
          <div>
            <label>Город</label>
            <input id="ds-city" value="${escH(t.city||'')}" placeholder="Уральск">
          </div>
          <div>
            <label>Регион</label>
            <input id="ds-region" value="${escH(t.region||'')}" placeholder="Западно-Казахстанская область">
          </div>
          <div>
            <label>Страна (ISO)</label>
            <input id="ds-country" value="${escH(t.country||'KZ')}" placeholder="KZ" style="max-width:80px">
          </div>
        </div>
        <div>
          <label>Кухня (через запятую)</label>
          <input id="ds-cuisine" value="${escH(t.cuisine||'')}" placeholder="Европейская кухня, Гриль">
        </div>
      </div>
    </div>

    <!-- SEO по страницам -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🔍</div>
        <div class="promo-card-info">
          <div class="promo-card-title">SEO — заголовки и описания</div>
          <div class="promo-card-sub">title, description, keywords и OG для каждой страницы</div>
        </div>
      </div>
      ${['index','menu','delivery'].map(pg => {
        const ps = (t.pages||{})[pg] || {};
        const icons = {index:'🏠',menu:'🍽️',delivery:'🛵'};
        const names = {index:'Главная',menu:'Меню',delivery:'Доставка'};
        return `<div style="margin-bottom:18px">
          <div style="font-size:13px;font-weight:700;margin-bottom:8px;color:#555">${icons[pg]} ${names[pg]}</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <div><label>&lt;title&gt;</label><input id="ds-pg-${pg}-title" value="${escH(ps.title||'')}" placeholder="Название страницы — Сайт"></div>
            <div><label>meta description</label><textarea id="ds-pg-${pg}-desc" rows="2" style="width:100%;padding:7px 9px;border:1px solid #ddd;border-radius:8px;font-size:13px;resize:vertical">${escH(ps.description||'')}</textarea></div>
            <div><label>meta keywords</label><input id="ds-pg-${pg}-kw" value="${escH(ps.keywords||'')}" placeholder="слово1, слово2, слово3"></div>
            <div class="fr">
              <div><label>og:title</label><input id="ds-pg-${pg}-ogtitle" value="${escH(ps.ogTitle||'')}" placeholder="OG заголовок"></div>
              <div><label>og:description</label><input id="ds-pg-${pg}-ogdesc" value="${escH(ps.ogDescription||'')}" placeholder="OG описание"></div>
            </div>
          </div>
        </div>`;
      }).join('<div style="border-top:1px solid #f0f0f0;margin-bottom:18px"></div>')}
    </div>

    <!-- Анимации -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">✨</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Анимации сайта</div>
          <div class="promo-card-sub">Плавное появление элементов на главной, в меню и квизе</div>
        </div>
      </div>
      <div class="promo-fields">
        <div>
          <label>Режим анимаций</label>
          <select id="ds-animations-mode" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px">
            <option value="auto" ${(t.animationsMode||'auto')==='auto'?'selected':''}>🤖 Авто — определять по устройству (рекомендуется)</option>
            <option value="on"   ${t.animationsMode==='on' ?'selected':''}>✅ Всегда включены</option>
            <option value="off"  ${t.animationsMode==='off'?'selected':''}>🚫 Всегда выключены (прежний вид)</option>
          </select>
        </div>
        <div style="font-size:12px;color:#666;line-height:1.6;margin-top:4px">
          <b>🤖 Авто</b> — сильный телефон получает анимации, слабый (мало ОЗУ, 2 ядра, режим экономии трафика или 2G) — нет. GSAP в этом случае даже не качается.<br>
          <b>✅ Всегда включены</b> — анимации на всех устройствах.<br>
          <b>🚫 Всегда выключены</b> — мгновенно возвращает текущий вид сайта.
        </div>
        <div style="font-size:11px;color:#aaa;margin-top:8px;background:#f9f9f7;border-radius:8px;padding:8px 10px;line-height:1.6">
          🔒 <b>Если CDN недоступен</b> — сайт работает без анимаций, ошибок нет.<br>
          🔄 Любое изменение применяется после <b>Сохранить</b> → <b>Экспорт дизайна в GitHub</b>.<br>
          ♿ Системная настройка телефона «уменьшить движение» отключает анимации автоматически в любом режиме.
        </div>
      </div>
    </div>

    <!-- Применить на страницах -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📱</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Применить на страницах</div>
          <div class="promo-card-sub">Тема применяется только на отмеченных страницах</div>
        </div>
      </div>
      <div style="display:flex;gap:20px;flex-wrap:wrap;margin-top:6px">
        <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:13px;font-weight:500">
          <input type="checkbox" id="ds-pg-menu" ${(t.applyTo||[]).includes('menu')?'checked':''}> 🍽️ Меню
        </label>
        <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:13px;font-weight:500">
          <input type="checkbox" id="ds-pg-delivery" ${(t.applyTo||[]).includes('delivery')?'checked':''}> 🛵 Доставка
        </label>
        <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:13px;font-weight:500">
          <input type="checkbox" id="ds-pg-index" ${(t.applyTo||[]).includes('index')?'checked':''}> 🏠 Главная
        </label>
      </div>
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
      <button class="btn btn-y" onclick="saveDesignPage()">💾 Сохранить настройки дизайна</button>
      <button class="btn btn-y" onclick="openDesignExport()" style="background:#2a7ae2;border-color:#2a7ae2">🚀 Экспорт дизайна в GitHub</button>
      <button class="btn" onclick="dsResetColors()" title="Сбросить цвета к стандартным">↺ Сбросить цвета</button>
    </div>
  </div>`;
}

function dsUpdatePreview() {
  const g = id => document.getElementById(id);
  const bg = g('ds-bg')?.value || '#111';
  const surface = g('ds-surface')?.value || '#1a1a1a';
  const accent = g('ds-accent')?.value || '#fecc00';
  const text = g('ds-text')?.value || '#fff';
  if (g('dsp-bg')) { g('dsp-bg').style.background = bg; g('dsp-bg').style.color = text; }
  if (g('dsp-surface')) { g('dsp-surface').style.background = surface; g('dsp-surface').style.color = text; }
  if (g('dsp-accent')) g('dsp-accent').style.background = accent;
  ['day','night'].forEach(key => {
    const mBg = g(`ds-${key}-bg`)?.value, mCard = g(`ds-${key}-card`)?.value,
          mAccent = g(`ds-${key}-accent`)?.value, mText = g(`ds-${key}-text`)?.value;
    if (g(`dsp-${key}-bg`) && mBg) { g(`dsp-${key}-bg`).style.background = mBg; g(`dsp-${key}-bg`).style.color = mText; }
    if (g(`dsp-${key}-card`) && mCard) { g(`dsp-${key}-card`).style.background = mCard; g(`dsp-${key}-card`).style.color = mText; }
    if (g(`dsp-${key}-accent`) && mAccent) g(`dsp-${key}-accent`).style.background = mAccent;
  });
}

function dsPreviewLogo(url) {
  const prv = document.getElementById('ds-logo-prv');
  if (!prv) return;
  prv.innerHTML = url
    ? `<img src="${escH(url)}" style="max-width:100%;max-height:100%;object-fit:contain" onerror="this.parentElement.innerHTML='<span style=\\'font-size:28px\\'>🏷️</span>'">`
    : '<span style="font-size:28px">🏷️</span>';
}

function dsResetColors() {
  if (!confirm('Сбросить цвета к стандартным?')) return;
  const d = DEFAULT_THEME_SETTINGS;
  const set = (id, val) => {
    const el = document.getElementById('ds-' + id);
    const txt = document.getElementById('ds-' + id + '-txt');
    if (el) el.value = val;
    if (txt) txt.value = val;
  };
  set('accent', d.accentColor); set('bg', d.bgColor); set('text', d.textColor);
  set('surface', d.surfaceColor); set('muted', d.mutedColor);
  ['day','night'].forEach(key => {
    const md = d.modes[key];
    set(key+'-accent', md.accentColor); set(key+'-bg', md.bgColor); set(key+'-card', md.cardColor);
    set(key+'-surface', md.surfaceColor); set(key+'-text', md.textColor); set(key+'-muted', md.mutedColor);
  });
  const r = document.getElementById('ds-radius');
  if (r) r.value = d.borderRadius;
  dsUpdatePreview();
}

function saveDesignPage() {
  const g = id => document.getElementById(id);
  const v = id => g(id)?.value?.trim() || '';
  const applyTo = [];
  if (g('ds-pg-menu')?.checked)     applyTo.push('menu');
  if (g('ds-pg-delivery')?.checked) applyTo.push('delivery');
  if (g('ds-pg-index')?.checked)    applyTo.push('index');
  const pageSeo = {};
  ['index','menu','delivery'].forEach(pg => {
    pageSeo[pg] = {
      title:         v(`ds-pg-${pg}-title`),
      description:   v(`ds-pg-${pg}-desc`),
      keywords:      v(`ds-pg-${pg}-kw`),
      ogTitle:       v(`ds-pg-${pg}-ogtitle`),
      ogDescription: v(`ds-pg-${pg}-ogdesc`),
    };
  });
  const modeColors = key => {
    const md = DEFAULT_THEME_SETTINGS.modes[key];
    return {
      accentColor:  g(`ds-${key}-accent`)?.value  || md.accentColor,
      bgColor:      g(`ds-${key}-bg`)?.value      || md.bgColor,
      cardColor:    g(`ds-${key}-card`)?.value    || md.cardColor,
      surfaceColor: g(`ds-${key}-surface`)?.value || md.surfaceColor,
      textColor:    g(`ds-${key}-text`)?.value    || md.textColor,
      mutedColor:   g(`ds-${key}-muted`)?.value   || md.mutedColor,
    };
  };
  themeSettings = {
    accentColor:  g('ds-accent')?.value  || DEFAULT_THEME_SETTINGS.accentColor,
    bgColor:      g('ds-bg')?.value      || DEFAULT_THEME_SETTINGS.bgColor,
    textColor:    g('ds-text')?.value    || DEFAULT_THEME_SETTINGS.textColor,
    surfaceColor: g('ds-surface')?.value || DEFAULT_THEME_SETTINGS.surfaceColor,
    mutedColor:   g('ds-muted')?.value   || DEFAULT_THEME_SETTINGS.mutedColor,
    modes: { day: modeColors('day'), night: modeColors('night') },
    borderRadius: parseInt(g('ds-radius')?.value) || 16,
    bodyFont:     g('ds-bodyFont')?.value  || 'Mabry Pro',
    headingFont:  g('ds-headingFont')?.value || 'Gilroy',
    customFonts:  themeSettings.customFonts || [],
    logoUrl:      v('ds-logoUrl'),
    applyTo,
    siteName:     v('ds-siteName')  || 'CHECHIL',
    siteTagline:  v('ds-siteTagline'),
    siteUrl:      v('ds-siteUrl'),
    faviconUrl:   v('ds-faviconUrl'),
    ogImageUrl:   v('ds-ogImageUrl'),
    phone:        v('ds-phone'),
    address:      v('ds-address'),
    city:         v('ds-city'),
    region:       v('ds-region'),
    country:      v('ds-country') || 'KZ',
    openingHours: v('ds-openingHours'),
    cuisine:        v('ds-cuisine'),
    animationsMode: g('ds-animations-mode')?.value || 'auto',
    pages:          pageSeo,
  };
  saveThemeSettings();
  notify('✅ Настройки дизайна сохранены — экспортируйте в GitHub чтобы применить на сайте');
}

function dsPreviewOg(url) {
  const prv = document.getElementById('ds-og-prv');
  if (!prv) return;
  if (url) {
    prv.style.display = '';
    prv.innerHTML = `<img src="${escH(url)}" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px" onerror="this.parentElement.style.display='none'">`;
  } else {
    prv.style.display = 'none';
  }
}

function dsPreviewFavicon(url) {
  const prv = document.getElementById('ds-fav-prv');
  if (!prv) return;
  prv.innerHTML = url
    ? `<img src="${escH(url)}" style="width:32px;height:32px;object-fit:contain" onerror="this.parentElement.innerHTML='<span style=\\'font-size:24px\\'>⭐</span>'">`
    : '<span style="font-size:24px">⭐</span>';
}

async function uploadDesignOgImage(input) {
  const file = input.files[0];
  if (!file) return;
  notify('⏳ Загружаем OG-изображение…');
  try {
    const compressed = await compressImage(file, 1200, 300);
    const url = await uploadBlobToCloudinary(compressed);
    const el = document.getElementById('ds-ogImageUrl');
    if (el) el.value = url;
    dsPreviewOg(url);
    notify('✅ OG-изображение загружено');
  } catch(e) { notify('❌ ' + e.message); }
  input.value = '';
}

async function uploadDesignFavicon(input) {
  const file = input.files[0];
  if (!file) return;
  notify('⏳ Загружаем иконку…');
  try {
    const compressed = await compressImage(file, 512, 100);
    const url = await uploadBlobToCloudinary(compressed);
    const el = document.getElementById('ds-faviconUrl');
    if (el) el.value = url;
    dsPreviewFavicon(url);
    notify('✅ Иконка загружена');
  } catch(e) { notify('❌ ' + e.message); }
  input.value = '';
}

async function uploadCustomFont(input) {
  const file = input.files[0];
  if (!file) return;
  const cfg = getCloudinaryCfg();
  if (!cfg || !cfg.cloudName || !cfg.preset) {
    alert('Сначала настройте Cloudinary (кнопка ☁️ в топбаре)');
    input.value = '';
    return;
  }
  notify('⏳ Загружаем шрифт…');
  try {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', cfg.preset);
    if (cfg.folder) fd.append('folder', cfg.folder + '/fonts');
    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/raw/upload`, { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok || !data.secure_url) throw new Error(data.error?.message || 'Ошибка загрузки');
    const name = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
    if (!themeSettings.customFonts) themeSettings.customFonts = [];
    themeSettings.customFonts.push({ name, url: data.secure_url, weight: 400 });
    saveThemeSettings();
    renderDesignPage();
    notify('✅ Шрифт загружен: ' + name);
  } catch(e) {
    notify('❌ ' + e.message);
  }
  input.value = '';
}

function removeCustomFont(i) {
  if (!confirm('Удалить шрифт «' + (themeSettings.customFonts[i]?.name || '') + '»?')) return;
  themeSettings.customFonts.splice(i, 1);
  saveThemeSettings();
  renderDesignPage();
}

async function uploadDesignLogo(input) {
  const file = input.files[0];
  if (!file) return;
  notify('⏳ Загружаем логотип…');
  try {
    const compressed = await compressImage(file, 600, 150);
    const url = await uploadBlobToCloudinary(compressed);
    const urlInput = document.getElementById('ds-logoUrl');
    if (urlInput) urlInput.value = url;
    dsPreviewLogo(url);
    notify('✅ Логотип загружен');
  } catch(e) {
    notify('❌ ' + e.message);
  }
  input.value = '';
}

function buildMenuPayload() {
  return { kitchen: stripBase64Data(kitchenData), bar: stripBase64Data(barData), promos: promosData, indexSettings };
}
function buildMenuJson() {
  return JSON.stringify(buildMenuPayload(), null, 2);
}
function buildDesignPayload() {
  return { themeSettings };
}
function buildDesignJson() {
  return JSON.stringify(buildDesignPayload(), null, 2);
}
async function readGitHubJson(res) {
  const data = await res.json().catch(() => ({}));
  return data && typeof data === 'object' ? data : {};
}
function gitHubErrorMessage(status, message, details) {
  if (status === 401) return 'GitHub не принял token. Проверьте, что token скопирован полностью и не истёк.';
  if (status === 403) return 'У token нет прав на запись. Нужен доступ к этому репозиторию и permission Contents: Read and write.';
  if (status === 404) return 'GitHub не нашёл репозиторий, ветку или файл. Чаще всего token не имеет доступа к выбранному репозиторию, либо указана неверная ветка.';
  return message || details || `GitHub вернул ${status}`;
}

function openExport(){
  const kitCount = kitchenData.reduce((s,c)=>s+c.items.length,0);
  const barCount  = barData.reduce((s,c)=>s+c.items.length,0);
  const kitImg = kitchenData.reduce((s,c)=>s+c.items.filter(i=>i.img&&!i.img.startsWith('data:')).length,0);
  const barImg = barData.reduce((s,c)=>s+c.items.filter(i=>i.img&&!i.img.startsWith('data:')).length,0);
  const b64 = [...kitchenData,...barData].reduce((s,c)=>s+c.items.filter(i=>i.img&&i.img.startsWith('data:')).length,0);
  const gh = getGitHubCfg();
  document.getElementById('md').innerHTML=`
    <div class="mh"><h3>📥 Экспорт menu.json</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div style="background:#eaf3de;border-radius:10px;padding:12px 14px;margin-bottom:12px;font-size:12.5px;line-height:1.6;color:#2d5a11">
        <b>Публикация для всех устройств:</b><br>
        Нажмите <b>Экспорт в GitHub</b> — админка обновит <b>menu.json</b> в репозитории.
        Netlify автоматически пересоберёт сайт примерно за минуту.
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">
        <div style="background:#f9f9f7;border-radius:8px;padding:10px;font-size:12px">
          <div style="font-weight:700;margin-bottom:4px">🍽 Кухня</div>
          <div>${kitchenData.length} категорий · ${kitCount} позиций</div>
          <div style="color:#3b6d11;margin-top:2px">☁️ Фото Cloudinary: ${kitImg}</div>
        </div>
        <div style="background:#f9f9f7;border-radius:8px;padding:10px;font-size:12px">
          <div style="font-weight:700;margin-bottom:4px">🍺 Бар</div>
          <div>${barData.length} категорий · ${barCount} позиций</div>
          <div style="color:#3b6d11;margin-top:2px">☁️ Фото Cloudinary: ${barImg}</div>
        </div>
      </div>
      <div style="background:#f9f9f7;border-radius:8px;padding:10px;font-size:12px;margin-bottom:12px">
        <div style="font-weight:700;margin-bottom:4px">🔥 Акции (тоже уходят в menu.json)</div>
        <div>Счастливые часы: ${promosData.happyHours?.enabled ? `вкл · −${promosData.happyHours.discount}% · ${promosData.happyHours.from}–${promosData.happyHours.to}` : 'выкл'}</div>
        <div>Бесплатная доставка: ${promosData.freeDelivery?.enabled ? `от ${promosData.freeDelivery.minSum} ₸` : 'выкл'}</div>
        <div>Акций дня: ${promosData.daily?.length || 0} · Скидок на товары: ${promosData.itemDeals?.length || 0} · Баннеров: ${promosData.banners?.length || 0}</div>
      </div>
      ${b64>0?`<div style="background:#faeeda;border-radius:8px;padding:10px;font-size:12px;color:#633806;margin-bottom:10px">⚠️ <b>${b64} фото в формате base64</b> — они тяжёлые и не сохранятся в menu.json. Сначала запустите «⚠️ base64 → ☁️» чтобы перенести их на Cloudinary.</div>`:''}
      <div style="border:1px solid #eceae2;border-radius:10px;padding:12px;margin-top:10px">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px">GitHub</div>
        <div class="fg"><label>Репозиторий *</label><input id="gh-repo" value="${escH(gh.repo||DEFAULT_GITHUB_REPO)}" placeholder="owner/repo или ссылка GitHub"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="fg"><label>Ветка</label><input id="gh-branch" value="${escH(gh.branch||DEFAULT_GITHUB_BRANCH)}" placeholder="main"></div>
          <div class="fg"><label>Путь</label><input id="gh-path" value="${escH(gh.path||'menu.json')}" placeholder="menu.json"></div>
        </div>
        <div style="font-size:11px;color:#aaa;margin-top:4px;line-height:1.45">
          GitHub token хранится в Netlify env <b>GITHUB_TOKEN</b>, в браузер он не попадает.
        </div>
      </div>
    </div>
    <div class="mf">
      <button class="btn" onclick="dlJson()">⬇ Скачать</button>
      <button class="btn btn-y" id="gh-export-btn" onclick="exportJsonToGitHub()">🚀 Экспорт в GitHub</button>
    </div>`;
  openMo();
}
function dlJson(){
  const json = buildMenuJson();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
  a.download = 'menu.json';
  a.click();
  notify('✅ menu.json скачан');
}
async function exportJsonToGitHub() {
  const btn = document.getElementById('gh-export-btn');
  const repoValue = document.getElementById('gh-repo').value.trim();
  const parsed = parseGitHubRepo(repoValue);
  let branch = document.getElementById('gh-branch').value.trim();
  const path = (document.getElementById('gh-path').value.trim() || 'menu.json').replace(/^\/+/, '');
  if (!parsed) { alert('Укажите репозиторий в формате owner/repo или ссылку GitHub'); return; }

  const cfg = { repo: `${parsed.owner}/${parsed.repo}`, branch, path };
  saveGitHubCfg(cfg);

  const oldText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Отправляю...';
  try {
    const res = await fetch('/.netlify/functions/export-menu', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        repo: `${parsed.owner}/${parsed.repo}`,
        branch,
        path,
        content: buildMenuPayload()
      })
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw new Error(out.error || `Сервер вернул ${res.status}`);

    notify('✅ menu.json отправлен в GitHub');
    alert(`✅ menu.json отправлен в GitHub.\n\nРепозиторий: ${out.repo || `${parsed.owner}/${parsed.repo}`}\nВетка: ${out.branch || branch}\nПуть: ${out.path || path}\n\nNetlify должен автоматически обновить сайт примерно за минуту.`);
    closeMo();
  } catch(e) {
    alert('Не удалось отправить в GitHub:\n' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = oldText;
  }
}

function openDesignExport() {
  const gh = getGitHubCfg();
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>🎨 Экспорт design.json</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div style="background:#e8f0fe;border-radius:10px;padding:12px 14px;margin-bottom:12px;font-size:12.5px;line-height:1.6;color:#1a3a7a">
        <b>Публикация настроек дизайна:</b><br>
        Нажмите <b>Экспорт дизайна</b> — обновится <b>design.json</b> в репозитории.<br>
        Меню и акции <b>не затрагиваются</b>.
      </div>
      <div style="border:1px solid #eceae2;border-radius:10px;padding:12px;margin-top:10px">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px">GitHub</div>
        <div class="fg"><label>Репозиторий *</label><input id="ds-gh-repo" value="${escH(gh.repo||DEFAULT_GITHUB_REPO)}" placeholder="owner/repo или ссылка GitHub"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="fg"><label>Ветка</label><input id="ds-gh-branch" value="${escH(gh.branch||DEFAULT_GITHUB_BRANCH)}" placeholder="main"></div>
          <div class="fg"><label>Путь</label><input id="ds-gh-path" value="design.json"></div>
        </div>
        <div style="font-size:11px;color:#aaa;margin-top:4px;line-height:1.45">
          GitHub token хранится в Netlify env <b>GITHUB_TOKEN</b>.
        </div>
      </div>
    </div>
    <div class="mf">
      <button class="btn" onclick="(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buildDesignJson()],{type:'application/json'}));a.download='design.json';a.click();notify('✅ design.json скачан')})()">⬇ Скачать</button>
      <button class="btn btn-y" id="ds-gh-export-btn" style="background:#2a7ae2;border-color:#2a7ae2" onclick="exportDesignToGitHub()">🚀 Экспорт дизайна</button>
    </div>`;
  openMo();
}

async function exportDesignToGitHub() {
  const btn = document.getElementById('ds-gh-export-btn');
  const repoValue = document.getElementById('ds-gh-repo').value.trim();
  const parsed = parseGitHubRepo(repoValue);
  const branch = document.getElementById('ds-gh-branch').value.trim();
  const path = (document.getElementById('ds-gh-path').value.trim() || 'design.json').replace(/^\/+/, '');
  if (!parsed) { alert('Укажите репозиторий в формате owner/repo или ссылку GitHub'); return; }

  saveGitHubCfg({ repo: `${parsed.owner}/${parsed.repo}`, branch, path: 'menu.json' });

  const oldText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Отправляю...';
  try {
    const res = await fetch('/.netlify/functions/export-design', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ repo: `${parsed.owner}/${parsed.repo}`, branch, path, content: buildDesignPayload() })
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw new Error(out.error || `Сервер вернул ${res.status}`);
    notify('✅ design.json отправлен в GitHub');
    alert(`✅ design.json отправлен в GitHub.\n\nNetlify обновит сайт примерно за минуту.`);
    closeMo();
  } catch(e) {
    alert('Не удалось отправить в GitHub:\n' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = oldText;
  }
}

function openMo(){ _selDay=null; document.getElementById('mo').classList.add('open'); }
function closeMo(){ document.getElementById('mo').classList.remove('open'); }
function closeMoOverlay(e){ if(e.target.id==='mo') closeMo(); }
