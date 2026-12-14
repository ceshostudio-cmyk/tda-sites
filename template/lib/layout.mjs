// Shared page chrome for the build script and the server-rendered listing page.
import config from '../site.config.mjs';
import { LANGUAGES } from './languages.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ldScript = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
export const usd = (n) => (n ? `$${Math.round(n).toLocaleString('en-US')}` : '');

const fontParam = (name, axes) => `family=${name.replace(/ /g, '+')}:${axes}`;

export function themeCss(t = config.theme) {
  return `:root{--ink:${t.ink};--accent:${t.accent};--accent-ink:${t.accentInk};--sun:${t.sun};--fog:${t.fog};--line:${t.line};--muted:${t.muted};--paper:#fff;--display:"${t.displayFont}",ui-sans-serif,system-ui,sans-serif;--body:"${t.bodyFont}",ui-sans-serif,system-ui,sans-serif}`;
}

// What the browser script needs: quiz content, search areas, contact info.
export function clientData() {
  const a = config.agent;
  return {
    agent: { name: a.name, shortName: a.shortName, voice: a.voice, phone: a.phone, phoneE164: a.phoneE164, textOk: a.textOk, bookingUrl: a.bookingUrl, city: a.city },
    neighborhoods: config.neighborhoods.map((n) => ({ slug: n.slug, name: n.name, city: n.city, medianPrice: n.medianPrice, match: n.match })),
    budgets: config.matchBudgets.map((b) => ({ label: b.label, min: b.min, max: Number.isFinite(b.max) ? b.max : null })),
    areas: config.matchAreas,
    languages: LANGUAGES,
  };
}

export function head({ title, description, path = '/', ld = [], noindex }) {
  const site = config.site;
  const indexable = process.env.INDEXABLE === 'true' && !noindex;
  const t = config.theme;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${indexable ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(site.url + path)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(config.agent.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(site.url + path)}">
<meta name="theme-color" content="${esc(t.ink)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fontParam(t.displayFont, t.displayAxes || 'wght@500;600;700')}&${fontParam(t.bodyFont, t.bodyAxes || 'ital,wght@0,400;0,600;1,400')}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<style>${themeCss()}</style>
${ld.map(ldScript).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>`;
}

export function header(active = '') {
  const a = config.agent;
  const link = (href, label, key) => `<li><a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a></li>`;
  return `<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="/">${esc(a.name)}</a>
    <nav aria-label="Main">
      <ul>
        ${link('/sell/', 'Sell', 'sell')}
        ${link('/#search', 'Buy', 'buy')}
        ${link('/neighborhoods/', 'Neighborhoods', 'hoods')}
        ${link('/sold/', 'Sold', 'sold')}
        ${link('/#about', 'About', 'about')}
      </ul>
    </nav>
    <button type="button" class="btn btn-sm" data-quiz="seller">What's my home worth?</button>
  </div>
</header>`;
}

// California requires each agent's license number on their website.
export function licenses() {
  const out = [];
  if (config.agent.dre) out.push(`CalDRE #${config.agent.dre}`);
  (config.about.people || []).filter((p) => p.dre).forEach((p) => out.push(`${p.name}, CalDRE #${p.dre}`));
  return out;
}

export function footer() {
  const a = config.agent;
  const year = new Date().getFullYear();
  return `<footer class="foot" id="contact">
  <div class="wrap foot-in">
    <div>
      <p class="foot-name">${esc(a.name)}</p>
      <p>${esc(a.brokerage)}${a.office ? `<br>${esc(a.office)}` : ''}</p>
    </div>
    <div>
      <p><a href="tel:${esc(a.phoneE164)}">${esc(a.phone)}</a>${a.textOk ? ` <span class="sep">or</span> <a href="sms:${esc(a.phoneE164)}">text</a>` : ''}</p>
      <p><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></p>
    </div>
    <div class="foot-legal">
      ${licenses().map((l) => `<p>${esc(l)}</p>`).join('')}
      <p>Equal Housing Opportunity. <a href="/privacy/">Privacy policy</a></p>
      <p>&copy; ${year} ${esc(a.name)}</p>
    </div>
  </div>
</footer>
<dialog id="quiz-dialog" aria-label="Quiz">
  <div class="qd-in"><button type="button" class="qd-close" data-close aria-label="Close">Close</button><div id="quiz-dialog-body"></div></div>
</dialog>
<script>window.SITE=${JSON.stringify(clientData()).replace(/</g, '\\u003c')};</script>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

export { config };
