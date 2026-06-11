// ===== CONSTANTS =====
let FREE_DELIVERY_MIN = 20000;
// ===== END CONSTANTS =====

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

// Фото хранятся в menu.json (поле img) как Cloudinary URL.
// Пустой объект оставлен для обратной совместимости кода.
const IMGS = {};



const MENU_DEFAULT = [
  { id:'nabory', name:'Наборы', emoji:'🥩', items:[
    { id:1,  name:'Мясные пленники', desc:'Стейки баранины, куриное филе, рибай, ролл из говядины, язык, овощи гриль, колбаска, картофель фри', price:27994, weight:'1800/450/140г' },
    { id:2,  name:'На троих', desc:'Рибай, стейк Тамагавк, Тибон, мозговая косточка, овощи гриль, картофельные дольки, соусы', price:22994, weight:'700/700/140г' },
    { id:3,  name:'4 Фарша', desc:'Колбаски из говядины, баранины, конины и курицы с картофелем и хрустящим салатом', price:14994, weight:'800/800/120/140г' },
    { id:4,  name:'Степное жаркое', desc:'Обжаренный картофель, тушёное мясо баранины, говядины с овощами', price:14494 },
    { id:5,  name:'Южане', desc:'Баранья рулька, колбаска из конины, стейк из говядины, чикен-стейки, луковые кольца, картофельные дольки', price:22294 },
    { id:6,  name:'Spice Birds', desc:'Аппетитные крылья в соусах: медовый барбекю, терияки, буффало и кочудян', price:10994, weight:'1800/80г' },
    { id:7,  name:'Hot Chart', desc:'Куриные наггетсы, луковые кольца, крылья дьяболо, сухарики к пиву, начос и картофельные шарики', price:8994 },
    { id:8,  name:'Хочу всё', desc:'Мини чебуреки с мясом, сырные наггетсы, луковые кольца, крылья BBQ, жареные колбаски', price:9994 },
    { id:9,  name:'Золото Маккены', desc:'Куриные наггетсы, мини-чебуреки с мясом, картофельные хэшбрауны, сырные наггетсы, луковые кольца', price:7994, weight:'800/200г' },
    { id:10, name:'Oktoberfest', desc:'Ассорти из жареных и копчёных колбасок к пиву', price:7494, weight:'600/100г' },
    { id:11, name:'Чегули', desc:'Жареный/копчёный сыр чечил, хрустящие картофельные чипсы, чешские гарлики и мини-чебуречки', price:5994, weight:'500/70г' },
    { id:12, name:'Креветки на Chili', desc:'Аппетитные тигровые креветки в хрустящей панировке и ароматных пряных соусах', price:14994, weight:'700/120г' },
    { id:13, name:'Много жареных креветок', desc:'Микс из жареных дальневосточных и азиатских креветок', price:14994, weight:'750/50г' },
    { id:14, name:'Рекамореокеан', desc:'Жареная мойва, кольца кальмара, жареные креветки, рыбные пальчики, рыба в кляре, соусы тар-тар, айоли, сладкий васаби', price:14994, weight:'1100/200г' },
    { id:15, name:'Утомлённый', desc:'Томлёное мясо говядины, конины, барашка, куриных ножек + овощи и картофель', price:27994 },
  ]},
  { id:'zakuski', name:'Закуски', emoji:'🍖', items:[
    { id:20, name:'Красница', desc:'Маринованная сёмга, нежный творожный крем, хрустящие огурцы и руккола с мягкой ржаной булочкой', price:3694, weight:'100/100/50г' },
    { id:21, name:'Каз Мяс', desc:'Аппетитные кусочки ростбифа, сочные казы и бекон из конины', price:5794, weight:'300/30г' },
    { id:22, name:'4 Сыра', desc:'Гауда, благородный блю чиз, мягкий молочный бри и молодой твёрдый сыр с грушей, виноградом и мёдом', price:4294, weight:'200/150/30г' },
    { id:23, name:'Соленья и маринады', desc:'Собрали всё самое вкусное к напиткам покрепче', price:4494, weight:'700г' },
    { id:24, name:'Роллы из овощей', desc:'Запечённые цукини, ароматные баклажаны и сладкий перец со сливочно-творожной начинкой', price:2794, weight:'420г' },
    { id:25, name:'Сельдь собственного посола', desc:'Сельдь с обжаренным картофелем, ароматным красным лучком, хрустящими корнишонами и горчичным маслом', price:2794, weight:'200/200/50г' },
    { id:26, name:'Строганина из конины', desc:'Ломтики малосольного копчёного бекона из конины с пикантной аджикой и кусочками ржаного хлеба', price:3294, weight:'200г' },
    { id:27, name:'Огород', desc:'Набор из свежих овощей и ароматной зелени', price:2794, weight:'400/50г' },
  ]},
  { id:'salaty', name:'Салаты', emoji:'🥗', items:[
    { id:30, name:'Салат Грильята', desc:'Кусочки запечённого ростбифа, микс-салат и овощи гриль под оливково-горчичным соусом', price:3294, weight:'340г' },
    { id:31, name:'Салат Detox', desc:'Отварная свекла, сочная груша и брынза, шпинат с кисло-сладкой заправкой', price:2294, weight:'370г' },
    { id:32, name:'Тёплый салат с мясом', desc:'Обжаренные в соевом соусе кусочки говядины с цукини, баклажанами, перцем, помидорами и сельдереем', price:3294, weight:'400г' },
    { id:33, name:'Салат с курицей, грибами и микс-салатом', desc:'В ореховом соусе', price:2594, weight:'230г' },
    { id:34, name:'Салат Нисуаз с тунцом', desc:'Насыщенный по вкусу и содержанию салат для ценителей классики', price:3294, weight:'370г' },
    { id:35, name:'Салат Седан Баклажан', desc:'Пикантный кисло-сладкий соус и ароматные томаты, обжаренный баклажан', price:2494 },
    { id:36, name:'Салат от Шефа', desc:'Сочный ростбиф, копёная куриная грудка, обжаренные шампиньоны, маринованные огурчики, хрустящий салат и сладкий перец под соусом провансаль', price:2994, weight:'380г' },
    { id:37, name:'Чезарио с хрустящими креветками', desc:'Хрустящие креветки, брокколи, зелень, перепелиные яйца, помидоры черри и фирменная заправка', price:3194, weight:'285г' },
    { id:38, name:'Чезарио с хрустящей курочкой', desc:'Хрустящая курочка, брокколи, зелень, перепелиные яйца, помидоры черри и фирменная заправка', price:2494, weight:'320г' },
    { id:39, name:'С курицей терияки и манго', desc:'Курица в соусе терияки, кусочки манго, шпинат, огурцы, брокколи', price:2494, weight:'250г' },
    { id:40, name:'Хориатики с фокаччо', desc:'Греческая классика: спелые помидоры и огурцы, перец, маслины, солоноватая фета, хрустящие листья, подаём на хлебной лепёшке', price:3494, weight:'600г' },
    { id:41, name:'Салат с сёмгой, авокадо и апельсином', desc:'С микс-салатом, томатами черри и слайсами огурца под медово-горчичной заправкой', price:3494, weight:'350г' },
  ]},
  { id:'supy', name:'Супы', emoji:'🍲', items:[
    { id:50, name:'Суп с говяжьим ребром', desc:'Нутом и овощами', price:3294, weight:'500г' },
    { id:51, name:'Том Ям', desc:'Суп с морепродуктами и рисом', price:3494, weight:'500г' },
    { id:52, name:'Суп Чикен Том Ям', desc:'Ароматный пикантный суп с куриной грудкой, шпинатом, шиитаке и тёплым рисом', price:2494, weight:'500г' },
    { id:53, name:'Крем суп Грибное Капучино', desc:'Ароматный, вкусный и согревающий, как утренний кофе', price:1994 },
    { id:54, name:'Рамен с курицей', desc:'Микс лапши, поджаренного мяса, грибов шиитаке, шпината и яйца', price:2794, weight:'500г' },
    { id:55, name:'Рамен с говядиной', desc:'Микс лапши, поджаренного мяса, грибов шиитаке, шпината и яйца', price:3294, weight:'500г' },
  ]},
  { id:'grill', name:'Гриль', emoji:'🥩', items:[
    { id:60, name:'Овечкин стейк', desc:'Идеально под бокал красного', price:5694 },
    { id:61, name:'Ковбой стейк', desc:'Рибай на кости с прожаркой по вашему желанию', price:5994, weight:'330/300/70г' },
    { id:62, name:'Пеппер стейк', desc:'Стейк из говядины в пряном перце с обжаренными грибами и картофелем фри', price:6294, weight:'400/100/30г' },
    { id:63, name:'Стейк Tamanawk', desc:'Большой стейк с овощами и пеппер соусом', price:9494, weight:'600/300/70г' },
    { id:64, name:'Рибай стейк', desc:'Классический стейк с обжаренной фасолью и сладкой хрустящей кукурузой', price:5794, weight:'250/300/70г' },
    { id:65, name:'Бургер', desc:'Крафтовый бургер на булочке бриошь с двойной котлетой из говядины, беконом из конины, на сырном соусе', price:3594, weight:'300/100/30г' },
    { id:66, name:'Азиаго стейк', desc:'С картофелем фри, обжаренными овощами, под пикантным соусом', price:4994, weight:'230/180/70г' },
  ]},
  { id:'skovorodki', name:'Сковородки', emoji:'🍳', items:[
    { id:70, name:'Тори терияки', desc:'Картофель фри с овощами и куриным филе в соусе терияки', price:2994, weight:'550г' },
    { id:71, name:'Томлёный язык', desc:'В сливочно-грибном соусе с цветной капустой в сухарях', price:4494, weight:'250/100г' },
    { id:72, name:'Цыплёнок XXL', desc:'Половина цыплёнка в хрустящей панировке с салатом Цезарь и томатным соусом', price:4294 },
    { id:73, name:'Говядина Ля Ру', desc:'Обжаренные кусочки говядины, запечённые в сливочном соусе с ароматным сыром, корнишонами, грибами и картофелем', price:3494, weight:'450г' },
    { id:74, name:'Курица Ля Ру', desc:'Обжаренные кусочки курицы, запечённые в сливочном соусе с ароматным сыром, брокколи, грибами и картофелем', price:3194, weight:'450г' },
    { id:75, name:'Beefштекс', desc:'Под сливочным соусом с грибами, беконом из конины и сочи с куркумой', price:4294 },
    { id:76, name:'Мясо жарких степей', desc:'Говядина обжаренная с полугорьким перцем, луком и картофелем', price:3994 },
    { id:77, name:'Итальянский пирог', desc:'Слоёная запеканка с начинкой из картофеля, мясного рагу болоньез, сливочного соуса со шпинатом, сыром моцарелла и колбасок Пепперони', price:3594 },
    { id:78, name:'Голубцы из Поднебесной', desc:'Фарш из говядины с овощами в листьях китайской капусты, с рисом и кисло-сладким соусом', price:2594, weight:'550г' },
    { id:79, name:'Колбаски ручной работы (говядина)', desc:'С картофелем и хрустящим салатом', price:3794, weight:'200/200/100/30г' },
    { id:80, name:'Колбаски ручной работы (баранина)', desc:'С картофелем и хрустящим салатом', price:3994, weight:'200/200/100/30г' },
    { id:81, name:'Колбаски ручной работы (конина)', desc:'С картофелем и хрустящим салатом', price:3994, weight:'200/200/100/30г' },
    { id:82, name:'Портобелло', desc:'Запечённые шампиньоны, фаршированные копчёной курицей с сыром и сливками в сливочно-шпинатном соусе', price:3194, weight:'350г' },
  ]},
  { id:'finger', name:'Finger Food', emoji:'🍗', items:[
    { id:90,  name:'Крылья Буффало', desc:'Жареные куриные крылья под соусом Буффало', price:3494, weight:'300г' },
    { id:91,  name:'Острая Пуизиана', desc:'Жареные куриные крылья в соусе кочудян', price:3494, weight:'300г' },
    { id:92,  name:'Медовый BBQ', price:3494, weight:'300г' },
    { id:93,  name:'Крылья Терияки', desc:'Жареные куриные крылья в соусе терияки', price:3494, weight:'300г' },
    { id:94,  name:'Мини-чебуречки со сметаной', price:2594, weight:'250/50г' },
    { id:95,  name:'Сырные наггетсы', price:2494, weight:'200/50г' },
    { id:96,  name:'Картофельные дольки', desc:'Дольки картофеля со сметаной', price:794, weight:'200/50г' },
    { id:97,  name:'Картофель фри', desc:'Ломтики картофеля с соусом на выбор', price:1194, weight:'150/50г' },
    { id:98,  name:'Крылья хрустящий CFC', price:3494, weight:'450/50г' },
    { id:99,  name:'Чечил копчёный', price:1694, weight:'125г' },
    { id:100, name:'Чешские гарлики', desc:'Самая пивная закуска', price:1494, weight:'100/50г' },
    { id:101, name:'Луковые кольца с соусом тартар', price:1094, weight:'200/30г' },
    { id:102, name:'Чечил жареный', desc:'Авторская подача', price:1894, weight:'100г' },
    { id:103, name:'Пивная тройка (курт, арахис, миндаль)', price:2794, weight:'100/80/80г' },
    { id:104, name:'Чипсы картофельные со сметаной', price:1494, weight:'120/50г' },
    { id:500, name:'Мини-булочки из печи', desc:'Подаём к любому блюду', price:994, weight:'100/50г', emoji:'🍞' },
    { id:501, name:'Арахис солёный', price:994, weight:'80г', emoji:'🥜' },
    { id:502, name:'Фисташки солёные', price:2194, weight:'135г', emoji:'🫘' },
    { id:503, name:'Чесночный хлеб', price:594, weight:'140г', emoji:'🥖' },
    { id:504, name:'Чесночный хлеб с сыром', price:1194, weight:'80г', emoji:'🥖' },
    { id:505, name:'Чесночный хлеб с грибами и сыром', price:1194, weight:'90г', emoji:'🥖' },
  ]},
  { id:'bruschetty', name:'Брускетты', emoji:'🥨', items:[
    { id:510, name:'Брускетт с ростбифом', price:4994, weight:'800г', emoji:'🥩' },
    { id:511, name:'Брускетт с пастой и фетой', desc:'Паста на оливковом масле, свежие черри, сыр фета и соус песто', price:894, weight:'150г', emoji:'🫙' },
    { id:512, name:'Брускетт с сёмгой', desc:'Творожный сыр, маринованная сёмга, редис и базилик', price:1794, weight:'150г', emoji:'🐟' },
    { id:513, name:'Брускетт с перцем', desc:'Творожный сыр, запечённый перец, маслины и вяленые томаты', price:894, weight:'160г', emoji:'🫑' },
  ]},
  { id:'mangal', name:'Мангал', emoji:'🔥', items:[
    { id:110, name:'Большой шашлычный набор (12 палочек)', desc:'Излюбленный способ наглядно показать гостю, как проходят наши семейные застолья', price:29994, weight:'2200/150/100/140г' },
    { id:111, name:'Шашлычный набор (8 палочек)', price:14994, weight:'1400/150/50/90г' },
    { id:112, name:'Набор Южный (6 палочек)', price:17794 },
    { id:113, name:'Шашлык из баранины', price:3294, weight:'120г' },
    { id:114, name:'Шашлык из корейки барашка', price:4294, weight:'200г' },
    { id:115, name:'Шашлык из бараньих рёбрышек', price:3294, weight:'200г' },
    { id:116, name:'Люля-кебаб из баранины', price:2494, weight:'180г' },
    { id:117, name:'Люля-кебаб из курицы', price:1994, weight:'160г' },
    { id:118, name:'Шашлык из печени', desc:'Маринованные кусочки печени в тонкой жировой оболочке', price:1794, weight:'200г' },
    { id:119, name:'Шашлык из шампиньонов', price:1794, weight:'110г' },
    { id:120, name:'Шашлык Наполеон', price:2494, weight:'180г' },
    { id:121, name:'Шашлык из курицы', price:1994, weight:'210г' },
    { id:122, name:'Шашлык из утиной грудки', price:1694, weight:'180г' },
    { id:123, name:'Шашлык из рыбы', price:2994, weight:'180г' },
  ]},
  { id:'fish', name:'Рыба & Море', emoji:'🐟', items:[
    { id:130, name:'Филе сёмги', desc:'В сливочном соусе из вяленых помидор со шпинатом и рисом', price:4994, weight:'400г' },
    { id:131, name:'Филе морского окуня', desc:'На рисе с брокколи, пармезаном и сливочным соусом со шпинатом', price:2994, weight:'330г' },
    { id:132, name:'Креветки Бьянко', desc:'Тигровые креветки в сливочном соусе с кусочками вяленых помидор на запечённом оладушке из цукини', price:4294, weight:'200/150г' },
    { id:133, name:'Лосось Philo', desc:'Филе лосося в сливочном соусе со шпинатом, запечённое в тесте Фило', price:4494 },
    { id:134, name:'Мидии блю чиз', desc:'Мидии в ароматном сливочном соусе с добавлением дор блю, подаём с ржаной булочкой', price:4994, weight:'400г' },
    { id:135, name:'Креветки Smak', desc:'Тигровые креветки в хрустящей панировке на миксе листьев салата с соусом на выбор: лайм чили, сладкий васаби, медовый чили, мятный чили', price:3994, weight:'200/100/30г' },
    { id:136, name:'Finger Fish & Potato', desc:'Рыбные палочки в хрустящей панировке с деревенским картофелем и соусом тар-тар', price:2694, weight:'150/200/30г' },
    { id:137, name:'Азиатские креветки Sweet Chili', desc:'Обжаренные в чесночном масле тигровые креветки с хрустящим картофелем фри', price:5794, weight:'300/100г' },
    { id:138, name:'Жареные креветки', price:4494, weight:'250/50г' },
    { id:139, name:'Rings & Chips', desc:'Кольца кальмара в хрустящей панировке и картофель фри с чесночным соусом', price:3494, weight:'200/100/30г' },
    { id:140, name:'Fish & Chips', desc:'Кусочки рыбы с хрустящей корочкой, картофель фри и соус', price:3594, weight:'300/100/50г' },
    { id:141, name:'Мойва CFC', desc:'Мойва в хрустящей панировке с соусом Айоли', price:3294, weight:'200/50г' },
  ]},
  { id:'pasta', name:'Паста', emoji:'🍝', items:[
    { id:150, name:'Паста с сёмгой', desc:'Шпинатные феттучини. Нежная рыба, шпинат и соус песто', price:3294, weight:'400г' },
    { id:151, name:'Паста Bolognese Al Formajjio', desc:'Паста с мясным рагу под сыром моцарелла', price:2694, weight:'400г' },
    { id:152, name:'Чикен Альфредо', desc:'Папарделли. Любимая паста с ароматным сливочно-грибным рагу и кусочками куриного филе', price:2694, weight:'500г' },
    { id:153, name:'Gambero', desc:'Фарфалле. Тигровые креветки, сливочно-чесночный соус со шпинатом и песто из ароматных вяленых томатов', price:3294, weight:'450г' },
    { id:154, name:'Карбонара с беконом из конины', desc:'Пингвини', price:3294, weight:'450г' },
  ]},
  { id:'pizza', name:'Пицца', emoji:'🍕', items:[
    { id:160, name:'Пицца Филадельфия', desc:'Охлаждённая сёмга, сливочный сыр, руккола', price:3494, weight:'450г' },
    { id:161, name:'Red Hot Chili Pizza', desc:'Для любителей погорячее. Мясной фарш, запечённый перец', price:3494, weight:'540г' },
    { id:162, name:'Salame & Mushrooms', desc:'Салями, шампиньоны, маслины и оливки', price:2794, weight:'450г' },
    { id:163, name:'Пицца Bonito', desc:'Кусочки сёмги, шпинат, помидоры и стружка тунца', price:3994, weight:'500г' },
    { id:164, name:'Chicken Pizza BBQ', desc:'Копчёная курица, копчёные колбаски, пеперони и грибы', price:3294, weight:'500г' },
    { id:165, name:'Пицца Формаджи', desc:'Самая сырная пицца', price:3294, weight:'350г' },
    { id:166, name:'Salame & Salame', desc:'Двойной вкус: пикантная салями пепперони и копчёная салями', price:2994, weight:'420г' },
    { id:167, name:'Грибоедов и шпинат', desc:'Пицца с грибами, сырным соусом и свежим шпинатом', price:2994, weight:'490г' },
    { id:168, name:'Пицца Грибы и Фарш', desc:'Пицца с обжаренными грибами и фаршем', price:3494, weight:'420г' },
    { id:169, name:'Pizza La Parma', desc:'Пицца с подкопчённой индейкой, ароматной рукколой, оливковым маслом, фисташками и пармезаном', price:2994, weight:'420г' },
    { id:170, name:'Фокаччо', desc:'Хрустящая итальянская лепёшка с соусом из свежего базилика с чесноком и оливковым маслом', price:794, weight:'250г' },
    { id:171, name:'Фокаччо с сыром', price:1794, weight:'200г', emoji:'🧀' },
  ]},
  { id:'deserty', name:'Десерты', emoji:'🍰', items:[
    { id:180, name:'Чизкейк', price:1994, weight:'200г' },
    { id:181, name:'Медовый торт Coco Jambo', desc:'Медовые коржи с пропиткой из кокосового молока, сливочно-творожным кремом, покрытые шоколадной глазурью и грецкими орехами', price:1994, weight:'250г' },
    { id:182, name:'Бельгийские вафли с бананом', desc:'С карамельным соусом + мороженое на выбор', price:2294, weight:'350г' },
    { id:183, name:'Тёплый шоколадный Mug Cake', desc:'Шарик мороженого на выбор', price:1994, weight:'300г' },
    { id:184, name:'Фруктовая нарезка', desc:'С вином — настоящее гастрономическое путешествие', price:3794, weight:'750/50г' },
    { id:185, name:'Шарик мороженого', desc:'Шоколад, ваниль, клубника или фисташка', price:494, weight:'50г' },
  ]},
];

