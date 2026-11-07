// Google Таблица → Расширения → Apps Script → вставить → Развернуть → Веб-приложение
// (выполнять от своего имени; доступ: все). Скопировать URL в GOOGLE_SHEETS_URL.
// SECRET должен совпадать с GOOGLE_SHEETS_SECRET в Netlify.
const SECRET = 'ЗАМЕНИТЕ_НА_ДЛИННУЮ_СЛУЧАЙНУЮ_СТРОКУ';

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput('forbidden');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Брони') ||
             SpreadsheetApp.getActiveSpreadsheet().insertSheet('Брони');
  if (sh.getLastRow() === 0) sh.appendRow(['Оплачено', 'Дата и время брони', 'Стол', 'Имя', 'Телефон', 'Дата рождения', 'Сумма', 'Payment ID', 'ID брони']);
  // снятие брони: удалить строку с этим ID (колонка I)
  if (d.action === 'delete') {
    const last = sh.getLastRow();
    if (last > 1) {
      const col = sh.getRange(2, 9, last - 1, 1).getValues().flat();
      for (let i = col.length - 1; i >= 0; i--) if (col[i] === d.id) sh.deleteRow(i + 2);
    }
    return ContentService.createTextOutput('deleted');
  }
  // защита от дублей (Kaspi может повторить вебхук)
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 9, sh.getLastRow() - 1, 1).getValues().flat() : [];
  if (ids.indexOf(d.row[8]) === -1) {
    sh.appendRow(d.row);
    // «Дата и время брони» — показывать и дату, и время (иначе колонка с типом «дата» прячет время)
    sh.getRange(sh.getLastRow(), 2).setNumberFormat('dd.MM.yyyy HH:mm');
  }
  return ContentService.createTextOutput('ok');
}
