// POST /api/lead
// Scores a quiz lead and appends it to the agent's Google Sheet
// (through the Apps Script web app in /google-sheet). Any webhook that
// accepts JSON works the same way: Zapier, Make, a CRM, a TDA endpoint.
import site from '../../site.config.mjs';
import { LANGUAGES } from '../../lib/languages.mjs';
import { SEGMENTS, leadCard, answersLine } from '../../lib/leads.mjs';

const reply = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});
const clip = (v, n = 200) => String(v ?? '').trim().slice(0, n);

export default async (req) => {
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  let body;
  try { body = await req.json(); } catch { return reply({ error: 'Send JSON.' }, 400); }

  // Bots fill the hidden "company" field; pretend it worked.
  if (body.company) return reply({ ok: true });

  const quiz = clip(body.quiz, 30);
  if (!SEGMENTS[quiz]) return reply({ error: 'Unknown form.' }, 400);

  const contact = { name: clip(body.name, 80), email: clip(body.email, 120).toLowerCase(), phone: clip(body.phone, 30) };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email);
  const phoneOk = contact.phone.replace(/\D/g, '').length >= 10;
  if (quiz === 'market-report') {
    if (!emailOk) return reply({ error: 'Enter a valid email address.' }, 422);
  } else if (!contact.name || (!emailOk && !phoneOk)) {
    return reply({ error: 'Add your first name and an email or mobile number.' }, 422);
  }

  const answers = {};
  for (const [k, v] of Object.entries(body.answers || {}).slice(0, 12)) answers[clip(k, 30)] = clip(v, 200);
  const card = leadCard(quiz, answers, contact, site.agent.shortName);
  const languages = LANGUAGES;
  const language = languages.includes(body.language) ? body.language : '';
  // HOT-lead emails go to everyone on the team (config: agent.notifyEmails), or the main email.
  const notify = (site.agent.notifyEmails?.length ? site.agent.notifyEmails : [site.agent.email]).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '')).slice(0, 5);

  const row = {
    received: new Date().toISOString(),
    score: card.score,
    segment: SEGMENTS[quiz],
    name: contact.name,
    email: emailOk ? contact.email : '',
    phone: contact.phone,
    area: [answers.address, answers.zip].filter(Boolean).join(', '),
    answers: answersLine(answers),
    opener: card.opener,
    nextStep: card.next,
    page: clip(body.page, 200),
    agent: site.agent.name,
    language,
    assignedTo: '',
    notify,
  };

  const url = process.env.SHEET_WEBHOOK_URL;
  if (!url) {
    console.error('SHEET_WEBHOOK_URL is not set; lead not saved', row.segment, row.score);
    return reply({ error: `We couldn't save that. Call or text ${site.agent.phone} instead.` }, 503);
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: process.env.SHEET_SECRET || '', lead: row }),
      redirect: 'follow',
    });
    const text = await res.text();
    if (!res.ok || /"ok"\s*:\s*false/.test(text)) throw new Error(`Sheet ${res.status}: ${text.slice(0, 120)}`);
  } catch (err) {
    console.error(err);
    return reply({ error: `We couldn't save that. Call or text ${site.agent.phone} instead.` }, 502);
  }
  return reply({ ok: true, score: card.score });
};

export const config = { path: '/api/lead' };
