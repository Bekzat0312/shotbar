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
  if (btn) { btn.classList.add('active'); btn.setAttribute('aria-expanded', 'true'); }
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
  if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-expanded', 'false'); }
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
  mc.innerHTML = '<h2 class="search-results-hdr" aria-live="polite">Найдено: ' + n + ' ' + label + '</h2><div class="search-results-grid">' + html + '</div>';
  // Lazy-load картинки в результатах поиска
  mc.querySelectorAll('img[data-src]').forEach(function(img) { img.src = img.dataset.src; img.removeAttribute('data-src'); });
  // Применить стоп-лист
  if (typeof applyStops === 'function') applyStops();
}
// ===== END ПОИСК =====