// === CMS INTEGRATION ===
function filterHidden(arr) {
  return arr
    .filter(cat => !cat.hidden)
    .map(cat => ({ ...cat, items: cat.items.filter(it => !it.hidden) }))
    .filter(cat => cat.items.length > 0);
}
function mergeCMSImages(menuData) {
  for (const cat of menuData) {
    for (const item of cat.items) {
      // CMS image always wins — overwrite even if IMGS already has a value
      if (item.img && item.img.trim()) {
        IMGS[item.id] = item.img.trim();
      }
    }
  }
}
function loadCMS() {
  try {
    const rawK = localStorage.getItem('chechil_menu');
    const rawB = localStorage.getItem('chechil_bar');
    const kitchen = rawK ? JSON.parse(rawK) : null;
    const bar     = rawB ? JSON.parse(rawB) : null;

    // Debug: log CMS status to console
    if (kitchen) {
      const imgCount = kitchen.reduce((n, cat) => n + cat.items.filter(i => i.img && i.img.trim()).length, 0);
      console.log(`[CMS] Кухня загружена: ${kitchen.length} категорий, ${imgCount} фото из CMS`);
    }
    if (bar) {
      const imgCount = bar.reduce((n, cat) => n + cat.items.filter(i => i.img && i.img.trim()).length, 0);
      console.log(`[CMS] Бар загружен: ${bar.length} категорий, ${imgCount} фото из CMS`);
    }
    if (!kitchen && !bar) console.log('[CMS] Данные не найдены в localStorage');

    return {
      kitchen: (kitchen && Array.isArray(kitchen) && kitchen.length) ? filterHidden(kitchen) : null,
      bar:     (bar     && Array.isArray(bar)     && bar.length)     ? filterHidden(bar)     : null,
    };
  } catch(e) { console.warn('CMS load error', e); return { kitchen: null, bar: null }; }
}
const _cms = loadCMS();
let MENU = _cms.kitchen || MENU_DEFAULT;
if (_cms.kitchen) {
  mergeCMSImages(_cms.kitchen);
  console.log('[CMS] Применены фото кухни из localStorage');
}
if (_cms.bar) {
  mergeCMSImages(_cms.bar);
  console.log('[CMS] Применены фото бара из localStorage');
}
// === END CMS INTEGRATION (part 1 of 2) ===

// === FETCH menu.json + design.json — единый источник для всех устройств ===
// Оба файла загружаются параллельно. design.json хранит только themeSettings
// (отдельно от меню, чтобы экспорт меню не затирал дизайн).
(function() {
  const v = '?v=' + (window._menuV || Date.now());

  const menuPromise = fetch('menu.json' + v, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject('no file'))
    .then(data => {
      const kit = data.kitchen;
      const bar = data.bar;
      if (kit && Array.isArray(kit) && kit.length) {
        const filtered = filterHidden(kit);
        MENU = filtered;
        mergeCMSImages(filtered);
        console.log('[menu.json] Кухня загружена: ' + kit.length + ' кат.');
      }
      if (bar && Array.isArray(bar) && bar.length) {
        const filtered = filterHidden(bar);
        window._menuJsonBar = filtered;
        mergeCMSImages(filtered);
        if (typeof BAR_MENU !== 'undefined') BAR_MENU = filtered;
        console.log('[menu.json] Бар загружен: ' + bar.length + ' кат.');
      }
      if (data.promos && typeof data.promos === 'object' && typeof applyCmsPromos === 'function') {
        applyCmsPromos(data.promos);
        console.log('[menu.json] Акции загружены');
      }
      if (typeof buildMenu === 'function') { buildCats(); buildMenu(); }
      if (typeof initPromoStrip === 'function') initPromoStrip();
      if (typeof initHappyHoursBanner === 'function') initHappyHoursBanner();
    })
    .catch(() => {
      console.log('[menu.json] Файл не найден — используем хардкод/localStorage');
    });

  fetch('design.json' + v, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject('no file'))
    .then(data => {
      if (data.themeSettings && typeof data.themeSettings === 'object') {
        applyTheme(data.themeSettings);
        console.log('[design.json] Тема загружена');
      }
    })
    .catch(() => {
      console.log('[design.json] Файл не найден — тема по умолчанию');
    });
})();

let mode='delivery', cart={}, isCartOpen=false;
const IS_IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_MOBILE_SAFARI = IS_IOS && /Safari/i.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);
// Instagram in-app browser — отдельная UA-строка, не детектируется как Safari
const IS_INSTAGRAM = /Instagram/.test(navigator.userAgent);
// USE_LIGHT_IOS_MODE: отложенная загрузка фото для iOS Safari и Instagram
// (оба не любят одновременную загрузку большого кол-ва картинок)
const USE_LIGHT_IOS_MODE = IS_MOBILE_SAFARI || IS_INSTAGRAM || (IS_IOS && window.innerWidth < 768);
let _menuBuildToken = 0;
let _activeCatIndex = 0;

if (USE_LIGHT_IOS_MODE) {
  document.documentElement.classList.add('ios-safari');
}


function transparentImgSrc() {
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="108" height="115" viewBox="0 0 108 115"%3E%3C/svg%3E';
}

// Встроенные фото блюд лежат в cooks/, разбитой на 3 подпапки (1/2/3) —
// чтобы влезать в лимит GitHub в 100 файлов на одну веб-загрузку.
// COOKS_SETS задаёт, в какой подпапке какой файл.
const COOKS_SETS = {
  "1": ["0-copy.jpeg","10-bbq-1.jpeg","10-bbq-10.jpeg","10-bbq-11.jpeg","10-bbq-2.jpeg","10-bbq-3.jpeg","10-bbq-4.jpeg","10-bbq-5.jpeg","10-bbq-6.jpeg","10-bbq-7.jpeg","10-bbq-8.jpeg","10-bbq-9.jpeg","11-pasta-noodles-1.jpeg","11-pasta-noodles-2.jpeg","11-pasta-noodles-3.jpeg","11-pasta-noodles-4.jpeg","11-pasta-noodles-5.jpeg","11-pasta-noodles-6.jpeg","11-pasta-noodles-7.jpeg","12-pizza-1.jpeg","12-pizza-10.jpeg","12-pizza-11.jpeg","12-pizza-2.jpeg","12-pizza-3.jpeg","12-pizza-4.jpeg","12-pizza-5.jpeg","12-pizza-6.jpeg","12-pizza-7.jpeg","12-pizza-8.jpeg","12-pizza-9.jpeg","13-sweets-1.jpeg","13-sweets-2.jpeg","13-sweets-3.jpeg","13-sweets-4.jpeg","13-sweets-5.jpeg","13-sweets-6.jpeg","2-table-set-1.jpeg","2-table-set-3.jpeg","2-table-set-4-2.jpeg","2-table-set-4.jpeg","2-table-set-5.jpeg","2-table-set-6.jpeg","2-table-set-7.jpeg","2-table-set-8.jpeg","2-table-set-9.jpeg","3-starters-1.jpeg","3-starters-10.jpeg","3-starters-2.jpeg","3-starters-3.jpeg","3-starters-4.jpeg","3-starters-5.jpeg","3-starters-6.jpeg","3-starters-7.jpeg","3-starters-8.jpeg","3-starters-9.jpeg","4-cheese.jpeg","4-minced-meat.jpeg","4-salads-1.jpeg","4-salads-10.jpeg","4-salads-11.jpeg","4-salads-12.jpeg","4-salads-2.jpeg","4-salads-3.jpeg","4-salads-4.jpeg","4-salads-5.jpeg","4-salads-6.jpeg","4-salads-7.jpeg","4-salads-8.jpeg","4-salads-9.jpeg","5-finger-food-1.jpeg","5-finger-food-10.jpeg","5-finger-food-11.jpeg","5-finger-food-12.jpeg","5-finger-food-13.jpeg","5-finger-food-14.jpeg","5-finger-food-15.jpeg","5-finger-food-16.jpeg","5-finger-food-17.jpeg","5-finger-food-18.jpeg","5-finger-food-19.jpeg","5-finger-food-2.jpeg","5-finger-food-3.jpeg","5-finger-food-4.jpeg","5-finger-food-5.jpeg","5-finger-food-6.jpeg","5-finger-food-7.jpeg","5-finger-food-8.jpeg","5-finger-food-9.jpeg","6-soups-skillet-1.jpeg","6-soups-skillet-10.jpeg","6-soups-skillet-2.jpeg","6-soups-skillet-3.jpeg","6-soups-skillet-4.jpeg","6-soups-skillet-5.jpeg","6-soups-skillet-6.jpeg","6-soups-skillet-7.jpeg","6-soups-skillet-8.jpeg","6-soups-skillet-9.jpeg"],
  "2": ["7-canadian-potato-sauces-1.jpeg","7-canadian-potato-sauces-2.jpeg","7-canadian-potato-sauces-3.jpeg","7-canadian-potato-sauces-4.jpeg","7-canadian-potato-sauces-5.jpeg","7-canadian-potato-sauces-6.jpeg","7-canadian-potato-sauces-7.jpeg","8-the-grill-1.jpeg","8-the-grill-2.jpeg","8-the-grill-3.jpeg","8-the-grill-4.jpeg","8-the-grill-5.jpeg","8-the-grill-6.jpeg","8-the-grill-7.jpeg","8-the-grill-8.jpeg","9-fish-and-co-1.jpeg","9-fish-and-co-10.jpeg","9-fish-and-co-2.jpeg","9-fish-and-co-3.jpeg","9-fish-and-co-4.jpeg","9-fish-and-co-5.jpeg","9-fish-and-co-6.jpeg","9-fish-and-co-7.jpeg","9-fish-and-co-8.jpeg","9-fish-and-co-9.jpeg","alfredo.jpeg","almonds.jpeg","asian-shrimp-mango-chili.jpeg","balinese-chicken-mango.jpeg","bavarian-with-tongue.jpeg","bbq-chicken-roll.jpeg","bbq-set.jpeg","beer-trio.jpeg","belgian.jpeg","bon-fillet-blue-cheese.jpeg","bowl-chicken-teriyaki.jpeg","bowl-tutti-frutti-1.jpeg","bowl-tutti-frutti.jpeg","bowl-with-salmon.jpeg","bowl-with-shrimp.jpeg","bowl-with-tuna.jpeg","bravas-potatoes.jpeg","bread-basket.jpeg","broccoli-wasabi-nuts.jpeg","burger-copy.jpeg","burger.jpeg","caesario-crispy-chicken.jpeg","caesario-crispy-shrimp.jpeg","carbonara.jpeg","chebureki.jpeg","chechil.jpeg","cheese-donuts-2.jpeg","cheese-donuts.jpeg","cheese-nuggets.jpeg","chef-salad.jpeg","cheguli.jpeg","chicken-alfredo.jpeg","chicken-bbq.jpeg","chicken-fillet-nut-pan.jpeg","chicken.jpeg","chocolate.jpeg","cowboy.jpeg","detox.jpeg","extra.jpeg","finger-fish-with-potato.jpeg","for-three-2.jpeg","for-three.jpeg","formaggi.jpeg","fried-chechil.jpeg","fried-shrimp.jpeg","fries.jpeg","fruit-plate.jpeg","gambero.jpeg","garden.jpeg","garlic-bread.jpeg","garlic-mushrooms-cheese.jpeg","garlic-salami-cheese.jpeg","garlic-toast.jpeg","golden-mckennys.jpeg","gourmet.jpeg","grilled-tongue.jpeg","hashbrown-mushroom.jpeg","homemade-herring.jpeg","horse-stroganina.jpeg","horse-sweet-sour.jpeg","ice-cream-copy.jpeg","ice-cream.jpeg","imgl0125.jpeg","imgl0126.jpeg","imgl0152.jpeg","imgl0197.jpeg","imgl01977.jpeg","imgl0214.jpeg","imgl0216.jpeg","imgl0223.jpeg","imgl0235.jpeg","imgl0290.jpeg","imgl0363.jpeg"],
  "3": ["imgl0384.jpeg","imgl0451.jpeg","imgl0458.jpeg","imgl0477.jpeg","imgl8842.jpeg","imgl8850.jpeg","imgl9135-2.jpeg","imgl9138-2.jpeg","imgl9141-2.jpeg","imgl9150-2.jpeg","imgl9153-2.jpeg","imgl9183-2.jpeg","imgl9185-2.jpeg","imgl9211-2.jpeg","imgl9228.jpeg","imgl9701.jpeg","imgl9935.jpeg","irimshik-with-mango.jpeg","kaz-meat.jpeg","kazy-grill.jpeg","kozhe.jpeg","krasnitsa.jpeg","kuksi.jpeg","kurt.jpeg","large-bbq-set.jpeg","local-fish-and-chips.jpeg","lyaru.jpeg","many-fried.jpeg","meat-chips.jpeg","meat-prisoners.jpeg","meat.jpeg","mussels-blue-cheese.jpeg","mussels-in-tomato.jpeg","mussels-tom-yam.jpeg","my-fish.jpeg","napoleon.jpeg","nicoise-with-tuna-2.jpeg","nicoise-with-tuna.jpeg","okroshka.jpeg","onion-rings.jpeg","pasta-with-salmon.jpeg","pasta-with-tuna.jpeg","peanuts.jpeg","pepper-steak.jpeg","pepperoni-mix.jpeg","philadelphia.jpeg","pickles-and-marinades.jpeg","pistachio.jpeg","plombir.jpeg","portobello.jpeg","potato-wedges.jpeg","pumpkin-cream-soup.jpeg","ramen-with-horse-meat.jpeg","ramen-with-turkey.jpeg","ramen.jpeg","recamore.jpeg","red-hot-chili.jpeg","ribeye.jpeg","ribs-kz.jpeg","salad-grilliatta.jpeg","salad-magre.jpeg","salad-red-and-blue.jpeg","salami-mushrooms.jpeg","salmon-steak.jpeg","salmon-with-dried-tomatoes.jpeg","salted-caramel.jpeg","sausage.jpeg","section-0.jpeg","section-00.jpeg","section-1.jpeg","section-2.jpeg","section-3.jpeg","section-4.jpeg","section-5.jpeg","section-6.jpeg","section-7.jpeg","section-8.jpeg","sedan-eggplant.jpeg","shrimp-on-chile.jpeg","shrimp-smak-2.jpeg","shrimp-smak-3.jpeg","shrimp-smak-honey.jpeg","shrimp-smak.jpeg","smelt-sfs.jpeg","spice-birds.jpeg","stroganoff.jpeg","tataki-with-tuna.jpeg","tom-yam.jpeg","tomatoes-provencal.jpeg","tongue.jpeg","ugolok.jpeg","vegetable-rolls.jpeg","wings-1.jpeg","wings-2.jpeg","wings-3.jpeg","wings-4.jpeg","with-baked-pumpkin.jpeg","with-horse-meat.jpeg"],
};
// filename -> "cooks/<N>/" — строим один раз при загрузке
const COOKS_INDEX = (function() {
  const idx = {};
  for (const set in COOKS_SETS) {
    for (const name of COOKS_SETS[set]) idx[name] = 'cooks/' + set + '/';
  }
  return idx;
})();

