function selectCat(id){
  activeCatId=id; searchQ='';
  renderSidebar(); renderContent();
  document.getElementById('add-item-btn').style.display='';
  closeSidebar();
}

function renderContent(){
  const cat=getData().find(c=>c.id===activeCatId); if(!cat)return;
  document.getElementById('topbar-title').textContent=`${cat.emoji} ${cat.name}`;
  const filtered=cat.items.filter(it=>!searchQ||it.name.toLowerCase().includes(searchQ.toLowerCase())||(it.desc||'').toLowerCase().includes(searchQ.toLowerCase()));
  const bar=isBar();
  document.getElementById('content').innerHTML=`
    <div class="cat-hdr">
      <span class="cat-hdr-em">${cat.emoji||'📦'}</span>
      <div class="cat-hdr-info"><h2>${cat.name}</h2><p>${cat.items.length} позиций${cat.promoDay!=null?` · акция: ${DAYS[cat.promoDay]}`:''} · id: ${cat.id}</p></div>
      <div class="cat-hdr-actions">
        <button class="badge ${cat.hidden?'badge-hid':'badge-vis'}" onclick="toggleCat('${cat.id}')">${cat.hidden?'⛔ Скрыта':'✓ Видима'}</button>
        ${cat.promoDay!=null?`<span class="badge promo-badge">🔥 ${DAYS[cat.promoDay]}</span>`:''}
        <button class="btn btn-sm" onclick="openEditCat('${cat.id}')">✏️</button>
        <button class="btn btn-sm btn-danger" onclick="deleteCat('${cat.id}')">🗑</button>
      </div>
    </div>
    <div class="toolbar">
      <input class="search" type="text" placeholder="Поиск..." value="${escH(searchQ)}" oninput="onSearch(this.value)">
      <span class="items-cnt">${filtered.length} / ${cat.items.length}</span>
    </div>
    ${filtered.length===0?`<div class="empty"><div class="eem">🔍</div><h3>Ничего не найдено</h3></div>`:`
    <div class="tbl-wrap"><table>
      <thead><tr>
        <th style="width:44px">Фото</th>
        <th style="width:38%">Название</th>
        <th style="width:${bar?'110px':'90px'}">Цена</th>
        <th style="width:80px">${bar?'Объём':'Вес'}</th>
        <th style="width:68px">Статус</th>
        <th style="width:96px">Действия</th>
      </tr></thead>
      <tbody>${filtered.map(it=>`
        <tr>
          <td>${it.img?(it.img.startsWith('data:')?`<div class="item-img-ph" title="base64 — тяжёлое, нажмите ✏️ и загрузите через ☁️" style="font-size:15px;cursor:default">⚠️</div>`:`<img class="item-img" src="${escH(it.img)}" onerror="this.style.display='none'">`):`<div class="item-img-ph">нет</div>`}</td>
          <td><div class="iname">${escH(it.name)}${it.img&&it.img.startsWith('data:')?` <span style="font-size:10px;color:#e08000;background:#fef3dc;padding:1px 5px;border-radius:8px;vertical-align:middle">base64</span>`:''}</div>${it.desc?`<div class="idesc">${escH(it.desc)}</div>`:''}</td>
          <td><div class="price-main">${it.price.toLocaleString('ru')} ₸</div>${bar&&it.salePrice?`<div class="price-sale">акция: ${it.salePrice.toLocaleString('ru')} ₸</div>`:''}</td>
          <td class="vol">${bar?(it.volume||'—'):(it.weight||'—')}</td>
          <td><span class="st ${it.hidden?'st-off':'st-on'}">${it.hidden?'Скрыт':'Акт.'}</span></td>
          <td><div class="row-acts">
            <button class="ib" onclick="toggleItem('${cat.id}',${it.id})" title="${it.hidden?'Показать':'Скрыть'}">${it.hidden?'👁':'🚫'}</button>
            <button class="ib" onclick="openEditItem('${cat.id}',${it.id})" title="Редактировать">✏️</button>
            <button class="ib danger" onclick="deleteItem('${cat.id}',${it.id})" title="Удалить">🗑</button>
          </div></td>
        </tr>`).join('')}
      </tbody>
    </table></div>`}`;
}

