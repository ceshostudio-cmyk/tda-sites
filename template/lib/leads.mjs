// Lead scoring and the agent's "lead card": score, first-call opener, next step.
// Kept separate from the function so it can be tested on its own.

export const SEGMENTS = {
  seller: 'Seller',
  match: 'Buyer',
  ready: 'First-time buyer',
  'market-report': 'Market report',
};

const SOON = '0–3 months';
const MID = ['3–6 months', '6–12 months'];

export function readiness(ans) {
  let pts = 0;
  if (ans.lender === 'Pre-approved') pts += 2; else if (ans.lender === 'Prequalified') pts += 1;
  if (ans.down === 'Saved enough') pts += 2; else if (ans.down === 'Partly saved') pts += 1;
  if (ans.credit === 'Good to excellent') pts += 2; else if (ans.credit === 'Fair') pts += 1;
  return pts >= 5 ? 'Ready' : pts >= 3 ? 'Almost ready' : 'Not yet';
}

export function score(quiz, ans) {
  const t = ans.timeline;
  if (quiz === 'market-report') return 'NURTURE';
  if (quiz === 'ready') {
    const v = readiness(ans);
    if (v === 'Ready' && t === SOON) return 'HOT';
    if (v !== 'Not yet' && (t === SOON || MID.includes(t))) return 'WARM';
    return 'NURTURE';
  }
  if (t === SOON) return 'HOT';
  if (MID.includes(t)) return 'WARM';
  return 'NURTURE';
}

const lower = (s) => String(s || '').toLowerCase();

export function leadCard(quiz, ans, contact, agentShort) {
  const first = String(contact.name || '').trim().split(/\s+/)[0] || 'there';
  const s = score(quiz, ans);
  let opener = '';
  let next = '';
  if (quiz === 'seller') {
    const where = ans.zip ? ` in ${ans.zip}` : '';
    opener = `Hi ${first}, it's ${agentShort}. You just checked your ${ans.type ? lower(ans.type) : 'home'} value${where}.`
      + (ans.timeline && ans.timeline !== 'Just curious' ? ` You mentioned ${lower(ans.timeline)}${ans.reason ? ` because of ${lower(ans.reason)}` : ''}.` : '')
      + ' I pulled recent sales nearby. Want me to walk you through them in 10 minutes?';
    next = s === 'HOT' ? 'Call within 5 minutes. Send a CMA within 24 hours.'
      : s === 'WARM' ? 'Email a prep checklist and comps today. Call in one week.'
      : 'Add to the monthly market report. Send a value update every 90 days.';
  } else if (quiz === 'match') {
    opener = `Hi ${first}, it's ${agentShort}. Your neighborhood match came back ${ans.result || 'with a few options'}`
      + (ans.budget ? ` for a budget of ${ans.budget}` : '') + '. Want me to send you the homes there that fit?';
    next = s === 'HOT' ? 'Call within 5 minutes. Set up a listing alert for the matched area.'
      : s === 'WARM' ? 'Send matched listings today. Call in one week.'
      : 'Add to the market report for the matched neighborhood.';
  } else if (quiz === 'ready') {
    const v = readiness(ans);
    opener = `Hi ${first}, it's ${agentShort}. Your readiness check came back "${v}".`
      + (ans.lender !== 'Pre-approved' ? ' A good first step is a lender conversation. Want an intro to one we trust?' : ' Want to start a search this week?');
    next = s === 'HOT' ? 'Call within 5 minutes. Book a buyer consult.'
      : s === 'WARM' ? 'Send the first-time buyer checklist. Lender intro if not pre-approved.'
      : 'Add to the first-time buyer email series.';
  } else {
    opener = `Hi ${first}, thanks for signing up for the market report.`;
    next = 'Send the next monthly report.';
  }
  return { score: s, opener, next };
}

// Answers as one readable line for the sheet.
export function answersLine(ans) {
  return Object.entries(ans)
    .filter(([k, v]) => v && !['zip', 'address'].includes(k))
    .map(([k, v]) => `${k}: ${v}`)
    .join('; ');
}
