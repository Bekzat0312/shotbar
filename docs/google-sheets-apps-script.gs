// Google Таблица → Расширения → Apps Script → вставить → Развернуть → Веб-приложение
// (выполнять от своего имени; доступ: все). Скопировать URL в GOOGLE_SHEETS_URL.
// SECRET должен совпадать с GOOGLE_SHEETS_SECRET в Netlify.
const SECRET = 'ЗАМЕНИТЕ_НА_ДЛИННУЮ_СЛУЧАЙНУЮ_СТРОКУ';

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput('forbidden');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Брони') ||
             SpreadsheetApp.getActiveSpreadsheet().insertSheet('Брони');
  if (sh.getLastRow() === 0) sh.appendRow(['Оплачено', 'Дата брони', 'Стол', 'Имя', 'Телефон', 'Дата рождения', 'Сумма', 'Payment ID', 'ID брони', 'Время брони']);
  // защита от дублей (Kaspi может повторить вебхук)
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 9, sh.getLastRow() - 1, 1).getValues().flat() : [];
  if (ids.indexOf(d.row[8]) === -1) sh.appendRow(d.row);
  return ContentService.createTextOutput('ok');
}