function onSearch(v){ searchQ=v; renderContent(); }
function toggleCat(id){ const c=getData().find(c=>c.id===id); c.hidden=!c.hidden; save(); renderSidebar(); renderContent(); notify(c.hidden?`«${c.name}» скрыта`:`«${c.name}» видима`); }
function toggleItem(catId,itemId){ const c=getData().find(c=>c.id===catId); const it=c.items.find(i=>i.id===itemId); it.hidden=!it.hidden; save(); renderContent(); notify(it.hidden?`«${it.name}» скрыт`:`«${it.name}» активен`); }
function deleteItem(catId,itemId){ const c=getData().find(c=>c.id===catId); const it=c.items.find(i=>i.id===itemId); if(!confirm(`Удалить «${it.name}»?`))return; c.items=c.items.filter(i=>i.id!==itemId); save(); renderSidebar(); renderContent(); notify(`«${it.name}» удалён`); }
function deleteCat(id){ const d=getData(); const c=d.find(c=>c.id===id); if(!confirm(`Удалить «${c.name}» и все её позиции?`))return; setData(d.filter(c=>c.id!==id)); activeCatId=null; save(); renderSidebar(); document.getElementById('content').innerHTML='<div class="empty"><div class="eem">📋</div><h3>Выберите категорию</h3></div>'; document.getElementById('topbar-title').textContent='Выберите категорию'; document.getElementById('add-item-btn').style.display='none'; notify(`«${c.name}» удалена`); }