// Встроенные фото (IMGS) хранятся как голые имена файлов ("meat.jpeg") — их
// ищем в нужной подпапке cooks/ по COOKS_INDEX. Фото из CMS приходят как полный
// URL (https://…) или base64 (data:…) — их оставляем как есть.
function resolveImg(url) {
  if (!url) return url;
  url = String(url).trim();
  if (!url) return url;
  // Абсолютный/корневой URL, data/blob, либо уже содержит путь — не трогаем
  if (/^(https?:|data:|blob:|\/\/|\/)/i.test(url) || url.indexOf('/') !== -1) return url;
  return (COOKS_INDEX[url] || 'cooks/') + url;
}

function buildMenuImg(imgUrl, safeName, itemId) {
  imgUrl = resolveImg(imgUrl);
  if (!imgUrl) return '';
  const srcAttrs = USE_LIGHT_IOS_MODE
    ? `src="${transparentImgSrc()}" data-src="${imgUrl}"`
    : `src="${imgUrl}"`;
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

function enterMode() {
  setTimeout(initPromoStrip, 0);
  setTimeout(initHappyHoursBanner, 0);
  buildCats(); buildMenu();
}

function buildCats() {
  const scroll = document.getElementById('cats');
  const allCats = [...MENU, ...BAR_MENU];
  _activeCatIndex = 0;
  scroll.innerHTML = allCats.map((c, i) => {
    const hasPromo = c.promoDay && c.promoDay === todayDay;
    const badge = hasPromo ? '🔥' : '';
    return `<button class="cat-pill ${i===0?'active':''}" onclick="scrollToSec('${c.id}',this)">${c.emoji}${badge} ${c.name}</button>`;
  }).join('');
}

function sortByPriceDesc(items) {
  return [...items].sort((a, b) => b.price - a.price);
}

function buildMenu() {
  rebuildItemCatMap(); // обновляем карту «товар → категория» для скидок на категории
  // Сбрасываем Observer — старые img[data-src] уже не нужны
  if (_menuImgObserver) { _menuImgObserver.disconnect(); _menuImgObserver = null; }
  const token = ++_menuBuildToken;
  const menuContent = document.getElementById('menu-content');
  menuContent.innerHTML = '';
  // Кастомные баннеры — вверху, до категорий (не .menu-section, скролл-спай их игнорирует)
  const _bannersHtml = renderCmsBanners();
  if (_bannersHtml) { menuContent.insertAdjacentHTML('afterbegin', _bannersHtml); if (typeof initCmsCarousel === 'function') initCmsCarousel(); }

  const appendSection = (cat, renderer, countText) => {
    if (token !== _menuBuildToken) return null;
    const sec = document.createElement('div');
    sec.className = 'menu-section';
    sec.id = 'sec-' + cat.id;
    const hasPromo = cat.promoDay && cat.promoDay === todayDay;
    const suffix = hasPromo ? ' 🔥' : '';
    sec.innerHTML = `<div class="sec-head"><span class="sec-title">${cat.name}</span><span class="sec-count">${cat.items.length} ${countText}${suffix}</span></div><div class="cards-grid">${sortByPriceDesc(cat.items).map(it => renderer(it)).join('')}</div>`;
    menuContent.appendChild(sec);
    initDeferredMenuImages(sec);
    return sec;
  };

  const appendBarExtras = () => {
    if (token !== _menuBuildToken) return;
    const divider = document.createElement('div');
    divider.className = 'bar-divider';
    divider.innerHTML = '<div class="bar-divider-line"></div><div class="bar-divider-text">★ БАР ★</div><div class="bar-divider-line"></div>';
    menuContent.appendChild(divider);
  };

  const sections = [
    ...MENU.map(cat => ({ cat, renderer: card, countText: 'блюд', before: null })),
    { before: appendBarExtras },
    ...BAR_MENU.map(cat => ({ cat, renderer: barCard, countText: 'позиций', before: null }))
  ];

  // Строим меню синхронно — надёжнее chunked rAF на iOS
  sections.forEach(part => {
    if (part.before) part.before();
    else appendSection(part.cat, part.renderer, part.countText);
  });
  // Применяем стоп-лист после отрисовки
  if (typeof applyStops === 'function') applyStops();
}

function card(it) {
  const imgUrl = (it.img && it.img.trim()) ? it.img.trim() : IMGS[it.id];
  const safeName = it.name.replace(/'/g, "&#39;");
  const imgHtml = buildMenuImg(imgUrl, safeName, it.id);
  const emoji = it.emoji || '🍽️';
  const inCart = cart[it.id] || 0;
  const btn = inCart > 0
    ? `<div class="qty-ctrl" id="qc-${it.id}"><button onclick="chg(${it.id},-1,event)">−</button><span id="qn-${it.id}">${inCart}</span><button onclick="chg(${it.id},1,event)">+</button></div>`
    : `<button class="add-btn" id="ab-${it.id}" onclick="add(${it.id},event)">+</button>`;
  const deal = getActiveDeal(it.id);
  const hh = isHappyHour();
  const wt = it.weight ? `<div class="card-wt">${it.weight}</div>` : '';
  let priceHtml, saleTag = '';
  if (deal) {
    const sale = dealPrice(it, deal);
    const pct = Math.round((1 - sale / it.price) * 100);
    saleTag = `<div class="sale-tag">${deal.label ? deal.label : '−' + pct + '%'}</div>`;
    priceHtml = `<div><span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span><span class="price-sale">${sale.toLocaleString('ru-RU')} ₸ <span class="sale-fire">🔥</span></span>${wt}</div>`;
  } else if (hh) {
    const salePrice = Math.round(it.price * (1 - getHappyHourDiscount()));
    saleTag = `<div class="sale-tag">−${Math.round(getHappyHourDiscount()*100)}%</div>`;
    priceHtml = `<div><span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span><span class="price-sale">${salePrice.toLocaleString('ru-RU')} ₸ <span class="sale-fire">⚡</span></span>${wt}</div>`;
  } else {
    priceHtml = `<div><div class="card-price">${it.price.toLocaleString('ru-RU')}<span>₸</span></div>${wt}</div>`;
  }
  return `<div class="menu-card" id="card-${it.id}" data-sku="k:${it.id}" style="position:relative">
    ${saleTag}
    <div class="card-img" onclick="(function(d){var i=d.querySelector('img');if(i)openLightbox(i.dataset.src||i.src,i.alt);})(this);event.stopPropagation();">${imgHtml}<span class="fallback" style="display:${imgUrl?'none':'flex'}">${emoji}</span></div>
    <div class="card-body">
      <div><div class="card-name">${it.name}</div>${it.desc?`<div class="card-desc">${it.desc}</div>`:''}</div>
      <div class="card-bottom">
        ${priceHtml}
        ${btn}
      </div>
    </div>
  </div>`;
}

function add(id, e) {
  if(e) e.stopPropagation();
  if (window._stops && (window._stops.has('k:'+id) || window._stops.has('b:'+id))) {
    toast('Это блюдо сейчас закончилось 😔'); return;
  }
  cart[id] = (cart[id]||0)+1;
  refreshCard(id); updateUI(); toast('Добавлено! 🎉');
}

function chg(id, d, e) {
  if(e) e.stopPropagation();
  cart[id] = (cart[id]||0)+d;
  if(cart[id]<=0) delete cart[id];
  refreshCard(id); updateUI();
  if(isCartOpen) renderSheet();
}

function refreshCard(id) {
  // Check bar items first
  let barItem = null;
  for (const cat of BAR_MENU) { barItem = cat.items.find(i => i.id === id); if (barItem) break; }
  
  const c2 = document.getElementById('card-' + id);
  if (!c2) return;
  const bottom = c2.querySelector('.card-bottom');
  const old = bottom.querySelector('.add-btn,.qty-ctrl');
  if (old) old.remove();
  const inCart = cart[id] || 0;
  const div = document.createElement('div');
  if (inCart > 0) {
    div.className = 'qty-ctrl'; div.id = 'qc-' + id;
    div.innerHTML = `<button onclick="chg(${id},-1,event)">−</button><span id="qn-${id}">${inCart}</span><button onclick="chg(${id},1,event)">+</button>`;
  } else {
    div.className = 'add-btn'; div.id = 'ab-' + id; div.textContent = '+';
    div.onclick = (e) => add(id, e);
  }
  bottom.appendChild(div);
}

function qty() { return Object.values(cart).reduce((a,b)=>a+b,0); }
function total() {
  let t = 0;
  const promoApplied = hasAppliedPromo();
  for (const [idStr, q] of Object.entries(cart)) {
    const id = +idStr;
    let found = false;
    for (const cat of MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it) { t += (promoApplied ? it.price : getItemPrice(it, true)) * q; found = true; break; }
    }
    if (!found) for (const cat of BAR_MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it) { t += (promoApplied ? it.price : getItemPrice(it, false)) * q; break; }
    }
  }
  return t;
}

// ===== ANIMATED COUNTER FOR STICKY BAR =====
let _animSumFrame = null;
let _animCountFrame = null;
let _currentDisplaySum = 0;
let _currentDisplayCount = 0;

function animateValue(from, to, duration, onUpdate, onDone) {
  const start = performance.now();
  const diff = to - from;
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(from + diff * ease);
    onUpdate(val);
    if (progress < 1) {
      return requestAnimationFrame(step);
    } else {
      onUpdate(to);
      if (onDone) onDone();
    }
  }
  return requestAnimationFrame(step);
}

function updateStickyAnimated(newSum, newCount) {
  const sumEl = document.getElementById('s-sum');
  const countEl = document.getElementById('s-count');
  if (!sumEl || !countEl) return;

  // Cancel ongoing animations
  if (_animSumFrame) cancelAnimationFrame(_animSumFrame);
  if (_animCountFrame) cancelAnimationFrame(_animCountFrame);

  const fromSum = _currentDisplaySum;
  const fromCount = _currentDisplayCount;

  // Short duration: 300ms — feels snappy but visible
  _animSumFrame = animateValue(fromSum, newSum, 300, val => {
    sumEl.textContent = val.toLocaleString('ru-RU') + ' ₸';
  });
  _animCountFrame = animateValue(fromCount, newCount, 200, val => {
    countEl.textContent = val;
  });

  _currentDisplaySum = newSum;
  _currentDisplayCount = newCount;
}
// ===== END ANIMATED COUNTER =====

function updateUI() {
  const q=qty(), t=total();
  const cc=document.getElementById('cart-count');
  if(q>0){cc.style.display='flex';cc.textContent=q;}else{cc.style.display='none';}
  const sb=document.getElementById('sticky-bar');
  if(q>0){
    sb.classList.add('show');
    updateStickyAnimated(t, q);
    updateStickyDeliveryRing(t);
  }else{
    sb.classList.remove('show');
    _currentDisplaySum = 0;
    _currentDisplayCount = 0;
    removeStickyDeliveryRing();
  }
}

function updateStickyDeliveryRing(t) {
  if (mode !== 'delivery') { removeStickyDeliveryRing(); return; }
  // Скрываем кружок если доставка недоступна из-за акций
  if (!shouldShowFreeDeliveryProgress()) { removeStickyDeliveryRing(); return; }
  const sb = document.getElementById('sticky-bar');
  if (!sb) return;

  let ringEl = document.getElementById('sticky-dring');
  const r = 14, circ = +(2 * Math.PI * r).toFixed(2);
  const pct = Math.min(t / FREE_DELIVERY_MIN, 1);
  const offset = +(circ - pct * circ).toFixed(2);
  const isDone = pct >= 1;

  if (!ringEl) {
    ringEl = document.createElement('div');
    ringEl.id = 'sticky-dring';
    ringEl.className = 'sticky-delivery-ring';
    ringEl.innerHTML = `<svg viewBox="0 0 36 36"><circle class="sdr-track" cx="18" cy="18" r="${r}"/><circle class="sdr-progress${isDone?' done':''}" id="sdr-p" cx="18" cy="18" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/></svg><span class="sdr-emoji">${isDone?'🎁':'🛵'}</span>`;
    // Insert before sticky-btn
    const btn = sb.querySelector('.sticky-btn');
    if (btn) sb.insertBefore(ringEl, btn);
    else sb.appendChild(ringEl);
  } else {
    const prog = document.getElementById('sdr-p');
    if (prog) {
      prog.style.strokeDashoffset = offset;
      prog.className = 'sdr-progress' + (isDone ? ' done' : '');
    }
    const emoji = ringEl.querySelector('.sdr-emoji');
    if (emoji) emoji.textContent = isDone ? '🎁' : '🛵';
  }
}

function removeStickyDeliveryRing() {
  const el = document.getElementById('sticky-dring');
  if (el) el.remove();
}

// Legacy stubs (no longer used but kept to avoid errors)
function updateDeliveryRing() {}
function removeDeliveryRing() {}

let _scrollY = 0;
function openCart() {
  isCartOpen = true;
  // Instagram Android: используем position:fixed вместо overflow:hidden
  // чтобы избежать полного relayout при открытии/закрытии
  _scrollY = window.scrollY || window.pageYOffset;
  document.body.style.top = -_scrollY + 'px';
  document.body.classList.add('scroll-locked');
  document.getElementById('overlay').classList.add('open');
  document.getElementById('sheet').classList.add('open');
  renderSheet();
}

function closeCart() {
  isCartOpen = false;
  document.getElementById('overlay').classList.remove('open');
  const sheet = document.getElementById('sheet');
  sheet.classList.remove('open');
  sheet.style.bottom = '';
  sheet.style.height = '';
  // Восстанавливаем скролл без relayout
  document.body.classList.remove('scroll-locked');
  document.body.style.top = '';
  window.scrollTo(0, _scrollY);
}

// ===== KEYBOARD HANDLING FOR SHEET (Instagram, Safari, Chrome) =====
(function() {
  var sheet = null;
  var baseHeight = null;
  var viewportFrame = null;

  function getSheet() {
    if (!sheet) sheet = document.getElementById('sheet');
    return sheet;
  }

  function applyViewportResize() {
    var s = getSheet();
    if (!s || !s.classList.contains('open')) return;
    if (!isCartOpen) return; // Instagram Android: игнорируем если корзина закрыта

    var vvh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var vvOffsetTop = window.visualViewport ? window.visualViewport.offsetTop : 0;

    // Available height from top of visible viewport
    var availH = vvh;

    // Sheet should be max 88% of available viewport
    var maxH = Math.round(availH * 0.88);

    s.style.height = maxH + 'px';
    s.style.maxHeight = maxH + 'px';

    // Position sheet at bottom of visual viewport
    // bottom = distance from bottom of layout viewport to bottom of visual viewport
    var layoutH = window.innerHeight;
    var sheetBottom = layoutH - vvOffsetTop - vvh;
    s.style.bottom = Math.max(0, sheetBottom) + 'px';
  }

  function onViewportResize() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(function() {
      viewportFrame = null;
      applyViewportResize();
    });
  }

  function onViewportScroll() {
    onViewportResize();
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportResize, { passive: true });
    window.visualViewport.addEventListener('scroll', onViewportScroll, { passive: true });
  }

  // Fallback: window resize (for browsers without visualViewport)
  window.addEventListener('resize', function() {
    if (!window.visualViewport) onViewportResize();
  }, { passive: true });
})();
// ===== END KEYBOARD HANDLING =====

