/**
 * Portfolio reviews backend (Google Apps Script, bound to a Google Sheet).
 *
 * Setup:
 * 1. Create a Google Sheet. Extensions > Apps Script. Paste this file, save.
 * 2. Deploy > New deployment > type "Web app".
 *      Execute as: Me    Who has access: Anyone
 * 3. Copy the Web app URL (ends in /exec) and paste it into REVIEWS_API
 *    in "Sudeep portfolio v2 dark loader.html".
 *
 * New reviews go live immediately (Approved = TRUE) and you get an email for each.
 * To hide a review later, untick its Approved box in the "Reviews" tab.
 */
const SHEET = 'Reviews';
const HEAD = ['Timestamp', 'Name', 'Role', 'Company', 'Rating', 'Review', 'Approved'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, n) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
}

// GET -> approved reviews, newest first
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const out = rows
    .filter(r => r[6] === true || String(r[6]).toUpperCase() === 'TRUE')
    .map(r => ({ name: r[1], role: r[2], company: r[3], rating: Number(r[4]) || 5, review: r[5], t: r[0] }))
    .reverse();
  return json_({ reviews: out });
}

// POST -> store a new review (live immediately) and email the owner
function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  if (d.website) return json_({ ok: true }); // honeypot: bots fill hidden field
  const name = clean_(d.name, 80), review = clean_(d.review, 1200);
  if (!name || !review) return json_({ ok: false });
  const rating = Math.min(5, Math.max(1, parseInt(d.rating, 10) || 5));
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sh = sheet_();
    sh.appendRow([new Date(), name, clean_(d.role, 80), clean_(d.company, 80), rating, review, true]);
    sh.getRange(sh.getLastRow(), 7).insertCheckboxes();
  } finally { lock.releaseLock(); }
  try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'New portfolio review from ' + name,
      'Rating: ' + rating + '/5\nFrom: ' + name + (d.role ? ', ' + clean_(d.role, 80) : '') + (d.company ? ' @ ' + clean_(d.company, 80) : '') +
      '\n\n' + review + '\n\nIt is live on your site. To hide it, untick Approved in the sheet:\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (err) {}
  return json_({ ok: true });
}