function openAddItem(){ editCtx={catId:activeCatId,item:null}; showItemModal(); }
function openEditItem(catId,itemId){ const c=getData().find(c=>c.id===catId); editCtx={catId,item:c.items.find(i=>i.id===itemId)}; showItemModal(); }
function showItemModal(){
  const it=editCtx.item; const bar=isBar();
  const dHtml=[1,2,3,4].map(d=>`<button class="day-btn${it&&it.saleDay===d?' active':''}" onclick="toggleDayBtn(this,${d})">${DAYS[d]}</button>`).join('');
  document.getElementById('md').innerHTML=`
    <div class="mh"><h3>${it?'Редактировать':'Добавить позицию'}</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div class="fg"><label>Название *</label><input id="f-name" value="${escH(it?.name||'')}"></div>
      <div class="fg"><label>Описание</label><textarea id="f-desc">${escH(it?.desc||'')}</textarea></div>
      <div class="fr">
        <div class="fg"><label>Цена (₸) *</label><input type="number" id="f-price" value="${it?.price||''}"></div>
        <div class="fg"><label>${bar?'Объём':'Вес'}</label><input id="f-vol" value="${escH(bar?(it?.volume||''):(it?.weight||''))}"></div>
      </div>
      ${bar?`<div class="fg promo-row"><label>День акции</label><div class="day-select" id="day-sel">${dHtml}<button class="day-btn${it&&!it.saleDay?' active':''}" onclick="toggleDayBtn(this,0)">Нет</button></div><input type="number" id="f-saleprice" placeholder="Цена по акции ₸" value="${it?.salePrice||''}" style="margin-top:8px"></div>`:''}
      <div class="fg"><label>Фото (URL)</label>
        <div style="display:flex;gap:6px;margin-bottom:6px">
          <input id="f-img" value="${escH(it?.img||'')}" oninput="prvImg(this.value)" placeholder="https://... или загрузите файл" style="flex:1">
          <label style="cursor:pointer;padding:7px 10px;background:#f5f4ef;border:1px solid #e0e0e0;border-radius:var(--r);font-size:12px;color:#555;white-space:nowrap;display:flex;align-items:center;gap:4px" title="Загрузить фото на Cloudinary">
            📤 Загрузить
            <input type="file" accept="image/*" style="display:none" onchange="uploadImgFile(this)">
          </label>
          <button type="button" onclick="openClPicker()" style="padding:7px 10px;background:#f5f4ef;border:1px solid #e0e0e0;border-radius:var(--r);font-size:12px;color:#555;cursor:pointer;white-space:nowrap;font-family:inherit" title="Выбрать из Cloudinary">☁️ Выбрать</button>
        </div>
        <div id="prv-wrap">${it?.img?`<img class="img-prv" src="${escH(it.img)}" onerror="this.outerHTML='<div class=\\'img-ph\\'style=\\'border-color:red\\'>❌ битая ссылка</div>'">`:'<div class="img-ph">нет</div>'}</div>
        <div style="font-size:11px;color:#aaa;margin-top:4px">Загрузите файл — фото уйдёт на Cloudinary, в меню сохранится постоянная ссылка. Или вставьте свою прямую ссылку.</div>
      </div>
      <div class="fg"><label>Статус</label><select id="f-hid"><option value="0" ${!it||!it.hidden?'selected':''}>Активен</option><option value="1" ${it?.hidden?'selected':''}>Скрыт</option></select></div>
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Отмена</button><button class="btn btn-y" onclick="saveItem()">${it?'Сохранить':'Добавить'}</button></div>`;
  openMo();
}
function toggleDayBtn(btn,day){ _selDay=day||null; document.querySelectorAll('#day-sel .day-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); }
function prvImg(url){ const w=document.getElementById('prv-wrap'); if(w) w.innerHTML=url?`<img class="img-prv" src="${escH(url)}" onerror="this.outerHTML='<div class=\\'img-ph\\'style=\\'border:1px solid red;color:red\\'>❌ не грузится</div>'">`:'<div class="img-ph">нет</div>'; }

// ===== CLOUDINARY: загрузка фото на внешний CDN =====
// Безсерверная (unsigned) загрузка прямо из браузера. Cloud name и upload
// preset — публично-безопасные значения, хранятся в localStorage.
const CLOUDINARY_KEY = 'chechil_cloudinary';
function getCloudinaryCfg() {
  try { return JSON.parse(localStorage.getItem(CLOUDINARY_KEY) || 'null'); } catch(e) { return null; }
}
function saveCloudinaryCfg(cfg) { localStorage.setItem(CLOUDINARY_KEY, JSON.stringify(cfg)); }

function openCloudinarySettings() {
  const c = getCloudinaryCfg() || {};
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>☁️ Настройки Cloudinary</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <p style="font-size:12.5px;color:#888;margin-bottom:12px;line-height:1.5">
        Бесплатный аккаунт на <b>cloudinary.com</b> → раздел <b>Settings → Upload → Upload presets</b> →
        создайте preset с режимом <b>Unsigned</b>. Затем впишите сюда:
      </p>
      <div class="fg"><label>Cloud name *</label><input id="cl-cloud" value="${escH(c.cloudName||'')}" placeholder="например: dxxxxxx"></div>
      <div class="fg"><label>Upload preset *</label><input id="cl-preset" value="${escH(c.preset||'')}" placeholder="например: chechil_unsigned"></div>
      <div class="fg"><label>Папка (необязательно)</label><input id="cl-folder" value="${escH(c.folder||'chechil')}" placeholder="chechil"></div>
      <p style="font-size:11px;color:#bbb;margin-top:4px">Эти значения не секретные — unsigned-загрузка для того и сделана. Сохраняются в этом браузере.</p>
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Отмена</button><button class="btn btn-y" onclick="saveCloudinarySettings()">Сохранить</button></div>`;
  openMo();
}
function saveCloudinarySettings() {
  const cloudName = document.getElementById('cl-cloud').value.trim();
  const preset = document.getElementById('cl-preset').value.trim();
  const folder = document.getElementById('cl-folder').value.trim();
  if (!cloudName || !preset) { alert('Заполните Cloud name и Upload preset'); return; }
  saveCloudinaryCfg({ cloudName, preset, folder });
  closeMo();
  notify('☁️ Cloudinary настроен');
}

// Сжимает/уменьшает фото на устройстве перед загрузкой (фото с iPhone тяжёлые).
function supportsWebP() {
  try {
    const c = document.createElement('canvas');
    c.width = 1; c.height = 1;
    return c.toDataURL('image/webp').startsWith('data:image/webp');
  } catch(e) { return false; }
}

// Рисует изображение на canvas нужного размера и возвращает blob
function _renderToBlob(img, maxDim, fmt, quality) {
  return new Promise((resolve) => {
    let { width, height } = img;
    if (Math.max(width, height) > maxDim) {
      if (width >= height) { height = Math.round(height * maxDim / width); width = maxDim; }
      else { width = Math.round(width * maxDim / height); height = maxDim; }
    }
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
    canvas.toBlob(resolve, fmt, quality);
  });
}

// Адаптивная компрессия: снижает качество пока файл > targetKB
// maxDim — максимальная сторона px, targetKB — целевой размер в КБ
async function compressImage(file, maxDim, targetKB) {
  if (!/^image\//.test(file.type) || file.type === 'image/gif') return file;

  const fmt = supportsWebP() ? 'image/webp' : 'image/jpeg';
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => { URL.revokeObjectURL(url); res(i); };
    i.onerror = () => { URL.revokeObjectURL(url); rej(); };
    i.src = url;
  }).catch(() => null);
  if (!img) return file;

  // Пробуем качество от высокого к низкому пока не влезем в targetKB
  const qualities = [0.88, 0.80, 0.72, 0.64, 0.55, 0.45];
  let best = null;
  for (const q of qualities) {
    const blob = await _renderToBlob(img, maxDim, fmt, q);
    if (!blob) continue;
    if (!best) best = blob;
    if (blob.size <= targetKB * 1024) { best = blob; break; }
    best = blob; // запоминаем последний даже если не вошли
  }

  const result = (best && best.size < file.size) ? best : file;
  return result;
}

// Загружает blob/File на Cloudinary и возвращает secure_url
async function uploadBlobToCloudinary(blob) {
  const cfg = getCloudinaryCfg();
  if (!cfg || !cfg.cloudName || !cfg.preset) throw new Error('Cloudinary не настроен');
  const fd = new FormData();
  // Передаём расширение файла чтобы Cloudinary правильно сохранил формат
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  fd.append('file', blob, `upload.${ext}`);
  fd.append('upload_preset', cfg.preset);
  if (cfg.folder) fd.append('folder', cfg.folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`, { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok || !data.secure_url) throw new Error((data.error && data.error.message) || 'Cloudinary error');
  return data.secure_url;
}

// Конвертирует base64 data-URL в Blob
function dataURLtoBlob(dataUrl) {
  const [header, b64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)[1];
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

async function uploadImgFile(input) {
  const file = input.files[0];
  if (!file) return;
  input.value = '';

  const cfg = getCloudinaryCfg();
  if (!cfg || !cfg.cloudName || !cfg.preset) {
    alert('Сначала настройте Cloudinary (кнопка «☁️ Cloudinary» вверху).');
    openCloudinarySettings();
    return;
  }

  const prv = document.getElementById('prv-wrap');
  if (prv) prv.innerHTML = '<div class="img-ph">⏳ Загрузка…</div>';

  try {
    const blob = await compressImage(file, 800, 250);
    const url = await uploadBlobToCloudinary(blob);
    const inp = document.getElementById('f-img');
    if (inp) { inp.value = url; prvImg(url); }
    notify('☁️ Фото загружено на Cloudinary');
  } catch (e) {
    if (prv) prv.innerHTML = '<div class="img-ph" style="border-color:red;color:red">❌ ошибка загрузки</div>';
    alert('Не удалось загрузить фото: ' + e.message);
  }
}

function diagPhotos() {
  const kitchen = JSON.parse(localStorage.getItem('chechil_menu')||'[]');
  const bar = JSON.parse(localStorage.getItem('chechil_bar')||'[]');
  let total = 0, cloud = 0, b64 = 0, noImg = 0;
  [...kitchen, ...bar].forEach(cat => {
    cat.items.forEach(it => {
      total++;
      if (!it.img || !it.img.trim()) { noImg++; }
      else if (it.img.startsWith('data:')) { b64++; }
      else { cloud++; }
    });
  });
  const lsKB = (JSON.stringify(localStorage).length / 1024).toFixed(0);
  alert(`📊 Диагностика фото\n\nВсего позиций: ${total}\n☁️ Cloudinary URL: ${cloud}\n⚠️ base64 (тяжёлые): ${b64}\n❌ Без фото: ${noImg}\n\nРазмер localStorage: ~${lsKB} КБ\n\n${b64 > 0 ? '⚠️ Есть ' + b64 + ' base64-фото — нажмите кнопку «⚠️ base64 → ☁️» чтобы перенести их на Cloudinary.' : '✅ Все фото — ссылки, всё хорошо!'}`);
}

// Переносит все base64 во всём меню на Cloudinary
async function migrateBase64() {
  const cfg = getCloudinaryCfg();
  if (!cfg || !cfg.cloudName || !cfg.preset) {
    alert('Сначала настройте Cloudinary'); openCloudinarySettings(); return;
  }
  const allData = [...kitchenData, ...barData];
  const items = [];
  allData.forEach(cat => cat.items.forEach(it => { if (it.img && it.img.startsWith('data:')) items.push(it); }));
  if (!items.length) { notify('✅ base64 не найдено — всё уже на Cloudinary'); return; }
  if (!confirm(`Найдено ${items.length} фото в формате base64.\nЗагрузить их на Cloudinary?\n\nЭто может занять ${Math.ceil(items.length * 3)} секунд.`)) return;

  let ok = 0, fail = 0;
  const btn = document.getElementById('migrate-btn');
  for (const it of items) {
    if (btn) btn.textContent = `⏳ ${ok+fail+1}/${items.length}`;
    try {
      const blob = dataURLtoBlob(it.img);
      const url = await uploadBlobToCloudinary(blob);
      it.img = url;
      ok++;
    } catch(e) {
      fail++;
      console.warn('migrate fail for', it.name, e.message);
    }
  }
  save();
  renderContent();
  checkBase64Present();
  alert(`✅ Перенесено на Cloudinary: ${ok}\n❌ Ошибок: ${fail}${fail ? '\n\nОшибочные позиции остались с base64 — попробуйте позже.' : ''}`);
}

// Показывает/скрывает кнопку миграции в зависимости от наличия base64
function checkBase64Present() {
  const allData = [...kitchenData, ...barData];
  const hasB64 = allData.some(cat => cat.items.some(it => it.img && it.img.startsWith('data:')));
  const btn = document.getElementById('migrate-btn');
  if (btn) btn.style.display = hasB64 ? '' : 'none';
}

async function saveItem(){
  const name=document.getElementById('f-name').value.trim();
  const price=parseInt(document.getElementById('f-price').value)||0;
  if(!name){alert('Введите название');return;} if(!price){alert('Введите цену');return;}
  const bar=isBar(); const cat=getData().find(c=>c.id===editCtx.catId);
  const saleDay=_selDay; const salePrice=bar?(parseInt(document.getElementById('f-saleprice')?.value)||undefined):undefined;
  let imgVal=document.getElementById('f-img').value.trim();

  // Если в поле base64 — автоматически загружаем на Cloudinary
  if (imgVal && imgVal.startsWith('data:') && getCloudinaryCfg()) {
    const saveBtn = document.querySelector('.mf .btn-y');
    if (saveBtn) saveBtn.textContent = '⏳ Загрузка фото…';
    try {
      const blob = dataURLtoBlob(imgVal);
      imgVal = await uploadBlobToCloudinary(blob);
      const inp = document.getElementById('f-img');
      if (inp) { inp.value = imgVal; prvImg(imgVal); }
    } catch(e) {
      if (!confirm(`Не удалось загрузить на Cloudinary: ${e.message}\n\nСохранить всё равно? (фото останется как base64)`)) {
        if (saveBtn) saveBtn.textContent = 'Сохранить';
        return;
      }
    }
  }

  const d={
    id: editCtx.item ? editCtx.item.id : nextId(),
    name,
    desc: document.getElementById('f-desc').value.trim(),
    price,
    hidden: document.getElementById('f-hid').value==='1',
    ...(bar ? {volume: document.getElementById('f-vol').value.trim()} : {weight: document.getElementById('f-vol').value.trim()}),
    ...(bar && saleDay ? {saleDay, salePrice} : {}),
    ...(imgVal ? {img: imgVal} : {}),
    ...(editCtx.item?.priceFrom ? {priceFrom: true} : {}),
  };
  if(!d.desc) delete d.desc;
  if(bar && !d.volume) delete d.volume;
  if(!bar && !d.weight) delete d.weight;
  if(editCtx.item){
    const idx=cat.items.findIndex(i=>i.id===editCtx.item.id);
    cat.items[idx]=d;
    notify(`«${name}» обновлён${imgVal && !imgVal.startsWith('data:') ? ' ☁️ фото на Cloudinary' : imgVal ? ' 🖼️ фото сохранено' : ''}`);
  } else {
    cat.items.push(d);
    notify(`«${name}» добавлен${imgVal && !imgVal.startsWith('data:') ? ' ☁️ фото на Cloudinary' : imgVal ? ' 🖼️ с фото' : ''}`);
  }
  save(); closeMo(); renderContent(); renderSidebar(); checkBase64Present();
}

function openAddCat(){ editCtx=null; showCatModal(null); }
function openEditCat(id){ editCtx={cat:getData().find(c=>c.id===id)}; showCatModal(editCtx.cat); }
function showCatModal(cat){
  const bar=isBar();
  const dHtml=[1,2,3,4].map(d=>`<button class="day-btn${cat&&cat.promoDay===d?' active':''}" onclick="toggleDayBtn(this,${d})">${DAYS[d]}</button>`).join('');
  document.getElementById('md').innerHTML=`
    <div class="mh"><h3>${cat?'Редактировать категорию':'Новая категория'}</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div class="fr"><div class="fg"><label>Название *</label><input id="fc-name" value="${escH(cat?.name||'')}"></div><div class="fg"><label>Emoji</label><input id="fc-emoji" value="${cat?.emoji||'📦'}" maxlength="4"></div></div>
      ${!cat?`<div class="fg"><label>ID (латиница)</label><input id="fc-id" value=""></div>`:''}
      ${bar?`<div class="fg promo-row"><label>День акции</label><div class="day-select" id="day-sel">${dHtml}<button class="day-btn${cat&&cat.promoDay==null?' active':''}" onclick="toggleDayBtn(this,0)">Нет</button></div></div>`:''}
      <div class="fg"><label>Статус</label><select id="fc-hid"><option value="0" ${!cat||!cat.hidden?'selected':''}>Видима</option><option value="1" ${cat?.hidden?'selected':''}>Скрыта</option></select></div>
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Отмена</button><button class="btn btn-y" onclick="saveCat(${!cat})">${cat?'Сохранить':'Добавить'}</button></div>`;
  openMo();
}
function saveCat(isNew){
  const name=document.getElementById('fc-name').value.trim(); const emoji=document.getElementById('fc-emoji').value.trim()||'📦'; const hidden=document.getElementById('fc-hid').value==='1'; const promoDay=_selDay||null;
  if(!name){alert('Введите название');return;}
  const data=getData();
  if(isNew){ const id=document.getElementById('fc-id').value.trim().replace(/\s+/g,'_'); if(!id){alert('Введите ID');return;} if(data.find(c=>c.id===id)){alert('ID уже существует');return;} data.push({id,name,emoji,hidden,...(isBar()?{promoDay}:{}),items:[]}); activeCatId=id; notify(`«${name}» добавлена`); }
  else{ const c=editCtx.cat; c.name=name; c.emoji=emoji; c.hidden=hidden; if(isBar()) c.promoDay=promoDay; notify(`«${name}» обновлена`); }
  save(); closeMo(); renderSidebar(); if(activeCatId) renderContent();
  document.getElementById('add-item-btn').style.display='';
}
