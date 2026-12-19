/**
 * Collects V2R waitlist sign-ups in this Google Sheet.
 * Setup steps are in README.md, next to this file in the website project.
 */
const SHEET = "Waitlist";
const COLUMNS = ["Joined", "Full name", "Email", "Phone", "Country"];

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const entry = JSON.parse(event.postData.contents);
    if (!entry.name || !entry.email || !entry.phone) throw new Error("Missing details");

    const sheet = waitlistSheet();
    const saved = sheet.getDataRange().getValues().slice(1);
    const isRepeat = saved.some(function (row) {
      return String(row[2]) === entry.email && String(row[3]) === entry.phone;
    });
    if (!isRepeat) {
      const row = [new Date(entry.at || Date.now()), entry.name, entry.email, entry.phone, entry.country].map(asText);
      sheet.getRange(sheet.getLastRow() + 1, 1, 1, COLUMNS.length).setValues([row]);
      SpreadsheetApp.flush();
    }
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

function waitlistSheet() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = file.getSheetByName(SHEET);
  if (!sheet) sheet = file.insertSheet(SHEET, 0);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** A leading apostrophe keeps "+234…" as text, and stops a typed "=…" running as a formula. */
function asText(value) {
  if (value instanceof Date) return value;
  const text = String(value || "");
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
