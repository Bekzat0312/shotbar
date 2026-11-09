// CRM-таблица (третья): Расширения → Apps Script → вставить → Развернуть → Веб-приложение
// (от своего имени; доступ: все). URL → GOOGLE_CRM_URL, SECRET → GOOGLE_CRM_SECRET в настройках.
// Только ДОБАВЛЕНИЕ строк: удаление не поддерживается, снятые брони остаются в истории.
const SECRET = 'fhbsfjdknvsndfvnefnd';

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput('forbidden');
  if (!d.row) return ContentService.createTextOutput('ignored'); // любые action (delete и т.п.) игнорируются
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('CRM') || ss.insertSheet('CRM');
  if (sh.getLastRow() === 0) sh.appendRow(['Оплачено', 'Дата и время брони', 'Стол', 'Имя', 'Телефон', 'Дата рождения', 'Сумма', 'Payment ID', 'ID брони', 'Гостей']);
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 9, sh.getLastRow() - 1, 1).getValues().flat() : [];
  if (ids.indexOf(d.row[8]) === -1) {
    sh.appendRow(d.row);
    sh.getRange(sh.getLastRow(), 2).setNumberFormat('dd.MM.yyyy HH:mm');
  }
  return ContentService.createTextOutput('ok');
}
