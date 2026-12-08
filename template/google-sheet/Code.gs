/**
 * Receives website leads and adds one row per lead to this Google Sheet.
 * Setup steps are in the project README ("Connect the Google Sheet").
 *
 * 1. Set SECRET below to the same value as SHEET_SECRET in Netlify.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone.
 * 3. Copy the web app URL into SHEET_WEBHOOK_URL in Netlify.
 */
const SECRET = 'change-me-to-a-long-random-string';
const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = ''; // optional: an address that gets an email for HOT leads

const COLUMNS = [
  ['received', 'Received'],
  ['score', 'Score'],
  ['segment', 'Type'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['area', 'Address / ZIP'],
  ['answers', 'Answers'],
  ['opener', 'First-call opener'],
  ['nextStep', 'Next step'],
  ['page', 'Page'],
  ['agent', 'Site'],
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.secret !== SECRET) return out({ ok: false, error: 'bad secret' });
    const lead = data.lead || {};
    const sheet = getSheet();
    const row = COLUMNS.map(([key]) => (key === 'received' ? new Date(lead.received || Date.now()) : String(lead[key] || '')));
    sheet.appendRow(row);
    colorScore(sheet, sheet.getLastRow(), lead.score);
    if (NOTIFY_EMAIL && lead.score === 'HOT') {
      MailApp.sendEmail(NOTIFY_EMAIL, `HOT lead: ${lead.name} (${lead.segment})`,
        `${lead.name}\n${lead.phone}\n${lead.email}\n\n${lead.answers}\n\nOpener: ${lead.opener}\nNext: ${lead.nextStep}`);
    }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(([, label]) => label));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
  }
  return sheet;
}

function colorScore(sheet, row, score) {
  const colors = { HOT: '#F6C9A8', WARM: '#F7E3A6', NURTURE: '#E3E7E6' };
  if (colors[score]) sheet.getRange(row, 2).setBackground(colors[score]);
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to check the sheet setup. */
function testLead() {
  doPost({ postData: { contents: JSON.stringify({ secret: SECRET, lead: {
    received: new Date().toISOString(), score: 'WARM', segment: 'Seller', name: 'Test Lead',
    email: 'test@example.com', phone: '', area: '92618', answers: 'type: Condo; timeline: 3–6 months',
    opener: 'Test opener', nextStep: 'Delete this row', page: '/', agent: 'Test',
  } }) } });
}