const BONUS_PERCENT = 10; // кэшбэк %

function buildBonusBar(t) {
  if (!t || t <= 0) return '';
  const bonus = Math.floor(t * BONUS_PERCENT / 100);
  if (bonus <= 0) return '';
  return `<div class="bonus-bar">
    <div class="bonus-icon">⭐</div>
    <div class="bonus-text">
      <div class="bonus-label">Бонусы за заказ</div>
      <div class="bonus-amount"><span class="bonus-prefix">до </span>${bonus.toLocaleString('ru-RU')}<span>бонусов</span></div>
      <div class="bonus-hint">Точное количество уточните у менеджера</div>
    </div>
    <div class="bonus-badge">до ${BONUS_PERCENT}%</div>
  </div>`;
}

function buildFreeDeliveryBar(t) {
  if (mode !== 'delivery') return '';

  // Правило: при HappyHour или барной акции в корзине — доставка платная, не показываем
  if (!shouldShowFreeDeliveryProgress()) {
    // Показываем объяснение почему доставки нет
    const reason = hasAppliedPromo()
      ? '🎟 Промокод применён — доставку уточните у менеджера'
      : cartHasBarPromo()
      ? '🔥 Акционный товар в корзине — доставку уточните у менеджера'
      : `⚡ Счастливые часы −${Math.round(getHappyHourDiscount()*100)}% — доставку уточните у менеджера`;
    return `<div class="free-delivery-bar fdb-notice">
      <div class="fdb-text-wrap">
        <div class="fdb-title" style="color:#888">${reason}</div>
      </div>
    </div>`;
  }

  const r = 18, circ = 2 * Math.PI * r;
  const pct = Math.min(t / FREE_DELIVERY_MIN, 1);
  const offset = circ - pct * circ;
  const isDone = pct >= 1;
  const remain = FREE_DELIVERY_MIN - t;

  if (isDone) {
    return `<div class="free-delivery-bar fdb-done">
      <div class="fdb-ring-wrap">
        <svg width="44" height="44" viewBox="0 0 44 44">
          <circle class="fdb-track" cx="22" cy="22" r="${r}"/>
          <circle class="fdb-progress done" cx="22" cy="22" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="0"/>
        </svg>
      </div>
      <div class="fdb-text-wrap">
        <div class="fdb-title">🎉 Бесплатная доставка!</div>
        <div class="fdb-subtitle">Вы набрали на ${t.toLocaleString('ru-RU')} ₸ — доставка бесплатно</div>
      </div>
    </div>`;
  }

  return `<div class="free-delivery-bar">
    <div class="fdb-ring-wrap">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle class="fdb-track" cx="22" cy="22" r="${r}"/>
        <circle class="fdb-progress" cx="22" cy="22" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
      </svg>
    </div>
    <div class="fdb-text-wrap">
      <div class="fdb-title">До бесплатной доставки</div>
      <div class="fdb-subtitle">Ещё <strong>${remain.toLocaleString('ru-RU')} ₸</strong> до бесплатной доставки от 25 000 ₸</div>
    </div>
  </div>`;
}

function renderSheet() {
  document.getElementById('sheet-title').textContent = '🛒 Корзина';
  const keys = Object.keys(cart);
  let html='', t=0;
  const hhCart = isHappyHour();
  const promoApplied = hasAppliedPromo();
  for(const idStr of keys) {
    const id=+idStr, q=cart[id]; let it; let isMain=false;
    for(const cat of MENU){it=cat.items.find(i=>i.id===id);if(it){isMain=true;break;}}
    if(!it){
      for(const cat of BAR_MENU){it=cat.items.find(i=>i.id===id);if(it)break;}
    }
    if(!it)continue;
    const itemPrice = promoApplied ? it.price : getItemPrice(it, isMain);
    const sub=itemPrice*q; t+=sub;
    // Метка скидки: 🔥 для персональной скидки, ⚡ для кухни в HH, 🔥 для бара в день акции
    const hhActive = hhCart && !(_rule('barPromoBlocksHH') && cartHasBarPromo());
    const saleMark = promoApplied ? '' : (getActiveDeal(it.id) ? ' 🔥' : ((isMain && hhActive) ? ' ⚡' : ((!isMain && it.saleDay === todayDay && it.salePrice) ? ' 🔥' : '')));
    const imgUrl = resolveImg((it.img && it.img.trim()) ? it.img.trim() : IMGS[id]);
    html+=`<div class="ci">
      <div class="ci-img">${imgUrl?`<img src="${imgUrl}" alt="${it.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='<span style=\"font-size:24px;display:flex;align-items:center;justify-content:center;height:100%\">${it.emoji||'🍽️'}</span>'">`:'<span style="font-size:24px;display:flex;align-items:center;justify-content:center;height:100%">'+(it.emoji||'🍽️')+'</span>'}</div>
      <div class="ci-info"><div class="ci-name">${it.name}</div><div class="ci-price">${itemPrice.toLocaleString('ru-RU')} ₸ × ${q} = ${sub.toLocaleString('ru-RU')} ₸${saleMark}</div></div>
      <div class="ci-qty"><button onclick="chg(${id},-1,event)">−</button><span>${q}</span><button onclick="chg(${id},1,event)">+</button></div>
    </div>`;
  }
  if(!keys.length) {
    document.getElementById('sheet-body').innerHTML=`<div class="empty-cart"><div class="ei">🛒</div><p>Корзина пуста. Добавьте что-нибудь!</p></div>`;
    return;
  }
  window._cartTotal = t;
  const totalHtml=`<div class="total-row"><span class="total-label">Итого</span><span class="total-sum">${t.toLocaleString('ru-RU')} ₸</span></div>${buildFreeDeliveryBar(t)}`;
  const formHtml = `<div class="order-form">
    <div class="form-section">Оформить заказ</div>
      <div class="field"><label>Телефон *</label>
<div class="phone-wrap">
<span class="phone-prefix">+7</span>
<input type="tel" id="fphone" placeholder="777 123 45 67" maxlength="10" inputmode="numeric">
</div>
</div>
      <div id="otp-area"></div>
      <div id="bonus-banner"></div>
      <div class="field"><label>Имя *</label><input type="text" id="fname" placeholder="Ваше имя"></div>
      <div class="field"><label>Адрес доставки *</label>
<input type="text" id="faddr" placeholder="Улица, дом, квартира">
</div>
      <div class="field"><label>Дата рождения</label>
<input type="text" id="fbday" inputmode="numeric" maxlength="10" placeholder="ДД.ММ.ГГГГ" autocomplete="bday">
<div style="font-size:12px;color:var(--text-muted,#888);margin-top:5px">🎂 Укажите дату рождения — в день рождения подарим подарок и поздравим вас!</div>
</div>
      <div class="field"><label>Комментарий</label><textarea id="fcomment" placeholder="Пожелания к заказу..."></textarea></div>
      <div class="field"><label>Промокод</label>
<div style="display:flex;gap:8px">
<input type="text" id="fpromo" placeholder="Если есть промокод" autocomplete="off" style="flex:1" oninput="this.value=this.value.toUpperCase()">
<button type="button" class="geo-btn" onclick="applyPromo()">Применить</button>
</div>
<div id="promo-msg" style="font-size:12px;margin-top:5px"></div>
</div>
      <div class="field"><label>Способ оплаты</label><div id="pay-methods"></div></div>
    <button class="order-btn" onclick="sendOrderViaBot(this)"><span>Оформить доставку</span><span style="font-size:22px">💬</span></button>
  </div>`;
  document.getElementById('sheet-body').innerHTML = html + totalHtml + formHtml;
  setTimeout(()=>{
   ['fphone','fname','faddr','fcomment','fbday'].forEach(id=>{
     const el=document.getElementById(id);
     if(!el) return;
     el.value=sessionStorage.getItem('chechil_'+id)||'';
     el.oninput=()=>{ if(id==='fbday') el.value=maskBday(el.value); sessionStorage.setItem('chechil_'+id,el.value); if(id==='fphone') onPhoneInput(); };
   });
   renderPayMethods();
   // промокод восстанавливаем и пере-применяем
   const fp=document.getElementById('fpromo');
   if(fp){ fp.value=sessionStorage.getItem('chechil_fpromo')||''; if(fp.value) applyPromo(true); }
   // если телефон уже сохранён — разблокировать поля и подтянуть профиль/бонусы
   const ph=(document.getElementById('fphone')?.value||'').replace(/\D/g,'');
   if(ph.length===10) onPhoneInput();
  },0);
}



function toast(msg) {
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2000);
}

let _isProgrammaticScroll = false;
let _programmaticScrollTimer = null;

function scrollToSec(id, btn) {
  document.querySelectorAll('.cat-pill').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  _activeCatIndex = Array.prototype.indexOf.call(btn.parentElement.children, btn);
  const el = document.getElementById('sec-' + id);
  if (!el) return;
  // Блокируем scroll-listener на время программного скролла
  _isProgrammaticScroll = true;
  clearTimeout(_programmaticScrollTimer);
  _programmaticScrollTimer = setTimeout(() => { _isProgrammaticScroll = false; }, 900);
  // window.scrollTo не вызывает белую вспышку на iOS Safari в отличие от scrollIntoView
  const header = document.querySelector('.app-header');
  const headerH = header ? header.offsetHeight : 0;
  const top = el.getBoundingClientRect().top + window.scrollY - headerH - 4;
  window.scrollTo({ top: top, behavior: 'smooth' });
}

let _scrollTicking = false;
// Подсветка активной категории. Используем getBoundingClientRect (как в
// scrollToSec) — единая система координат, устойчива к подгрузке фото,
// которое меняет высоту секций. Выбираем последнюю секцию, чей верх прошёл
// линию-«щуп» под шапкой; на самом низу страницы — всегда последняя.
function _updateActiveCat() {
  const pills = document.querySelectorAll('.cat-pill');
  const secs = document.querySelectorAll('.menu-section');
  if (!pills.length || !secs.length) return;
  const headerH = (document.querySelector('.app-header') || {}).offsetHeight || 0;
  const probe = window.scrollY + headerH + 16;
  let idx = 0;
  for (let i = 0; i < secs.length; i++) {
    const top = secs[i].getBoundingClientRect().top + window.scrollY;
    if (top - 8 <= probe) idx = i; else break;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    idx = secs.length - 1; // докрутили до низа — последняя категория
  }
  idx = Math.min(idx, pills.length - 1);
  if (idx !== _activeCatIndex) {
    if (pills[_activeCatIndex]) pills[_activeCatIndex].classList.remove('active');
    if (pills[idx]) { pills[idx].classList.add('active'); pills[idx].scrollIntoView({ block: 'nearest', inline: 'center' }); }
    _activeCatIndex = idx;
  }
}
window.addEventListener('scroll', () => {
  if (_scrollTicking || _isProgrammaticScroll) return;
  _scrollTicking = true;
  requestAnimationFrame(() => { _updateActiveCat(); _scrollTicking = false; });
}, { passive: true });

// ===== PROMO DAYS =====
// JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu
// ===== CMS PROMOS (читаем из localStorage, сохранённого CMS-админкой) =====
(function() {
  try {
    const raw = localStorage.getItem('chechil_promos');
    if (!raw) return;
    const p = JSON.parse(raw);
    // Перезаписываем FREE_DELIVERY_MIN из CMS
    if (p.freeDelivery && typeof p.freeDelivery.minSum === 'number') {
      window._CMS_FREE_DELIVERY_MIN = p.freeDelivery.minSum;
      window._CMS_FREE_DELIVERY_ENABLED = p.freeDelivery.enabled !== false;
    }
    // Сохраняем настройки happy hours
    if (p.happyHours) window._CMS_HH = p.happyHours;
    // Сохраняем ежедневные акции
    if (Array.isArray(p.daily)) window._CMS_DAILY = p.daily;
    // Скидки на конкретные товары
    if (Array.isArray(p.itemDeals)) buildItemDeals(p.itemDeals);
    // Кастомные баннеры
    if (Array.isArray(p.banners)) window._CMS_BANNERS = p.banners;
    // Правила совмещения акций
    if (p.rules && typeof p.rules === 'object') window._CMS_RULES = p.rules;
  } catch(e) {}
})();

// Применяем FREE_DELIVERY_MIN из CMS если есть
if (typeof window._CMS_FREE_DELIVERY_MIN === 'number') {
  FREE_DELIVERY_MIN = window._CMS_FREE_DELIVERY_ENABLED ? window._CMS_FREE_DELIVERY_MIN : Infinity;
}

// PROMOS для промо-полоски: сначала из CMS, затем хардкод
const _PROMOS_DEFAULT = {
  1: { icon:'🥃', name:'Крепкий понедельник', desc:'Спеццены на крепкий алкоголь' },
  2: { icon:'🍺', name:'Пивной вторник',      desc:'Пиво за полцены!',             badge:'−50%' },
  3: { icon:'🍹', name:'Коктейльная среда',   desc:'Спеццены на коктейли' },
  4: { icon:'🍷', name:'Винный четверг',      desc:'Спеццены на вино' },
};
let PROMOS = (function() {
  if (!window._CMS_DAILY || !window._CMS_DAILY.length) return _PROMOS_DEFAULT;
  const map = {};
  window._CMS_DAILY.forEach(d => { map[d.day] = { icon: d.icon, name: d.name, desc: d.desc, badge: d.badge }; });
  return map;
})();

// Применяет блок акций из menu.json (или localStorage) ко всем производным
// настройкам: счастливые часы, бесплатная доставка, акции дня. Вызывается
// и при загрузке menu.json — тогда настройки видят все посетители сайта.
function applyCmsPromos(p) {
  if (!p || typeof p !== 'object') return;
  // Бесплатная доставка: наличие (enabled) + условие (минимальная сумма)
  if (p.freeDelivery && typeof p.freeDelivery.minSum === 'number') {
    window._CMS_FREE_DELIVERY_MIN = p.freeDelivery.minSum;
    window._CMS_FREE_DELIVERY_ENABLED = p.freeDelivery.enabled !== false;
    FREE_DELIVERY_MIN = window._CMS_FREE_DELIVERY_ENABLED ? window._CMS_FREE_DELIVERY_MIN : Infinity;
  }
  // Счастливые часы: наличие (enabled) + процент (discount) + условие (from/to)
  if (p.happyHours) window._CMS_HH = p.happyHours;
  // Акции дня: полный список (добавление/удаление/правки приходят отсюда)
  if (Array.isArray(p.daily)) {
    window._CMS_DAILY = p.daily;
    const map = {};
    p.daily.forEach(d => { if (d && d.day != null) map[d.day] = { icon: d.icon, name: d.name, desc: d.desc, badge: d.badge }; });
    PROMOS = map;
    if (typeof todayDay !== 'undefined') todayPromo = PROMOS[todayDay];
  }
  // Скидки на конкретные товары (блюдо/напиток): день -1 = каждый день
  if (Array.isArray(p.itemDeals)) buildItemDeals(p.itemDeals);
  // Кастомные баннеры (текст/фото) — показываются вверху меню/доставки
  if (Array.isArray(p.banners)) window._CMS_BANNERS = p.banners;
  // Правила совмещения акций
  if (p.rules && typeof p.rules === 'object') window._CMS_RULES = p.rules;
}

// Читает правило из CMS с дефолтом true (всё включено по умолчанию)
function _rule(name) {
  return !(window._CMS_RULES && window._CMS_RULES[name] === false);
}

// На какой странице мы сейчас — баннеры можно таргетировать отдельно
const CURRENT_PAGE = /delivery/i.test(location.pathname) ? 'delivery' : 'menu';
// HTML кастомных баннеров для текущей страницы (вставляется вверху меню)
function renderCmsBanners() {
  const list = window._CMS_BANNERS;
  if (!Array.isArray(list) || !list.length) return '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const items = list.filter(b => b && b.enabled !== false && (!Array.isArray(b.pages) || b.pages.includes(CURRENT_PAGE)));
  if (!items.length) return '';
  const buildOne = b => {
    let inner;
    if (b.type === 'image' && b.image) {
      inner = `<div class="cms-banner image"><img src="${esc(b.image)}" alt="${esc(b.title || 'Акция')}" loading="lazy"></div>`;
    } else {
      const icon = b.icon ? `<span class="cb-icon">${esc(b.icon)}</span>` : '';
      const sub = b.subtitle ? `<div class="cb-sub">${esc(b.subtitle)}</div>` : '';
      const badge = b.badge ? `<div class="cb-badge">${esc(b.badge)}</div>` : '';
      inner = `<div class="cms-banner text">${icon}<div class="cb-body"><div class="cb-title">${esc(b.title || '')}</div>${sub}</div>${badge}</div>`;
    }
    if (b.link) {
      const ext = /^https?:/i.test(b.link);
      return `<a href="${esc(b.link)}" class="cms-banner-link" style="display:block;text-decoration:none;color:inherit;cursor:pointer"${ext ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`;
    }
    return inner;
  };

  // Один баннер — обычный блок. Несколько — карусель (крутится слева направо).
  if (items.length === 1) return `<div class="cms-banners">${buildOne(items[0])}</div>`;
  const slides = items.map(b => `<div class="cms-slide">${buildOne(b)}</div>`).join('');
  const dots = items.map((_, i) => `<button type="button" class="cms-dot${i === 0 ? ' active' : ''}" data-i="${i}" aria-label="Баннер ${i + 1}"></button>`).join('');
  return `<div class="cms-carousel" id="cms-carousel"><div class="cms-viewport"><div class="cms-track" id="cms-track">${slides}</div></div><div class="cms-dots">${dots}</div></div>`;
}

