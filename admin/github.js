// ─── Вкладка «GitHub» — настройки экспорта ───────────────────────────────────
async function renderGitHubPage() {
  const content = document.getElementById('content');
  content.innerHTML = '<div class="empty"><div class="eem">🐙</div><h3>Загрузка…</h3></div>';

  let data;
  try {
    const res = await fetch('/.netlify/functions/settings-get', { credentials: 'same-origin' });
    if (!res.ok) throw new Error('Не удалось загрузить настройки');
    data = await res.json();
  } catch (e) {
    content.innerHTML = `<div class="empty"><div class="eem">⚠️</div><h3>${escH(e.message)}</h3></div>`;
    return;
  }

  const op = data.operational || {};
  const secrets = data.secrets || {};

  const isTokenSet = !!secrets.GITHUB_TOKEN;

  content.innerHTML = `
  <div class="promo-section">
    <div class="promo-page-title">🐙 Настройки GitHub-экспорта</div>
    <div class="promo-page-sub">Токен и параметры репозитория для публикации menu.json и design.json</div>

    <!-- Токен -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🔑</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Personal Access Token
            ${isTokenSet
              ? '<span style="color:#1a8a3a;font-size:11px;font-weight:400;margin-left:6px">● задан</span>'
              : '<span style="color:#c00;font-size:11px;font-weight:400;margin-left:6px">○ не задан</span>'}
          </div>
          <div class="promo-card-sub">Fine-grained token с разрешением <b>Contents: Read and write</b> для репозитория</div>
        </div>
      </div>
      <div class="promo-fields">
        <div>
          <label>GitHub Token</label>
          <input id="gh-GITHUB_TOKEN" type="password" autocomplete="new-password"
            placeholder="${isTokenSet ? '•••••• (оставьте пустым — не менять)' : 'github_pat_...'}"
            style="font-family:monospace">
          <div style="font-size:11px;color:#999;margin-top:4px;line-height:1.5">
            Создать: <b>github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens</b><br>
            Нужные права: <b>Repository permissions → Contents → Read and write</b>
          </div>
        </div>
      </div>
    </div>

    <!-- Репозиторий -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📦</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Репозиторий</div>
          <div class="promo-card-sub">Куда отправляются файлы при нажатии «🚀 Экспорт в GitHub»</div>
        </div>
      </div>
      <div class="promo-fields">
        <div>
          <label>Репозиторий (owner/repo)</label>
          <input id="gh-GITHUB_REPO" value="${escH(op.GITHUB_REPO || 'Bekzat0312/chechil-full')}"
            placeholder="owner/repo или ссылка GitHub">
        </div>
        <div>
          <label>Ветка</label>
          <input id="gh-GITHUB_BRANCH" value="${escH(op.GITHUB_BRANCH || 'main')}" placeholder="main">
        </div>
      </div>
    </div>

    <!-- Пути файлов -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📄</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Пути файлов</div>
          <div class="promo-card-sub">Расположение JSON-файлов в репозитории</div>
        </div>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div>
            <label>Путь menu.json</label>
            <input id="gh-GITHUB_MENU_PATH" value="${escH(op.GITHUB_MENU_PATH || 'menu.json')}" placeholder="menu.json">
          </div>
          <div>
            <label>Путь design.json</label>
            <input id="gh-GITHUB_DESIGN_PATH" value="${escH(op.GITHUB_DESIGN_PATH || 'design.json')}" placeholder="design.json">
          </div>
        </div>
      </div>
    </div>

    <!-- Как получить токен -->
    <div class="promo-card" style="background:#f9f9f7">
      <div class="promo-card-hdr" style="cursor:pointer" onclick="document.getElementById('gh-howto').style.display=document.getElementById('gh-howto').style.display==='none'?'':'none'">
        <div class="promo-card-icon">📖</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Как создать Fine-grained token</div>
          <div class="promo-card-sub">Пошаговая инструкция</div>
        </div>
        <span style="font-size:18px;color:#aaa" id="gh-howto-arrow">▸</span>
      </div>
      <div id="gh-howto" style="display:none;font-size:12.5px;line-height:1.7;color:#555;padding-top:8px">
        <ol style="margin:0;padding-left:20px">
          <li>Зайдите на <b>github.com</b> под аккаунтом владельца репозитория</li>
          <li>Откройте <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens</b></li>
          <li>Нажмите <b>Generate new token</b></li>
          <li>Укажите имя, срок действия (рекомендуется 1 год)</li>
          <li>В разделе <b>Repository access</b> выберите <b>Only select repositories</b> → ваш репозиторий</li>
          <li>В разделе <b>Permissions → Repository permissions</b> найдите <b>Contents</b> → поставьте <b>Read and write</b></li>
          <li>Нажмите <b>Generate token</b>, скопируйте токен (начинается с <code>github_pat_</code>)</li>
          <li>Вставьте токен в поле выше и нажмите <b>Сохранить</b></li>
        </ol>
        <div style="margin-top:8px;padding:8px 10px;background:#faeeda;border-radius:8px;color:#633806">
          ⚠️ Токен отображается один раз при создании — сохраните его сразу.
        </div>
      </div>
    </div>

    <button class="promo-save-btn" onclick="saveGitHubSettings()">💾 Сохранить настройки GitHub</button>
  </div>`;

  // Toggle инструкции
  document.getElementById('gh-howto-arrow').parentElement.addEventListener('click', function() {
    const arrow = document.getElementById('gh-howto-arrow');
    arrow.textContent = document.getElementById('gh-howto').style.display === 'none' ? '▾' : '▸';
  });
}

async function saveGitHubSettings() {
  const g = id => document.getElementById(id);
  const payload = {
    GITHUB_REPO:        (g('gh-GITHUB_REPO')?.value || '').trim(),
    GITHUB_BRANCH:      (g('gh-GITHUB_BRANCH')?.value || '').trim() || 'main',
    GITHUB_MENU_PATH:   (g('gh-GITHUB_MENU_PATH')?.value || '').trim() || 'menu.json',
    GITHUB_DESIGN_PATH: (g('gh-GITHUB_DESIGN_PATH')?.value || '').trim() || 'design.json',
  };

  const tokenVal = (g('gh-GITHUB_TOKEN')?.value || '').trim();
  if (tokenVal) payload.GITHUB_TOKEN = tokenVal;

  if (!payload.GITHUB_REPO || !payload.GITHUB_REPO.includes('/')) {
    alert('Укажите репозиторий в формате owner/repo');
    return;
  }

  // Синхронизируем localStorage-кэш экспорта
  try {
    const parsed = parseGitHubRepo(payload.GITHUB_REPO);
    if (parsed) saveGitHubCfg({ repo: `${parsed.owner}/${parsed.repo}`, branch: payload.GITHUB_BRANCH, path: payload.GITHUB_MENU_PATH });
  } catch(e) {}

  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) { alert(out.error || 'Ошибка сохранения'); return; }
    notify('✅ Настройки GitHub сохранены');
    // Очистить поле токена после сохранения
    const el = g('gh-GITHUB_TOKEN');
    if (el) el.value = '';
    renderGitHubPage();
  } catch(e) {
    alert('Ошибка: ' + e.message);
  }
}
