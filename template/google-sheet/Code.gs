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
const NOTIFY_EMAIL = ''; // optional: one more address that gets HOT-lead emails
// The website also sends the team's emails (agent.notifyEmails in site.config.mjs).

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
  ['language', 'Language'],
  ['assignedTo', 'Assigned to'],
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
    const to = recipients(lead.notify);
    if (to && lead.score === 'HOT') {
      MailApp.sendEmail(to, `HOT lead: ${lead.name} (${lead.segment})`,
        `${lead.name}\n${lead.phone}\n${lead.email}${lead.language ? `\nPrefers ${lead.language}` : ''}\n\n${lead.answers}`
        + `\n\nOpener: ${lead.opener}\nNext: ${lead.nextStep}\n\nOpen the Sheet to claim it in "Assigned to": ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`);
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
  // Writes the header row. Also adds labels for new columns to older Sheets.
  const header = sheet.getRange(1, 1, 1, COLUMNS.length);
  const labels = COLUMNS.map(([, label]) => label);
  if (header.getValues()[0].join('|') !== labels.join('|')) {
    header.setValues([labels]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Team emails sent by the website, plus NOTIFY_EMAIL. Comma-separated, max 6.
function recipients(list) {
  const all = [].concat(Array.isArray(list) ? list : [], NOTIFY_EMAIL ? [NOTIFY_EMAIL] : [])
    .map((e) => String(e).trim()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  return [...new Set(all)].slice(0, 6).join(',');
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
    opener: 'Test opener', nextStep: 'Delete this row', page: '/', agent: 'Test', language: 'English',
  } }) } });
}