let _cmsCarouselTimer = null;
function initCmsCarousel() {
  if (_cmsCarouselTimer) { clearInterval(_cmsCarouselTimer); _cmsCarouselTimer = null; }
  const track = document.getElementById('cms-track');
  if (!track) return;
  const n = track.children.length;
  if (n < 2) return;
  const dots = Array.prototype.slice.call(document.querySelectorAll('#cms-carousel .cms-dot'));
  let idx = 0;
  const go = i => {
    idx = (i % n + n) % n;
    track.style.transform = 'translateX(-' + (idx * 100) + '%)';
    dots.forEach((d, j) => d.classList.toggle('active', j === idx));
  };
  const start = () => { _cmsCarouselTimer = setInterval(() => go(idx + 1), 4500); };
  const stop = () => { if (_cmsCarouselTimer) { clearInterval(_cmsCarouselTimer); _cmsCarouselTimer = null; } };
  start();
  dots.forEach((d, j) => d.addEventListener('click', () => { go(j); stop(); start(); }));
  // свайп пальцем
  let sx = null;
  track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; stop(); }, { passive: true });
  track.addEventListener('touchend', e => {
    if (sx != null) { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); }
    sx = null; start();
  }, { passive: true });
}

// Строит индексы скидок: по id товара и по id категории.
function buildItemDeals(deals) {
  window._ITEM_DEALS = deals;
  const im = {}, cm = {};
  deals.forEach(d => {
    if (!d || d.enabled === false) return;
    if (d.scope === 'category' && d.catId != null) {
      (cm[d.catId] = cm[d.catId] || []).push(d);
    } else if (d.itemId != null) {
      (im[d.itemId] = im[d.itemId] || []).push(d);
    }
  });
  window._ITEM_DEALS_MAP = im;
  window._CAT_DEALS_MAP = cm;
}
// Карта «товар → категория» — нужна, чтобы применять скидки на категорию.
function rebuildItemCatMap() {
  const m = {};
  try {
    (MENU || []).forEach(c => c.items.forEach(it => { m[it.id] = c.id; }));
    (typeof BAR_MENU !== 'undefined' ? BAR_MENU : []).forEach(c => c.items.forEach(it => { m[it.id] = c.id; }));
  } catch (e) {}
  window._ITEM_CAT_MAP = m;
}
function _dealActiveToday(d) { return d.day === -1 || d.day == null || d.day === todayDay; }
// Возвращает активную сегодня скидку для товара (или null).
// Приоритет: персональная скидка на товар > скидка на его категорию.
function getActiveDeal(itemId) {
  const im = window._ITEM_DEALS_MAP;
  if (im && im[itemId]) {
    for (const d of im[itemId]) if (_dealActiveToday(d)) return d;
  }
  const cm = window._CAT_DEALS_MAP;
  if (cm) {
    if (!window._ITEM_CAT_MAP) rebuildItemCatMap();
    const catId = window._ITEM_CAT_MAP[itemId];
    if (catId != null && cm[catId]) {
      for (const d of cm[catId]) if (_dealActiveToday(d)) return d;
    }
  }
  return null;
}
// Итоговая цена товара с учётом скидки: процент или фиксированная цена.
function dealPrice(it, deal) {
  if (!deal) return it.price;
  if (deal.type === 'price') return Math.max(0, Math.round(deal.value));
  return Math.round(it.price * (1 - (deal.value || 0) / 100));
}

// ===== HAPPY HOURS =====
function isHappyHour() {
  const cfg = window._CMS_HH;
  if (cfg && cfg.enabled === false) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  if (cfg && cfg.from && cfg.to) {
    const [fh, fm] = cfg.from.split(':').map(Number);
    const [th, tm] = cfg.to.split(':').map(Number);
    return cur >= fh * 60 + fm && cur < th * 60 + tm;
  }
  // Дефолт: 13:00–18:00
  return now.getHours() >= 13 && now.getHours() < 18;
}

function getHappyHourDiscount() {
  return (window._CMS_HH && window._CMS_HH.discount) ? window._CMS_HH.discount / 100 : 0.20;
}

// ===== CENTRAL PRICE LOGIC =====
// Правила:
// 1. Промокод → отключает ВСЕ скидки (цены базовые), только сумма промокода вычитается
// 2. Акционный барный товар в корзине → HH на кухню НЕ действует (акции не пересекаются)
// 3. Кухня в HappyHour (13-18) → −20%, только если в корзине нет акционных барных товаров
// 4. Бар в день акции → акционная цена, независимо от HappyHour
// 5. Персональная скидка (itemDeal) → приоритет над всем остальным
// 6. Бонусы → независимы, не влияют на скидки
// 7. Бесплатная доставка НЕ даётся если: промокод, или HH+кухня, или барная акция в корзине

function getItemPrice(it, isMainMenu) {
  // Персональная скидка на товар имеет приоритет над всем остальным
  const deal = getActiveDeal(it.id);
  if (deal) return dealPrice(it, deal);
  const hh = isHappyHour();
  if (isMainMenu) {
    // Кухня: HH даёт −20%; барная акция блокирует HH только если правило включено
    const hhBlocked = _rule('barPromoBlocksHH') && cartHasBarPromo();
    return (hh && !hhBlocked) ? Math.round(it.price * (1 - getHappyHourDiscount())) : it.price;
  } else {
    // Бар: только акция дня, HH не влияет
    return (it.saleDay === todayDay && it.salePrice) ? it.salePrice : it.price;
  }
}

function cartHasBarPromo() {
  // Есть ли в корзине хоть один барный товар по акции дня
  for (const idStr of Object.keys(cart)) {
    const id = +idStr;
    for (const cat of BAR_MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it && it.saleDay === todayDay && it.salePrice) return true;
    }
  }
  return false;
}

function cartHasKitchenItems() {
  for (const idStr of Object.keys(cart)) {
    const id = +idStr;
    for (const cat of MENU) {
      if (cat.items.find(i => i.id === id)) return true;
    }
  }
  return false;
}

function isFreeDeliveryAvailable(cartTotal) {
  if (hasAppliedPromo()) return false;
  if (_rule('hhBlocksFreeDelivery') && isHappyHour() && cartHasKitchenItems()) return false;
  if (_rule('barPromoBlocksFreeDelivery') && cartHasBarPromo()) return false;
  return cartTotal >= FREE_DELIVERY_MIN;
}

function shouldShowFreeDeliveryProgress() {
  if (hasAppliedPromo()) return false;
  if (_rule('hhBlocksFreeDelivery') && isHappyHour() && cartHasKitchenItems()) return false;
  if (_rule('barPromoBlocksFreeDelivery') && cartHasBarPromo()) return false;
  return true;
}
// ===== END CENTRAL PRICE LOGIC =====

function initHappyHoursBanner() {
  const banner = document.getElementById('happy-hours-banner');
  if (!banner) return;
  if (isHappyHour()) {
    banner.classList.add('active');
  } else {
    banner.classList.remove('active');
  }
}
// ===== END HAPPY HOURS =====

const BAR_MENU_DEFAULT = [
  { id:"razliv", name:"Пиво разливное", emoji:"🍺", promoDay:2, items:[
    { id:620, name:"Чегулевское 0.4л", volume:"0.4 л", price:694, saleDay:2, salePrice:450 },
    { id:621, name:"Жатецкий Гусь 0.3л", desc:"Лёгкое, светлое", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:622, name:"Жатецкий Гусь 0.5л", desc:"Лёгкое, светлое", volume:"0.5 л", price:1194, saleDay:2, salePrice:700 },
    { id:623, name:"Bavaria 0.3л", volume:"0.3 л", price:1094, saleDay:2, salePrice:550 },
    { id:624, name:"Bavaria 0.5л", volume:"0.5 л", price:1794, saleDay:2, salePrice:1100 },
    { id:625, name:"Bremen 0.3л", volume:"0.3 л", price:694, saleDay:2, salePrice:350 },
    { id:626, name:"Bremen 0.5л", volume:"0.5 л", price:1094, saleDay:2, salePrice:700 },
    { id:627, name:"Немецкое 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:628, name:"Немецкое 0.5л", volume:"0.5 л", price:1194, saleDay:2, salePrice:800 },
    { id:629, name:"Carlsberg 0.3л", volume:"0.3 л", price:1194, saleDay:2, salePrice:600 },
    { id:630, name:"Carlsberg 0.5л", volume:"0.5 л", price:1794, saleDay:2, salePrice:1400 },
    { id:631, name:"Kronenbourg 0.3л", volume:"0.3 л", price:1294, saleDay:2, salePrice:650 },
    { id:632, name:"Kronenbourg 0.5л", volume:"0.5 л", price:1994, saleDay:2, salePrice:1300 },
    { id:633, name:"Козел Тёмное 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:634, name:"Козел Тёмное 0.5л", volume:"0.5 л", price:1294, saleDay:2, salePrice:800 },
    { id:635, name:"Жигули Барное 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:636, name:"Жигули Барное 0.5л", volume:"0.5 л", price:1294, saleDay:2, salePrice:800 },
    { id:637, name:"Krusovice 0.3л", volume:"0.3 л", price:1094, saleDay:2, salePrice:550 },
    { id:638, name:"Krusovice 0.5л", volume:"0.5 л", price:1894, saleDay:2, salePrice:1200 },
    { id:639, name:"Чегулевское 1.6л", volume:"1.6 л", price:2294, saleDay:2, salePrice:1147 },
    { id:640, name:"Жатецкий Гусь 1.6л", volume:"1.6 л", price:3494, saleDay:2, salePrice:1747 },
    { id:641, name:"Bavaria 1.6л", volume:"1.6 л", price:5294, saleDay:2, salePrice:2647 },
    { id:642, name:"Чегулевское 3л", desc:"Башня", volume:"3 л", price:3994, saleDay:2, salePrice:1997 },
    { id:643, name:"Жатецкий Гусь 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:644, name:"Bavaria 3л", desc:"Башня", volume:"3 л", price:9494, saleDay:2, salePrice:4747 },
    { id:645, name:"Bremen 3л", desc:"Башня", volume:"3 л", price:5994, saleDay:2, salePrice:2997 },
    { id:646, name:"Немецкое 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:647, name:"Carlsberg 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
    { id:648, name:"Kronenbourg 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
    { id:649, name:"Козел Тёмное 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:650, name:"Жигули Барное 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:651, name:"Krusovice 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
  ]},
  { id:"fasov", name:"Пиво бутылочное", emoji:"🍾", promoDay:2, items:[
    { id:660, name:"Bud", volume:"0.44 л", price:1994, saleDay:2, salePrice:997 },
    { id:661, name:"Heineken", volume:"0.5 л", price:1994, saleDay:2, salePrice:997 },
    { id:662, name:"Miller", volume:"0.33 л", price:1694, saleDay:2, salePrice:847 },
    { id:663, name:"London Pride", volume:"0.5 л", price:3794, saleDay:2, salePrice:1897 },
    { id:664, name:"McCallums Stout 4.1%", volume:"0.44 л", price:3794, saleDay:2, salePrice:1897 },
    { id:665, name:"Prazacka Charm", desc:"Светлое, нефильтрованное", volume:"0.5 л", price:3394, saleDay:2, salePrice:1697 },
    { id:666, name:"Staropramen Non-Alcoholic", desc:"Безалкогольное", volume:"0.33 л", price:2594, saleDay:2, salePrice:1297 },
    { id:667, name:"Балтика 0", desc:"Светлое безалкогольное", volume:"0.45 л", price:1294, saleDay:2, salePrice:647 },
    { id:668, name:"Жатецкий Гусь 0", desc:"Безалкогольное", volume:"0.43 л", price:1294, saleDay:2, salePrice:647 },
  ]},
  { id:"viski", name:"Виски", emoji:"🥃", promoDay:1, items:[
    { id:700, name:"The Glenlivet 12 YO", volume:"50 мл", price:4994, saleDay:1, salePrice:4200 },
    { id:701, name:"The Glenlivet Founder's Reserve", volume:"50 мл", price:4294, saleDay:1, salePrice:3500 },
    { id:702, name:"Glenfiddich 12 YO", volume:"50 мл", price:4994, saleDay:1, salePrice:4200 },
    { id:703, name:"Chivas Regal 18 YO", volume:"50 мл", price:5694, saleDay:1, salePrice:5000 },
    { id:704, name:"Chivas Regal 15 YO", volume:"50 мл", price:4494, saleDay:1, salePrice:3800 },
    { id:705, name:"Chivas Regal 12 YO", volume:"50 мл", price:3494, saleDay:1, salePrice:2500 },
    { id:706, name:"Monkey Shoulder", volume:"50 мл", price:3594, saleDay:1, salePrice:3000 },
    { id:707, name:"Johnnie Walker Black Label 12 YO", volume:"50 мл", price:2994, saleDay:1, salePrice:2500 },
    { id:708, name:"Johnnie Walker Red Label", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:709, name:"Jack Daniels Old No.7", volume:"50 мл", price:2994, saleDay:1, salePrice:2300 },
    { id:710, name:"Jack Daniels Honey / Apple", volume:"50 мл", price:3094, saleDay:1, salePrice:2400 },
    { id:711, name:"Jameson Black Barrel", volume:"50 мл", price:3294, saleDay:1, salePrice:2600 },
    { id:712, name:"Jameson Crested", volume:"50 мл", price:3094, saleDay:1, salePrice:2300 },
    { id:713, name:"Jameson IPA Edition", volume:"50 мл", price:2794, saleDay:1, salePrice:2100 },
    { id:714, name:"Jameson Stout Edition", volume:"50 мл", price:2794, saleDay:1, salePrice:2100 },
    { id:715, name:"Jameson Orange", volume:"50 мл", price:2694, saleDay:1, salePrice:2000 },
    { id:716, name:"Jameson Cold Brew", volume:"50 мл", price:2694, saleDay:1, salePrice:2000 },
    { id:717, name:"Jameson Irish Whiskey", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:718, name:"Tullamore D.E.W Original", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:719, name:"Tullamore D.E.W Honey", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:720, name:"Kilbeggan", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:721, name:"Ballantines 7 YO", volume:"50 мл", price:2094, saleDay:1, salePrice:1600 },
    { id:722, name:"Ballantines Finest", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:723, name:"Dewars Caribbean / Japanese / Portuguese 8YO", volume:"50 мл", price:2094, saleDay:1, salePrice:1500 },
    { id:724, name:"Dewars White Label", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:725, name:"Jim Beam White", volume:"50 мл", price:2294, saleDay:1, salePrice:1700 },
    { id:726, name:"Jim Beam Black Cherry / Apple / Honey", volume:"50 мл", price:2394, saleDay:1, salePrice:1800 },
    { id:727, name:"Grants Triple Wood / Summer Orange", volume:"50 мл", price:1894, saleDay:1, salePrice:1400 },
    { id:728, name:"William Lawsons Spiced", volume:"50 мл", price:1594, saleDay:1, salePrice:1000 },
    { id:729, name:"William Lawsons", volume:"50 мл", price:1394, saleDay:1, salePrice:1000 },
    { id:730, name:"McClain", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:731, name:"Clan McGregor", volume:"50 мл", price:1494, saleDay:1, salePrice:1000 },
  ]},
  { id:"krepkoe", name:"Крепкие напитки", emoji:"🥃", promoDay:1, items:[
    { id:740, name:"Jacques Senaux Green 70%", desc:"Абсент", volume:"50 мл", price:2794, saleDay:1, salePrice:2200 },
    { id:741, name:"Patron REPOSADO", desc:"Текила", volume:"50 мл", price:2994, saleDay:1, salePrice:2600 },
    { id:742, name:"Patron SILVER", desc:"Текила", volume:"50 мл", price:2794, saleDay:1, salePrice:2300 },
    { id:743, name:"San Jose Gold", desc:"Текила", volume:"50 мл", price:2194, saleDay:1, salePrice:1800 },
    { id:744, name:"San Jose Silver", desc:"Текила", volume:"50 мл", price:2194, saleDay:1, salePrice:1800 },
    { id:745, name:"Olmeca Gold", desc:"Текила", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:746, name:"Olmeca Silver", desc:"Текила", volume:"50 мл", price:1894, saleDay:1, salePrice:1400 },
    { id:747, name:"Havana Club 7YO", desc:"Ром", volume:"50 мл", price:2494, saleDay:1, salePrice:1800 },
    { id:748, name:"Havana Club 3YO", desc:"Ром", volume:"50 мл", price:1394, saleDay:1, salePrice:1100 },
    { id:749, name:"Havana Club Cuban Spiced", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:750, name:"Havana Club Especial", desc:"Ром", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:751, name:"Captain Morgan Dark", desc:"Ром", volume:"50 мл", price:1894, saleDay:1, salePrice:1500 },
    { id:752, name:"Captain Morgan White", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:753, name:"Captain Morgan Spiced Gold", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:754, name:"Bacardi Reserva 8YO", desc:"Ром", volume:"50 мл", price:2094, saleDay:1, salePrice:1600 },
    { id:755, name:"Bacardi Carta Blanco / Carta Negra / Spiced", desc:"Ром", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:756, name:"Bacardi Oakheart", desc:"Ром", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:757, name:"Monkey 47", desc:"Джин", volume:"50 мл", price:4594, saleDay:1, salePrice:4000 },
    { id:758, name:"Bombay", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:759, name:"Gordons Premium Pink", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:760, name:"Gordons London Dry Gin", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:761, name:"Beefeater", desc:"Джин", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:762, name:"Beefeater Pink / Strawberry / Blood Orange", desc:"Джин", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:763, name:"Martell VS GB", desc:"Коньяк", volume:"50 мл", price:3494, saleDay:1, salePrice:2800 },
    { id:764, name:"Арарат Akhtamar 10 YO", desc:"Бренди", volume:"50 мл", price:2894, saleDay:1, salePrice:2400 },
    { id:765, name:"Арарат Ани 7 YO", desc:"Бренди", volume:"50 мл", price:2494, saleDay:1, salePrice:2000 },
    { id:766, name:"Арарат Apricot / Cherry / Coffee", desc:"Бренди", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:767, name:"Арарат *****", desc:"Бренди", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:768, name:"Legend of Armenia 5 YO", desc:"Бренди", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:769, name:"Казахстан Global Wine *****", desc:"Бренди", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:770, name:"Казахстан Global Wine ***", desc:"Бренди", volume:"50 мл", price:1094, saleDay:1, salePrice:800 },
  ]},
  { id:"vodka", name:"Водка", emoji:"🥃", promoDay:1, items:[
    { id:780, name:"Reyka", volume:"50 мл", price:2894, saleDay:1, salePrice:2315 },
    { id:781, name:"Absolut Elyx", volume:"50 мл", price:2794, saleDay:1, salePrice:2235 },
    { id:782, name:"Grey Goose", volume:"50 мл", price:2594, saleDay:1, salePrice:2075 },
    { id:783, name:"Tito's Handmade", volume:"50 мл", price:2794, saleDay:1, salePrice:2235 },
    { id:784, name:"Smirnoff No.21", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:785, name:"Finlandia", volume:"50 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:786, name:"Absolut ассорти", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:787, name:"Absolut Blue", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:788, name:"Русский Стандарт Оригинал", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:789, name:"Nemiroff De Luxe", volume:"50 мл", price:1694, saleDay:1, salePrice:1355 },
    { id:790, name:"Nemiroff Delicat", volume:"50 мл", price:1394, saleDay:1, salePrice:1115 },
    { id:791, name:"Tchaikovsky", volume:"50 мл", price:1494, saleDay:1, salePrice:1195 },
    { id:792, name:"Godunoff Black Edition", volume:"50 мл", price:1194, saleDay:1, salePrice:955 },
    { id:793, name:"Godunoff Platinum", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:794, name:"Kyzylzhar Legend of Kazakhstan", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:795, name:"Romanov", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:796, name:"Бульбаш", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:797, name:"Зелёная Марка", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:798, name:"Талка", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:799, name:"Morosha Sinevir", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:800, name:"Хортица", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:801, name:"Серебрянка", volume:"50 мл", price:994, saleDay:1, salePrice:795 },
    { id:802, name:"Qazaq Aragy", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:803, name:"Khan The Conqueror Legend", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
  ]},
  { id:"likery", name:"Ликёры & Вермуты", emoji:"🍸", promoDay:1, items:[
    { id:810, name:"Jagermeister Ice Cold Shot -18", volume:"50 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:811, name:"Martini Fiero", volume:"100 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:812, name:"Martini Bianco / Rosso / Extra Dry", volume:"100 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:813, name:"Martini Reserva Bitter", volume:"100 мл", price:2294, saleDay:1, salePrice:1835 },
    { id:814, name:"Kahlua", volume:"50 мл", price:2394, saleDay:1, salePrice:1915 },
    { id:815, name:"Baileys Irish Cream", volume:"50 мл", price:2494, saleDay:1, salePrice:1995 },
  ]},
  { id:"kokteyli", name:"Коктейли", emoji:"🍹", promoDay:3, items:[
    { id:820, name:"CHE SHOT (6 шотов)", price:3494, saleDay:3, salePrice:3000 },
    { id:821, name:"Long Island Electric", price:3494, saleDay:3, salePrice:3000 },
    { id:822, name:"Long Island Iced Tea", price:3494, saleDay:3, salePrice:3000 },
    { id:823, name:"Negroni", price:3494, saleDay:3, salePrice:3000 },
    { id:824, name:"Tequila Sunrise", price:3494, saleDay:3, salePrice:3000 },
    { id:825, name:"Aperol Spritz", price:3494, saleDay:3, salePrice:3000 },
    { id:826, name:"Margarita", price:3294, saleDay:3, salePrice:2800 },
    { id:827, name:"B-53", price:3194, saleDay:3, salePrice:2600 },
    { id:828, name:"B-52", price:2994, saleDay:3, salePrice:2400 },
    { id:829, name:"Hiroshima", price:2994, saleDay:3, salePrice:2400 },
    { id:830, name:"Chilling Touch", price:2794, saleDay:3, salePrice:2200 },
    { id:831, name:"Piña Colada", price:2694, saleDay:3, salePrice:2200 },
    { id:832, name:"Mojito", price:2594, saleDay:3, salePrice:2000 },
    { id:833, name:"Белый Русский", price:2594, saleDay:3, salePrice:2000 },
    { id:834, name:"Чёрный Русский", price:2594, saleDay:3, salePrice:2000 },
    { id:835, name:"Куба Либре", price:2494, saleDay:3, salePrice:2000 },
    { id:836, name:"Голубая Лагуна", price:2294, saleDay:3, salePrice:2000 },
    { id:837, name:"Джин-тоник", price:2894, saleDay:3, salePrice:2200 },
    { id:838, name:"Мохито б/а", desc:"Безалкогольный", volume:"300 мл", price:1494, saleDay:3, salePrice:1195 },
    { id:839, name:"Клубника-Лайм б/а", desc:"Безалкогольный", volume:"300 мл", price:1794, saleDay:3, salePrice:1435 },
    { id:840, name:"Мандарин б/а", desc:"Безалкогольный", volume:"300 мл", price:1694, saleDay:3, salePrice:1355 },
    { id:841, name:"Лимонад Мохито", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:842, name:"Лимонад Ягодный", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:843, name:"Лимонад Цитрусовый", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:844, name:"Лимонад Киви-ананас", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:845, name:"Лимонад Клубника-маракуйя", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:846, name:"Лимонад Блю Кюрасао", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:847, name:"Молочный коктейль Клубничный", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:848, name:"Молочный коктейль Банановый", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:849, name:"Молочный коктейль Шоколадный", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:850, name:"Морс Шиповник / Смородина / Облепиха", volume:"400 мл", price:2294, saleDay:3, salePrice:1835 },
  ]},
  { id:"igristye", name:"Игристые вина", emoji:"🥂", promoDay:4, items:[
    { id:860, name:"Gancia Asti DOCG", desc:"Италия, сладкое", volume:"0.75 л", price:19994, saleDay:4, salePrice:16000 },
    { id:861, name:"Serena Prosseco Extra Dry", desc:"Финляндия, сухое", volume:"0.75 л", price:19994, saleDay:4, salePrice:16000 },
    { id:862, name:"Serena Gran Cuvee 1881", desc:"Финляндия, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:863, name:"Martini Asti D.O.C", desc:"Италия, сладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:864, name:"Martini Prosseco D.O.C", desc:"Италия, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:865, name:"Villa Cardini Lambrusco", desc:"Италия, сладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:866, name:"Lambrusco Del Emilia", desc:"Италия, красное/белое/розовое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:867, name:"Nua Spumante Moscato", desc:"Италия, сладкое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:868, name:"Fiorelli Bianco / Spritz", desc:"Италия, сладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:8000 },
  ]},
  { id:"belvino", name:"Белые вина", emoji:"🍷", promoDay:4, items:[
    { id:870, name:"Sun Gate Chardonnay", desc:"США, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:871, name:"Loire Properites 360 Sauvignon Blanc", desc:"Франция, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:872, name:"Le Sweet Filou", desc:"Франция, полусладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:873, name:"El Chivo Sauvignon Blanc", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:874, name:"Just Pinot Grigio", desc:"Испания, сухое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:875, name:"El Sanches Blanco", desc:"Испания, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:876, name:"Piccola Nostra", desc:"Италия, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
  ]},
  { id:"krasvino", name:"Красные вина", emoji:"🍷", promoDay:4, items:[
    { id:880, name:"Sun Gate Zinfandel", desc:"США, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:881, name:"Le Sweet Filou", desc:"Франция, полусладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:882, name:"El Chivo Merlot", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:883, name:"El Chivo Cabernet Sauvignon", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:884, name:"Just Cabernet Sauvignon", desc:"Испания, сухое", volume:"0.75 л", price:12994, saleDay:4, salePrice:11000 },
    { id:885, name:"El Sanches Tinto", desc:"Испания, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:886, name:"Piccola Nostra", desc:"Италия, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:887, name:"Киндзмараули", desc:"Грузия, красное полусладкое", volume:"0.75 л", price:15994, saleDay:4, salePrice:13000 },
    { id:888, name:"Цинандали", desc:"Грузия, белое полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:889, name:"Алазанская долина", desc:"Грузия, красное полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:890, name:"Алазанская долина белое", desc:"Грузия, белое полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:891, name:"Just Pinot Grigio Rose", desc:"Испания, сухое розовое", volume:"0.75 л", price:12994, saleDay:4, salePrice:11000 },
    { id:892, name:"Castillo Lagomar", desc:"Красное / белое по бокалу", volume:"150 мл", price:1694, saleDay:4, salePrice:1355 },
    { id:893, name:"Домашнее вино", desc:"Красное / белое по бокалу", volume:"150 мл", price:1294, saleDay:4, salePrice:1035 },
  ]},
  { id:"kafe", name:"Кофе & Чай", emoji:"☕", promoDay:null, items:[
    { id:900, name:"Американо", volume:"210 мл", price:794 },
    { id:901, name:"Эспрессо", volume:"20 мл", price:794 },
    { id:902, name:"Капучино", volume:"330 мл", price:1294 },
    { id:903, name:"Латте", volume:"330 мл", price:1294 },
    { id:910, name:"Ташкентский чай", desc:"Чёрный чай с травами и специями", volume:"500 мл", price:1694 },
    { id:911, name:"Марокканский чай", desc:"Мятный чай", volume:"500 мл", price:1694 },
    { id:912, name:"Облепиха с мандарином", volume:"500 мл", price:1694 },
    { id:913, name:"Чай киви-лайм", volume:"500 мл", price:1694 },
    { id:914, name:"Имбирный с лимоном", volume:"500 мл", price:1694 },
    { id:915, name:"Клубника-смородина", volume:"500 мл", price:1694 },
    { id:916, name:"Чёрный чай", volume:"500 мл", price:1094 },
    { id:917, name:"Зелёный чай", volume:"500 мл", price:1094 },
  ]},
  { id:"bezalko", name:"Безалкогольные", emoji:"🧃", promoDay:null, items:[
    { id:950, name:"Coca Cola / Sprite / Fanta", volume:"1 л", price:1194 },
    { id:951, name:"Coca Cola / Sprite бутылка", volume:"0.25 л", price:794 },
    { id:952, name:"Bon Aqua", volume:"1 л", price:794 },
    { id:953, name:"Schweppes банка", volume:"0.44 л", price:1094 },
    { id:954, name:"Gorilla энергетик", volume:"0.25 л", price:1294 },
    { id:955, name:"Nabeghlavi минеральная", volume:"0.5 л", price:1694 },
    { id:956, name:"Tassay питьевая", volume:"0.5 л", price:1794 },
    { id:957, name:"Соки Piko", desc:"Яблоко / Апельсин / Томат / Вишня / Ананас", volume:"1 л", price:1694 },
  ]},
];

// === CMS INTEGRATION (part 2 of 2) ===
// Применяем барное меню из CMS, если оно есть
let BAR_MENU = window._menuJsonBar || _cms.bar || BAR_MENU_DEFAULT;
// === END CMS INTEGRATION ===

// ===== TODAY'S PROMO =====
let todayDay = new Date().getDay(); // 0=Sun,1=Mon,2=Tue,3=Wed,4=Thu
let todayPromo = PROMOS[todayDay];

function initPromoStrip() {
  const strip = document.getElementById('promo-strip');
  if (!strip) return;
  if (!todayPromo) { strip.classList.add('hidden'); return; }
  strip.classList.remove('hidden');
  document.getElementById('aps-icon').textContent = todayPromo.icon || '🔥';
  document.getElementById('aps-text').textContent = todayPromo.name + ' — ' + todayPromo.desc;
}

function scrollToBar() {
  let targetId = '';

  switch (todayDay) {
    case 1:
      targetId = 'sec-krepkoe';
      break;
    case 2:
      targetId = 'sec-razliv';
      break;
    case 3:
      targetId = 'sec-kokteyli';
      break;
    case 4:
      targetId = 'sec-igristye';
      break;
    default:
      targetId = 'sec-krepkoe';
  }

  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({ behavior: USE_LIGHT_IOS_MODE ? 'auto' : 'smooth', block: 'start' });
  }
}

// ===== BAR CARD =====
function barCard(it) {
  const deal = getActiveDeal(it.id);
  const dealSale = deal ? dealPrice(it, deal) : null;
  const onSale = dealSale != null || (it.saleDay === todayDay && it.salePrice);
  const salePrice = dealSale != null ? dealSale : it.salePrice;
  const saleTag = dealSale != null ? (deal.label || ('−' + Math.round((1 - dealSale / it.price) * 100) + '%')) : 'СКИДКА';
  const emoji = it.emoji || '🍹';
  const imgUrl = (it.img && it.img.trim()) ? it.img.trim() : IMGS[it.id];
  const safeName = it.name.replace(/'/g, "&#39;");
  const fallbackIcon = it.volume && it.volume.includes('л') && parseFloat(it.volume) >= 0.5 ? '🍾' : emoji;
  const imgHtml = buildMenuImg(imgUrl, safeName, it.id);

  const priceHtml = onSale
    ? `<div>
        <span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span>
        <span class="price-sale">${salePrice.toLocaleString('ru-RU')} ₸ <span class="sale-fire">🔥</span></span>
        ${it.volume ? `<div class="card-wt">${it.volume}</div>` : ''}
      </div>`
    : `<div>
        <div class="card-price">${it.price.toLocaleString('ru-RU')}<span>₸</span></div>
        ${it.volume ? `<div class="card-wt">${it.volume}</div>` : ''}
      </div>`;

  const inCart = cart[it.id] || 0;
  const btn = inCart > 0
    ? `<div class="qty-ctrl" id="qc-${it.id}"><button onclick="chg(${it.id},-1,event)">−</button><span id="qn-${it.id}">${inCart}</span><button onclick="chg(${it.id},1,event)">+</button></div>`
    : `<button class="add-btn" id="ab-${it.id}" onclick="add(${it.id},event)">+</button>`;
  
  return `<div class="menu-card" id="card-${it.id}" data-sku="b:${it.id}" style="position:relative">
    ${onSale ? `<div class="sale-tag">${saleTag}</div>` : ''}
    <div class="card-img" style="background:#1a1a1a;font-size:38px;display:flex;align-items:center;justify-content:center;color:#fecc00">
      ${imgHtml}<span class="fallback" style="display:${imgUrl?'none':'flex'}">${fallbackIcon}</span>
    </div>
    <div class="card-body">
      <div>
        <div class="card-name">${it.name}</div>
        ${it.desc ? `<div class="card-desc">${it.desc}</div>` : ''}
      </div>
      <div class="card-bottom">
        ${priceHtml}
        ${btn}
      </div>
    </div>
  </div>`;
}


// Сводка заказа (для уведомления в отслеживающий бот)
function buildOrderLines() {
  const fname = document.getElementById('fname')?.value?.trim();
  const fphone = document.getElementById('fphone')?.value?.trim();
  const faddr = document.getElementById('faddr')?.value?.trim();
  const ftable = document.getElementById('ftable')?.value?.trim();
  const fcomment = document.getElementById('fcomment')?.value?.trim();
  const fbdayVal = document.getElementById('fbday')?.value?.trim();
  const payLabels = { gold: 'Kaspi Gold', red: 'Kaspi Red (рассрочка)', card: 'Картой онлайн' };
  const payLabel = payLabels[window._payMethod] || window._payMethod || 'Kaspi Gold';
  let lines = ['🌟 *ЗАКАЗ CHECHIL*\n'];
  lines.push('📋 *Тип:* Доставка');
  if (fname) lines.push(`👤 *Имя:* ${fname}`);
  if (fphone) lines.push(`📱 *Телефон:* +7${fphone.replace(/\D/g,'')}`);
  if (fbdayVal) lines.push(`🎂 *Дата рождения:* ${fbdayVal}`);
  lines.push(`💳 *Оплата:* ${payLabel}`);
  if (faddr) lines.push(`📍 *Адрес:* ${faddr}`);
  if (ftable) lines.push(`🪑 *Стол:* ${ftable}`);
  const hhOrder = isHappyHour();
  const hasBarPromo = cartHasBarPromo();
  const promoApplied = hasAppliedPromo();
  if (promoApplied) lines.push(`🎟 *Промокод ${window._promo.code}: −${window._promo.discount.toLocaleString('ru-RU')} ₸*`);
  else {
    if (hasBarPromo) lines.push('🔥 *В заказе акционный товар бара*');
    else if (hhOrder) lines.push(`⚡ *Счастливые часы: скидка ${Math.round(getHappyHourDiscount()*100)}% на основное меню*`);
  }
  // Доставка
  const orderTotal = Object.entries(cart).reduce((sum, [idStr, q]) => {
    const id = +idStr;
    let it = null; let isMain = false;
    for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) { isMain = true; break; } }
    if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
    return it ? sum + (promoApplied ? it.price : getItemPrice(it, isMain)) * q : sum;
  }, 0);
  if (promoApplied || hhOrder || hasBarPromo) {
    lines.push('🚗 *Доставка:* уточнит менеджер');
  } else if (orderTotal >= FREE_DELIVERY_MIN) {
    lines.push('🚗 *Доставка: БЕСПЛАТНО* 🎉');
  }
  lines.push('\n🍽️ *Состав заказа:*');
  let t = 0;
  for (const [idStr, q] of Object.entries(cart)) {
    const id = +idStr; let it = null; let isMain = false;
    for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) { isMain = true; break; } }
    if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
    if (!it) continue;
    const p = promoApplied ? it.price : getItemPrice(it, isMain);
    const sub = p * q; t += sub;
    const saleMark = promoApplied ? '' : (getActiveDeal(it.id) ? ' 🔥' : ((isMain && hhOrder && !hasBarPromo) ? ' ⚡' : ((!isMain && it.saleDay === todayDay && it.salePrice) ? ' 🔥' : '')));
    lines.push(`• ${it.name}${it.volume ? ' (' + it.volume + ')' : ''} × ${q} = ${sub.toLocaleString('ru-RU')} ₸${saleMark}`);
  }
  if (promoApplied) lines.push(`\n💰 *Итого без промокода: ${t.toLocaleString('ru-RU')} ₸*`);
  if (promoApplied) lines.push(`🎟 *Промокод: −${window._promo.discount.toLocaleString('ru-RU')} ₸*`);
  lines.push(`\n💰 *Итого: ${Math.max(0, t - (promoApplied ? window._promo.discount : 0)).toLocaleString('ru-RU')} ₸*`);
  if (fcomment) lines.push(`\n💬 *Комментарий:* ${fcomment}`);
  return lines;
}

// Уведомление в отслеживающий бот — чтобы владелец видел все заказы с сайта
function notifyTrackingBot(lines) {
  const TG_TOKEN = '8881119666:AAHOLdxrJ5lnggZvepSrGb2_6wYk4hOqNyM';
  const TG_CHAT  = '845239408';
  const tgText   = lines.join('\n').replace(/\*/g, ''); // убираем markdown
  return fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT, text: tgText, parse_mode: 'HTML' })
  }).catch(() => {}); // тихая ошибка — заказ всё равно уйдёт в ИИ-бота
}

// sku позиции для бота: k:<id> — кухня, b:<id> — бар
function cartSkuFor(id) {
  for (const cat of MENU) if (cat.items.find(i => i.id === id)) return 'k:' + id;
  for (const cat of BAR_MENU) if (cat.items.find(i => i.id === id)) return 'b:' + id;
  return null;
}

// Оформление заказа: уведомление в отслеживающий бот + передача в ИИ-бота
// ===== СТОП-ЛИСТ НА САЙТЕ =====
window._stops = new Set();

async function applyStops() {
  try {
    const r = await fetch('/.netlify/functions/stops-public', { cache: 'no-store' });
    if (!r.ok) return;
    const data = await r.json();
    window._stops = new Set(data.items || []);
    document.querySelectorAll('[data-sku]').forEach(function(cardEl) {
      const sku = cardEl.getAttribute('data-sku');
      if (window._stops.has(sku)) _dimCard(cardEl);
      else _undimCard(cardEl);
    });
  } catch(e) {}
}

function _dimCard(cardEl) {
  if (cardEl.querySelector('.stop-overlay')) return;
  const ov = document.createElement('div');
  ov.className = 'stop-overlay';
  ov.innerHTML = '<span>Нет<br>в наличии</span>';
  ov.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.58);border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;text-align:center;z-index:10;pointer-events:none;letter-spacing:.5px;';
  cardEl.style.position = 'relative';
  cardEl.appendChild(ov);
  const btn = cardEl.querySelector('.add-btn');
  if (btn) { btn.disabled = true; btn.style.opacity = '0.25'; btn.style.pointerEvents = 'none'; }
}

function _undimCard(cardEl) {
  const ov = cardEl.querySelector('.stop-overlay');
  if (ov) ov.remove();
  const btn = cardEl.querySelector('.add-btn');
  if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.style.pointerEvents = ''; }
}
// ===== END СТОП-ЛИСТ =====

// ===== БОНУСЫ В КОРЗИНЕ: телефон первым, автозаполнение, баннер баллов =====
window._profile = null;
window._pointsToUse = 0;
let _lookupTimer = null, _lastLookupPhone = '';

window._verified = false; window._otpToken = null; window._verifiedPhone = '';

function setFieldsEnabled(on) {
  ['fname', 'faddr', 'fbday'].forEach(id => { const el = document.getElementById(id); if (el) el.disabled = !on; });
  if (on) {
    const nameEl = document.getElementById('fname'), addrEl = document.getElementById('faddr');
    if (nameEl && nameEl.placeholder.indexOf('Сначала') === 0) nameEl.placeholder = 'Ваше имя';
    if (addrEl && addrEl.placeholder.indexOf('Сначала') === 0) addrEl.placeholder = 'Улица, дом, квартира';
  }
}

// ── Дата рождения свободным вводом: маска ДД.ММ.ГГГГ ⇄ ISO YYYY-MM-DD ──
function maskBday(v) {
  const d = String(v || '').replace(/\D/g, '').slice(0, 8);
  let out = d.slice(0, 2);
  if (d.length > 2) out += '.' + d.slice(2, 4);
  if (d.length > 4) out += '.' + d.slice(4, 8);
  return out;
}
function bdayToISO(s) { // "ДД.ММ.ГГГГ" → "YYYY-MM-DD" (или '' если некорректно)
  const d = String(s || '').replace(/\D/g, '');
  if (d.length !== 8) return '';
  const dd = d.slice(0, 2), mm = d.slice(2, 4), yyyy = d.slice(4, 8);
  const day = +dd, mon = +mm, yr = +yyyy;
  if (mon < 1 || mon > 12 || day < 1 || day > 31 || yr < 1900 || yr > 2100) return '';
  return `${yyyy}-${mm}-${dd}`;
}
function isoToBday(iso) { // "YYYY-MM-DD" → "ДД.ММ.ГГГГ"
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}

function autofillProfile() {
  const data = window._profile || {};
  const nameEl = document.getElementById('fname'), addrEl = document.getElementById('faddr'), bdayEl = document.getElementById('fbday');
  if (data.name && nameEl && !nameEl.value) { nameEl.value = data.name; sessionStorage.setItem('chechil_fname', data.name); }
  if (data.address && addrEl && !addrEl.value) { addrEl.value = data.address; sessionStorage.setItem('chechil_faddr', data.address); }
  if (data.birthday && bdayEl && !bdayEl.value) { const b = isoToBday(data.birthday); bdayEl.value = b; sessionStorage.setItem('chechil_fbday', b); }
}

function onPhoneInput() {
  const phoneEl = document.getElementById('fphone');
  if (!phoneEl) return;
  const digits = phoneEl.value.replace(/\D/g, '');
  const valid = digits.length === 10 && digits[0] === '7';

  // Сменился номер → сбрасываем подтверждение
  if (digits !== window._verifiedPhone) { window._verified = false; window._otpToken = null; }

  if (!valid) {
    setFieldsEnabled(true);
    window._profile = null; window._pointsToUse = 0;
    renderOtpArea('hidden'); renderBonusBanner();
    return;
  }
  if (digits === _lastLookupPhone) return;
  _lastLookupPhone = digits;

  clearTimeout(_lookupTimer);
  renderOtpArea('loading'); // звёздочка загрузки, пока ищем номер в базе
  _lookupTimer = setTimeout(async () => {
    try {
      const r = await fetch('/.netlify/functions/customer-lookup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: digits }),
      });
      const data = await r.json();
      window._profile = data;
      window._pointsToUse = 0;

      // Номер в базе (found) ИЛИ ранее подтверждён → подтверждать не нужно.
      const known = !!(data.found || data.verified || window._verified);
      const needOtp = data.otpEnabled && !known;
      if (needOtp) {
        setFieldsEnabled(false);
        renderOtpArea('initial');
      } else {
        setFieldsEnabled(true);
        autofillProfile();
        renderOtpArea(known && data.otpEnabled ? 'done' : 'hidden');
      }
      renderBonusBanner();
      renderPayMethods();
    } catch (e) { renderOtpArea('hidden'); }
  }, 350);
}

// ── OTP: отправка и проверка кода ──
function renderOtpArea(state, extra) {
  extra = extra || {};
  const el = document.getElementById('otp-area'); if (!el) return;
  if (state === 'hidden') { el.innerHTML = ''; return; }
  if (state === 'loading') {
    el.innerHTML = '<div style="display:flex;align-items:center;gap:9px;padding:8px 2px;color:var(--text-muted,#888);font-size:13px"><span style="font-size:18px;display:inline-block;animation:starSpin 1s linear infinite">⭐</span> Проверяем номер…</div>';
    return;
  }
  if (state === 'done') {
    el.innerHTML = '<div style="background:rgba(26,138,58,.12);color:#1a8a3a;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;margin:2px 0 8px">✅ Номер подтверждён</div>';
    return;
  }
  const box = s => `<div style="background:var(--gray2,#f0f0f0);border-radius:12px;padding:12px;margin:2px 0 8px;color:var(--black)">${s}</div>`;
  if (state === 'initial') {
    el.innerHTML = box(`<div style="font-size:13px;margin-bottom:8px">📲 Подтвердите номер — отправим код в Telegram</div>
      <button type="button" class="geo-btn" onclick="sendOtp(this)" style="width:100%">Получить код</button>
      <div id="otp-msg" style="font-size:12px;margin-top:6px"></div>`);
    return;
  }
  if (state === 'code') {
    const dev = extra.devCode ? `<div style="font-size:12px;color:#c47d00;margin-top:7px">🧪 Тест-режим, код: <b>${extra.devCode}</b></div>` : '';
    el.innerHTML = box(`<div style="font-size:13px;margin-bottom:8px">Введите код из Telegram:</div>
      <div style="display:flex;gap:8px">
        <input type="tel" id="fotp" inputmode="numeric" maxlength="6" placeholder="● ● ● ● ● ●" autocomplete="one-time-code" style="flex:1;letter-spacing:3px;font-size:16px;text-align:center">
        <button type="button" class="geo-btn" onclick="verifyOtp()">Подтвердить</button>
      </div>
      <div id="otp-msg" style="font-size:12px;margin-top:6px"></div>
      <button type="button" onclick="sendOtp(this)" style="background:none;border:none;color:var(--text-muted,#888);font-size:12px;margin-top:6px;cursor:pointer;padding:0">Отправить код заново</button>${dev}`);
    setTimeout(() => { const f = document.getElementById('fotp'); if (f) f.focus(); }, 50);
    return;
  }
}

async function sendOtp(btn) {
  const digits = (document.getElementById('fphone')?.value || '').replace(/\D/g, '');
  if (digits.length !== 10) return;
  if (btn) { btn.disabled = true; btn.style.opacity = .6; }
  try {
    const r = await fetch('/.netlify/functions/otp-send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: '+7' + digits }) });
    const data = await r.json();
    if (data.ok) { renderOtpArea('code', { devCode: data.devCode }); }
    else if (data.disabled) { window._verified = true; window._verifiedPhone = digits; setFieldsEnabled(true); autofillProfile(); renderOtpArea('hidden'); }
    else { renderOtpArea('initial'); const m = document.getElementById('otp-msg'); if (m) { m.style.color = '#c0392b'; m.textContent = '✕ ' + (data.reason || 'не удалось отправить'); } }
  } catch (e) { const m = document.getElementById('otp-msg'); if (m) m.textContent = 'Ошибка сети'; if (btn) { btn.disabled = false; btn.style.opacity = 1; } }
}

async function verifyOtp() {
  const digits = (document.getElementById('fphone')?.value || '').replace(/\D/g, '');
  const code = (document.getElementById('fotp')?.value || '').trim();
  const msg = document.getElementById('otp-msg');
  if (code.length < 4) { if (msg) { msg.style.color = '#c0392b'; msg.textContent = 'Введите код'; } return; }
  if (msg) { msg.style.color = '#888'; msg.textContent = 'Проверяем…'; }
  try {
    const r = await fetch('/.netlify/functions/otp-verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: '+7' + digits, code }) });
    const data = await r.json();
    if (data.ok) {
      window._verified = true; window._otpToken = data.token; window._verifiedPhone = digits;
      if (window._profile) window._profile.verified = true;
      renderOtpArea('done'); setFieldsEnabled(true); autofillProfile();
    } else { if (msg) { msg.style.color = '#c0392b'; msg.textContent = '✕ ' + (data.reason || 'неверный код'); } }
  } catch (e) { if (msg) msg.textContent = 'Ошибка сети'; }
}

function renderBonusBanner() {
  const el = document.getElementById('bonus-banner');
  if (!el) return;
  const p = window._profile, total = window._cartTotal || 0;
  const discount = (window._promo && window._promo.discount) || 0;
  const afterPromo = Math.max(0, total - discount);
  const hasBonus = !!(p && p.bonusEnabled);
  if (!hasBonus && discount <= 0) { el.innerHTML = ''; return; }

  const pct = hasBonus ? (p.cashbackPercent || 0) : 0;
  const balance = hasBonus ? (p.bonusBalance || 0) : 0;
  const earn = Math.floor(afterPromo * pct / 100);
  let expHint = '';
  if (balance > 0 && p.bonusExpiresAt) {
    const d = new Date(p.bonusExpiresAt);
    expHint = ` · сгорят ${d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}`;
  }

  let h = '<div style="background:linear-gradient(135deg,#fff3cd,#ffe79a);border-radius:14px;padding:12px 14px;margin:4px 0 10px;color:#5a4500">';
  if (discount > 0) {
    h += `<div style="font-weight:700;font-size:13px">🎟 Промокод ${window._promo.code}: <b>−${discount.toLocaleString('ru-RU')} ₸</b></div>`;
  }
  if (hasBonus) {
    h += `<div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;${discount > 0 ? 'margin-top:6px' : ''}"><span>⭐ Кэшбэк ${pct}%</span><span>Баланс: ${balance.toLocaleString('ru-RU')} б.${expHint}</span></div>`;
    h += `<div style="margin-top:6px;font-size:13px">За заказ начислим <b>+${earn.toLocaleString('ru-RU')}</b> баллов 🎁</div>`;
    if (balance > 0) h += `<div style="margin-top:5px;font-size:12px;opacity:.8">💡 Списать баллы или накопить — выберете в боте</div>`;
  }
  h += '</div>';
  el.innerHTML = h;
}

window._promo = null;
function hasAppliedPromo() {
  return !!(window._promo && Number(window._promo.discount || 0) > 0);
}
async function applyPromo(silent) {
  const inp = document.getElementById('fpromo');
  const msg = document.getElementById('promo-msg');
  const code = (inp ? inp.value : '').trim().toUpperCase();
  if (!code) {
    window._promo = null;
    if (msg) msg.textContent = '';
    sessionStorage.removeItem('chechil_fpromo');
    if (!silent && isCartOpen) { renderSheet(); updateUI(); } else { renderBonusBanner(); if(document.getElementById("pay-methods")) renderPayMethods(); updateUI(); }
    return;
  }
  sessionStorage.setItem('chechil_fpromo', code);
  const items = [];
  for (const [idStr, q] of Object.entries(cart)) { const sku = cartSkuFor(+idStr); if (sku) items.push({ sku, qty: q }); }
  const customer = { phone: document.getElementById('fphone')?.value || '' };
  try {
    const r = await fetch('/.netlify/functions/promo-check', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, items, customer }),
    });
    const data = await r.json();
    if (data.valid) {
      window._promo = { code, discount: data.discount, label: data.label, autoAddSku: data.autoAdd ? (cartSkuFor(+data.autoAdd.id) || null) : null };
      // Акционный товар сам добавляется в корзину при применении кода
      if (data.autoAdd && data.autoAdd.id != null) {
        const aid = +data.autoAdd.id, aq = Math.max(1, data.autoAdd.qty || 1);
        if ((cart[aid] || 0) < aq) { cart[aid] = aq; refreshCard(aid); }
      }
      if (msg) {
        msg.style.color = '#1a8a3a';
        msg.textContent = `✓ ${data.label} · −${data.discount.toLocaleString('ru-RU')} ₸` + (data.autoAdd ? ` · 🎁 ${data.autoAdd.name} добавлен` : '');
      }
    } else {
      window._promo = null;
      if (msg) { msg.style.color = '#c0392b'; msg.textContent = '✕ ' + (data.reason || 'не подошёл'); }
    }
  } catch (e) { window._promo = null; }
  if (!silent && isCartOpen) { renderSheet(); updateUI(); } else { renderBonusBanner(); if(document.getElementById("pay-methods")) renderPayMethods(); updateUI(); }
}
// ===== END БОНУСЫ =====

// ===== СПОСОБ ОПЛАТЫ =====
window._payMethod = sessionStorage.getItem('chechil_paymethod') || 'gold';
function renderPayMethods() {
  const el = document.getElementById('pay-methods'); if (!el) return;
  const redPct = (window._profile && window._profile.redSurchargePct) || 7;
  const cardOn = window._profile ? !!window._profile.cardEnabled : false;
  if (!['gold', 'red', 'card'].includes(window._payMethod)) window._payMethod = 'gold';
  if (window._payMethod === 'card' && !cardOn) window._payMethod = 'gold';
  const opts = [
    { id: 'gold', title: 'Kaspi Gold / Карта Казахстана', sub: 'Обычная оплата', accent: '#f3b000',
      brand: 'Kaspi', badge: 'Gold', badgeBg: 'linear-gradient(135deg,#ffd54a,#f3a400)', badgeColor: '#3a2c00' },
    { id: 'red', title: 'Kaspi Red', sub: 'Рассрочка +' + redPct + '%', accent: '#f14635',
      brand: 'Kaspi', badge: 'RED', badgeBg: 'linear-gradient(135deg,#ff5a47,#e0301f)', badgeColor: '#fff' },
  ];
  if (cardOn) opts.push({ id: 'card', title: 'Картой онлайн', sub: 'Visa / Mastercard', accent: '#2aa05a',
    brand: 'Visa', badge: 'MC', badgeBg: 'linear-gradient(135deg,#34c06b,#1f8a4c)', badgeColor: '#fff' });
  const btns = opts.map(o => {
    const sel = window._payMethod === o.id;
    return `<button type="button" onclick="selectPay('${o.id}')" style="display:flex;align-items:center;gap:11px;text-align:left;padding:12px;border:2px solid ${sel ? o.accent : 'var(--gray2,#ddd)'};border-radius:14px;background:${sel ? o.accent + '14' : 'transparent'};color:var(--black);cursor:pointer;transition:border-color .15s,background .15s">
      <span style="flex-shrink:0;display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:11px;line-height:1;padding:6px 9px;border-radius:9px;background:${o.badgeBg};color:${o.badgeColor};box-shadow:0 1px 4px rgba(0,0,0,.15)">${o.brand}<span style="font-size:10px;opacity:.92">${o.badge}</span></span>
      <span style="flex:1;min-width:0"><b style="font-size:13.5px;display:block;line-height:1.25;color:var(--black)">${o.title}</b><span style="font-size:12px;color:var(--text-muted,#888)">${o.sub}</span></span>
      <span style="flex-shrink:0;width:20px;height:20px;border-radius:50%;border:2px solid ${sel ? o.accent : '#999'};display:flex;align-items:center;justify-content:center">${sel ? `<span style="width:10px;height:10px;border-radius:50%;background:${o.accent}"></span>` : ''}</span>
    </button>`;
  }).join('');
  // Итог к оплате с учётом промокода и наценки Red
  const afterPromo = Math.max(0, (window._cartTotal || 0) - ((window._promo && window._promo.discount) || 0));
  let payTotal = afterPromo, note = '';
  if (window._payMethod === 'red') {
    const sur = Math.round(afterPromo * redPct / 100);
    payTotal = afterPromo + sur;
    note = ` · +${sur.toLocaleString('ru-RU')} ₸ за рассрочку`;
  }
  el.innerHTML = `<div class="pm-opts">${btns}</div>
    <div class="pm-total" style="color:var(--black)">К оплате: ${payTotal.toLocaleString('ru-RU')} ₸<span style="font-weight:400;font-size:12px;color:var(--text-muted,#888)">${note}</span></div>`;
}
function selectPay(m) { window._payMethod = m; sessionStorage.setItem('chechil_paymethod', m); renderPayMethods(); }
// ===== END СПОСОБ ОПЛАТЫ =====

async function sendOrderViaBot(btn) {
  const items = [];
  for (const [idStr, q] of Object.entries(cart)) {
    const sku = cartSkuFor(+idStr);
    if (sku) items.push({ sku, qty: q });
  }
  if (!items.length) { toast('Корзина пуста'); return; }
  const fname = document.getElementById('fname')?.value?.trim() || '';
  const fphone = document.getElementById('fphone')?.value?.trim() || '';
  const digits = fphone.replace(/\D/g, '');

  // Имя: только буквы (кирилл/латин), мин 2 символа
  if (!fname || fname.length < 2) { toast('Укажите имя'); return; }
  if (!/^[a-zA-Zа-яёА-ЯЁ\s\-']+$/.test(fname)) { toast('Имя должно содержать только буквы'); return; }

  // Телефон: ровно 10 цифр, начинается с 7 (казахстанский номер: 7ХХ ХХХ ХХ ХХ)
  if (!digits || digits.length !== 10 || digits[0] !== '7') {
    toast('Введите номер: 10 цифр начиная с 7 (напр. 7081234567)'); return;
  }

  // Подтверждение телефона (если включено и номер не в базе и ещё не пройдено)
  if (window._profile && window._profile.otpEnabled && !window._profile.verified && !window._profile.found && !window._verified) {
    toast('Подтвердите номер кодом из Telegram'); return;
  }

  // Адрес: обязателен для доставки
  const faddr = document.getElementById('faddr')?.value?.trim() || '';
  if (mode === 'delivery' && faddr.length < 5) { toast('Укажите адрес доставки'); return; }

  const fcomment = document.getElementById('fcomment')?.value?.trim() || '';
  const fbday = document.getElementById('fbday')?.value || '';
  const customer = { name: fname, phone: '+7' + digits, address: faddr, comment: fcomment, birthday: bdayToISO(fbday) };

  // 1) Отслеживающий бот — учёт всех заказов с сайта
  notifyTrackingBot(buildOrderLines());

  // 2) ИИ-бот — открыть Telegram с уже собранной корзиной
  if (btn) { btn.disabled = true; btn.style.opacity = .6; }
  try {
    const res = await fetch('/.netlify/functions/cart-handoff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, customer, pointsUsed: window._pointsToUse || 0, promoCode: (window._promo && window._promo.code) || '', promoDiscount: (window._promo && window._promo.discount) || 0, promoAutoAddSku: (window._promo && window._promo.autoAddSku) || null, paymentMethod: window._payMethod || 'gold', otpToken: window._otpToken || '' }),
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || 'сервис недоступен');
    window.location.href = data.url; // открыть Telegram-бота с заказом
  } catch (e) {
    toast('Не удалось открыть бота: ' + e.message);
    if (btn) { btn.disabled = false; btn.style.opacity = 1; }
  }
}


// ===== ПОИСК ПО МЕНЮ =====
let _searchOpen = false;

function toggleSearch() {
  _searchOpen ? closeSearch() : openSearch();
}

function openSearch() {
  _searchOpen = true;
  const bar = document.getElementById('search-bar');
  const btn = document.getElementById('search-btn');
  if (bar) bar.classList.add('open');
  if (btn) btn.classList.add('active');
  setTimeout(function() {
    const inp = document.getElementById('search-inp');
    if (inp) inp.focus();
  }, 260);
}

function closeSearch() {
  _searchOpen = false;
  const bar = document.getElementById('search-bar');
  const btn = document.getElementById('search-btn');
  const inp = document.getElementById('search-inp');
  const clr = document.getElementById('search-clear');
  if (bar) bar.classList.remove('open');
  if (btn) btn.classList.remove('active');
  if (inp) inp.value = '';
  if (clr) clr.classList.remove('vis');
  buildCats();
  buildMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearSearch() {
  const inp = document.getElementById('search-inp');
  const clr = document.getElementById('search-clear');
  if (inp) { inp.value = ''; inp.focus(); }
  if (clr) clr.classList.remove('vis');
  buildCats();
  buildMenu();
}

function onSearchInput(val) {
  const clr = document.getElementById('search-clear');
  if (clr) clr.classList.toggle('vis', val.length > 0);
  const q = val.trim();
  if (q.length < 2) {
    if (q.length === 0) { buildCats(); buildMenu(); }
    else {
      const mc = document.getElementById('menu-content');
      if (mc) mc.innerHTML = '<div style="padding:32px 16px;text-align:center;color:var(--text-muted,#888);font-size:14px">Введите ещё символы...</div>';
    }
    return;
  }
  _renderSearchResults(q);
}

function _normQ(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9 ]/gi, ' ').trim();
}

function _searchMenuItems(q) {
  const nq = _normQ(q);
  const terms = nq.split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const results = [];
  function scoreIt(it) {
    const nm = _normQ(it.name);
    const all = _normQ((it.name || '') + ' ' + (it.desc || '') + ' ' + (it.weight || it.volume || ''));
    let s = 0;
    for (const t of terms) { if (nm.includes(t)) s += 3; else if (all.includes(t)) s += 1; }
    if (nm === nq) s += 5;
    return s;
  }
  for (const cat of MENU) {
    for (const it of cat.items) { if (!it.hidden) { const s = scoreIt(it); if (s > 0) results.push({ it, isBar: false, score: s }); } }
  }
  for (const cat of BAR_MENU) {
    for (const it of cat.items) { if (!it.hidden) { const s = scoreIt(it); if (s > 0) results.push({ it, isBar: true, score: s }); } }
  }
  return results.sort(function(a, b) { return b.score - a.score; });
}

function _renderSearchResults(q) {
  const mc = document.getElementById('menu-content');
  if (!mc) return;
  // Скрываем пилюли категорий пока в поиске
  const cats = document.getElementById('cats');
  if (cats) cats.innerHTML = '';
  const results = _searchMenuItems(q);
  if (!results.length) {
    mc.innerHTML = '<div class="search-empty"><div class="search-empty-ico">🔍</div><div class="search-empty-ttl">Ничего не найдено</div><div class="search-empty-sub">Попробуйте другое название</div></div>';
    return;
  }
  const n = results.length;
  const label = n === 1 ? 'позиция' : n < 5 ? 'позиции' : 'позиций';
  const html = results.map(function(r) { return r.isBar ? barCard(r.it) : card(r.it); }).join('');
  mc.innerHTML = '<div class="search-results-hdr">Найдено: ' + n + ' ' + label + '</div><div class="search-results-grid">' + html + '</div>';
  // Lazy-load картинки в результатах поиска
  mc.querySelectorAll('img[data-src]').forEach(function(img) { img.src = img.dataset.src; img.removeAttribute('data-src'); });
  // Применить стоп-лист
  if (typeof applyStops === 'function') applyStops();
}
// ===== END ПОИСК =====

// ===== TEST HELPER =====
function testPromo(day) {
  todayDay = (day === 0) ? new Date().getDay() : day;
  todayPromo = PROMOS[todayDay];
  const names = {1:'🥃 Понедельник', 2:'🍺 Вторник', 3:'🍹 Среда', 4:'🍷 Четверг', 5:'Пятница', 6:'Суббота', 0:'Воскресенье'};
  console.log('%c ТЕСТ: ' + (names[todayDay] || todayDay), 'background:#fecc00;color:#000;padding:4px 8px;border-radius:4px;font-weight:bold');
  document.getElementById('menu-content').innerHTML = '';
  buildCats();
  buildMenu();
  initPromoStrip();
  initHappyHoursBanner();
}

// Тест счастливых часов прямо из консоли
// testHappyHours(true)  — включить скидку 20%
// testHappyHours(false) — выключить
// testHappyHours()      — вернуть реальное время
let _hhOverride = null;
const _isHappyHourReal = isHappyHour;
function isHappyHour() {
  if (_hhOverride !== null) return _hhOverride;
  const now = new Date();
  const h = now.getHours();
  return h >= 13 && h < 18;
}
function testHappyHours(state) {
  if (state === undefined) {
    _hhOverride = null;
    console.log('%c ⚡ Счастливые часы: РЕАЛЬНОЕ ВРЕМЯ (' + (isHappyHour() ? 'АКТИВНЫ' : 'не активны') + ')', 'background:#111;color:#fecc00;padding:4px 8px;border-radius:4px;font-weight:bold');
  } else {
    _hhOverride = !!state;
    console.log('%c ⚡ Счастливые часы: ' + (_hhOverride ? 'ВКЛЮЧЕНЫ (скидка 20%)' : 'ВЫКЛЮЧЕНЫ'), 'background:' + (_hhOverride ? '#fecc00' : '#333') + ';color:' + (_hhOverride ? '#000' : '#fecc00') + ';padding:4px 8px;border-radius:4px;font-weight:bold');
  }
  document.getElementById('menu-content').innerHTML = '';
  buildCats();
  buildMenu();
  initHappyHoursBanner();
}

// ===== LIGHTBOX =====
function openLightbox(src, name) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const nm = document.getElementById('lb-name');
  img.src = src;
  nm.textContent = name || '';
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

// ===== CLEAR CART =====
function clearCart() {
  if (!Object.keys(cart).length) return;
  cart = {};
  updateUI();
  renderSheet();
  // Refresh all card controls
  document.querySelectorAll('.qty-ctrl').forEach(el => {
    const id = +el.id.replace('qc-','');
    refreshCard(id);
  });
  toast('Корзина очищена');
}



function updateWorkingStatus(){
 const now=new Date();
 const day=now.getDay(); //0 sun 1 mon
 const mins=now.getHours()*60+now.getMinutes();
 let open=false;
 let message='';
 if(day===1){
   open = mins>=18*60 && mins<=24*60+30;
   message = open ? '🟢 Сейчас принимаем заказы (до 00:30)' : '🔴 В понедельник принимаем заказы с 18:00 до 00:30';
 } else {
   open = mins>=13*60 && mins<=24*60+30;
   message = open ? '🟢 Сейчас принимаем заказы (до 00:30)' : '🔴 Сегодня принимаем заказы с 13:00 до 00:30';
 }
 let el=document.getElementById('workStatus');
 if(!el){
   el=document.createElement('div');
   el.id='workStatus';
   el.style.cssText='position:relative;top:0;z-index:9999;padding:12px;text-align:center;font-weight:700;background:#111;color:#fff';
   document.body.prepend(el);
 }
 el.textContent=message;
}
document.addEventListener('DOMContentLoaded',updateWorkingStatus);

// ===== CLOSED MODAL JS =====
function isRestaurantOpen() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
  const mins = now.getHours() * 60 + now.getMinutes();
  if (day === 1) { // Monday
    return mins >= 18 * 60 && mins <= 24 * 60 + 30;
  }
  return mins >= 13 * 60 && mins <= 24 * 60 + 30;
}

function closeClosedModal() {
  const overlay = document.getElementById('closed-modal-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity .25s';
    setTimeout(() => { overlay.style.display = 'none'; }, 250);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  if (!isRestaurantOpen()) {
    const overlay = document.getElementById('closed-modal-overlay');
    if (overlay) overlay.style.display = 'flex';
  }
});
// ===== END CLOSED MODAL JS =====

document.addEventListener('DOMContentLoaded',()=>{try{enterMode();}catch(e){console.log(e)}});

(function(){
function scrollFocused(){
 const el=document.activeElement;
 if(el && (el.tagName==='INPUT' || el.tagName==='TEXTAREA')){
   setTimeout(()=>{el.scrollIntoView({block:'center',behavior:USE_LIGHT_IOS_MODE?'auto':'smooth'});},300);
 }
}
if(window.visualViewport){
 function updateVH(){
   document.documentElement.style.setProperty('--vvh', window.visualViewport.height+'px');
 }
 updateVH();
 window.visualViewport.addEventListener('resize', ()=>{updateVH();scrollFocused();});
}
document.addEventListener('focusin', scrollFocused);
})();

// ===== NIGHT MODE =====
(function() {
  var saved = localStorage.getItem('chechil_night');
  var hour = new Date().getHours();
  var isNight = saved !== null ? saved === '1' : (hour >= 22 || hour < 7);
  if (isNight) {
    document.body.classList.add('night');
    var btn = document.getElementById('night-toggle');
    if (btn) btn.textContent = '☀️';
  }
})();

function toggleNight() {
  var body = document.body;
  var btn = document.getElementById('night-toggle');
  var isNight = body.classList.toggle('night');
  btn.textContent = isNight ? '☀️' : '🌙';
  localStorage.setItem('chechil_night', isNight ? '1' : '0');
}

// Auto night mode hint (shown once per session)
window.addEventListener('load', function() {
  var hour = new Date().getHours();
  if ((hour >= 22 || hour < 7) && !sessionStorage.getItem('night_hint_shown')) {
    sessionStorage.setItem('night_hint_shown', '1');
    var hint = document.createElement('div');
    hint.className = 'night-hint';
    hint.textContent = '🌙 Включён ночной режим';
    document.body.appendChild(hint);
    setTimeout(function() { hint.classList.add('show'); }, 500);
    setTimeout(function() { hint.classList.remove('show'); setTimeout(function() { hint.remove(); }, 400); }, 3000);
  }
});
