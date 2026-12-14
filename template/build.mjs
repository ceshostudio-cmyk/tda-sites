// Builds the static pages from site.config.mjs into public/.
// Netlify runs this on every deploy: `node build.mjs`. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { head, header, footer, esc, usd, config } from './lib/layout.mjs';

const OUT = path.resolve('public');
const a = config.agent;
const we = a.voice === 'I' ? { we: 'I', us: 'me', our: 'my' } : { we: 'we', us: 'us', our: 'our' };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function write(rel, html) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const agentLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': `${config.site.url}/#agent`,
  name: a.name,
  url: config.site.url,
  telephone: a.phoneE164,
  email: a.email,
  areaServed: [...new Set(config.searchAreas.map((s) => s.name))],
  parentOrganization: { '@type': 'RealEstateAgent', name: a.brokerage },
  ...(a.office ? { address: { '@type': 'PostalAddress', streetAddress: a.office } } : {}),
};
const faqLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

/* ---------- shared sections ---------- */

function proofList() {
  if (!config.proof.length) return '';
  return `<dl class="proof">${config.proof.map((p) => `<div><dt>${esc(p.label)}</dt><dd>${esc(p.value)}</dd></div>`).join('')}</dl>
  <p class="proof-src">Sources: ${esc([...new Set(config.proof.map((p) => p.source))].join(', '))}.</p>`;
}

function quizCard(id, heading) {
  return `<div class="quiz-card" id="${id}" data-quiz-inline="seller" aria-labelledby="${id}-h">
    <h2 id="${id}-h" class="quiz-title">${esc(heading)}</h2>
    <noscript><p>Call or text <a href="tel:${esc(a.phoneE164)}">${esc(a.phone)}</a> for a free home value.</p></noscript>
  </div>`;
}

function faqBlock(items, title) {
  if (!items.length) return '';
  return `<section class="wrap faq" aria-labelledby="faq-h">
    <h2 id="faq-h">${esc(title)}</h2>
    <div class="faq-list">${items.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </section>`;
}

function reportBlock(source) {
  const r = config.marketReport;
  if (!r.enabled) return '';
  return `<section class="report" aria-labelledby="report-h-${source}">
    <div class="wrap report-in">
      <div>
        <h2 id="report-h-${source}">${esc(r.title)}</h2>
        <p>${esc(r.body)}</p>
      </div>
      <form class="report-form" data-lead="market-report" data-source="${esc(source)}">
        <label for="re-${source}">Email</label>
        <div class="row">
          <input id="re-${source}" name="email" type="email" autocomplete="email" required>
          <button class="btn" type="submit">Send me the report</button>
        </div>
        <input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-msg" role="status"></p>
      </form>
    </div>
  </section>`;
}

function soldBlock() {
  return `<section class="wrap sold" id="sold" aria-labelledby="sold-h" hidden data-team-sold>
    <div class="sec-head"><h2 id="sold-h">Recently sold by ${esc(a.voice === 'I' ? 'me' : 'the team')}</h2><a class="link" href="/sold/">All sold homes</a></div>
    <div class="grid" data-grid></div>
    <p class="mls-disc" data-disc></p>
  </section>`;
}

function planBlock(link) {
  const p = config.sellPlan;
  return `<section class="plan" aria-labelledby="plan-h">
    <div class="wrap plan-in">
      <div class="plan-head">
        <h2 id="plan-h">${esc(p.title)}</h2>
        <p>${esc(p.intro)}</p>
        ${link ? '<p><a class="link" href="/sell/">See how we sell homes</a></p>' : ''}
      </div>
      <ul class="plan-list">${p.steps.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('')}</ul>
    </div>
  </section>`;
}

/* ---------- homepage ---------- */

// Homepage sections below the hero. Each agent's config sets which ones show
// and in what order with `sections: [...]`. Leave a key out to hide it.
// The hero (with the home-value quiz) always comes first.
const HOME_SECTIONS = {
  paths: () => `<section class="wrap paths" aria-labelledby="paths-h">
    <h2 id="paths-h">Where are you right now?</h2>
    <ul class="paths-list">
      <li><p class="path-for">Selling</p><h3>What's my home worth?</h3><p>Recent sales near you and the timing that fits your plans.</p><button type="button" class="link-btn" data-quiz="seller">Start the home check</button></li>
      <li><p class="path-for">Buying</p><h3>Which neighborhood fits you?</h3><p>Match your budget and priorities to ${config.neighborhoods.length} neighborhoods ${we.we} know well.</p><button type="button" class="link-btn" data-quiz="match">Find my neighborhood</button></li>
      <li><p class="path-for">First home</p><h3>Am I ready to buy?</h3><p>Ready: plan your search. Not yet: get the steps to get there.</p><button type="button" class="link-btn" data-quiz="ready">Check my readiness</button></li>
    </ul>
  </section>`,

  search: () => `<section class="search" id="search" aria-labelledby="search-h">
    <div class="wrap">
      <div class="sec-head"><h2 id="search-h">Homes for sale</h2></div>
      <form class="search-form" data-search-form>
        <label>City<select name="zip"><option value="">All areas</option>${config.searchAreas.map((s) => `<option value="${esc(s.zips.join(','))}">${esc(s.name)}</option>`).join('')}</select></label>
        <label>Max price<select name="maxPrice"><option value="">Any</option>${[800000, 1000000, 1500000, 2000000, 3000000, 5000000].map((v) => `<option value="${v}">${usd(v)}</option>`).join('')}</select></label>
        <label>Beds<select name="minBeds"><option value="">Any</option>${[2, 3, 4, 5].map((v) => `<option value="${v}">${v}+</option>`).join('')}</select></label>
        <button class="btn" type="submit">Search homes</button>
      </form>
      <p class="search-count" role="status" aria-live="polite" data-count></p>
      <div class="grid" data-grid></div>
      <p class="more"><button type="button" class="btn btn-line" data-more hidden>Show more homes</button></p>
      <p class="mls-disc" data-disc></p>
    </div>
  </section>`,

  plan: () => planBlock(true),

  hoods: () => {
    const n = config.neighborhoods;
    if (!n.length) return '';
    return `<section class="wrap hoods" aria-labelledby="hoods-h">
    <div class="sec-head"><h2 id="hoods-h">Neighborhood guides</h2><a class="link" href="/neighborhoods/">All neighborhoods</a></div>
    <ul class="hood-list">${n.map((h) => `<li><a href="/neighborhoods/${h.slug}/"><span class="hood-city">${esc(h.city)}</span><span class="hood-name">${esc(h.name)}</span><span class="hood-sum">${esc(h.summary)}</span>${h.medianPrice ? `<span class="hood-fig">Median sale ${usd(h.medianPrice)}</span>` : ''}</a></li>`).join('')}</ul>
  </section>`;
  },

  sold: () => soldBlock(),

  reviews: () => (config.reviews.length ? `<section class="reviews" aria-labelledby="rev-h">
    <div class="wrap">
      <h2 id="rev-h">What clients say</h2>
      <ul class="rev-list">${config.reviews.map((r) => `<li><blockquote>${esc(r.quote)}</blockquote><p>${esc([r.who, `${r.source} review`].filter(Boolean).join(', '))}</p></li>`).join('')}</ul>
      ${config.reviewsLink ? `<p><a class="link link-light" href="${esc(config.reviewsLink.url)}">${esc(config.reviewsLink.label)}</a></p>` : ''}
    </div>
  </section>` : ''),

  about: () => `<section class="wrap about" id="about" aria-labelledby="about-h">
    ${a.photo ? `<img class="about-photo" src="${esc(a.photo)}" alt="${esc(a.photoAlt)}" width="1000" height="1000" loading="lazy">` : ''}
    ${config.about.people.some((p) => p.photo) ? `<ul class="team">${config.about.people.map((p) => `<li>
      ${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" width="600" height="750" loading="lazy">` : ''}
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.role)}${p.dre ? `, CalDRE #${esc(p.dre)}` : ''}</p>
      ${p.note ? `<p>${esc(p.note)}</p>` : ''}
      ${p.phone ? `<p><a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${esc(p.phone)}</a></p>` : ''}
    </li>`).join('')}</ul>` : ''}
    <div class="about-copy">
      <h2 id="about-h">${esc(config.about.title)}</h2>
      <p>${esc(config.about.body)}</p>
      ${config.about.people.length && !config.about.people.some((p) => p.photo) ? `<ul class="people">${config.about.people.map((p) => `<li><strong>${esc(p.name)}</strong> ${esc(p.role)}${p.note ? `. ${esc(p.note)}` : ''}</li>`).join('')}</ul>` : ''}
      <div class="about-cols">
        ${config.services.length ? `<div><h3>How ${we.we} help</h3><ul>${config.services.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
        ${config.about.recognition.length ? `<div><h3>Recognition</h3><ul>${config.about.recognition.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
      </div>
      <p class="actions"><a class="btn" href="tel:${esc(a.phoneE164)}">Call ${esc(a.phone)}</a>${a.textOk ? ` <a class="btn btn-line" href="sms:${esc(a.phoneE164)}">Text ${esc(we.us)}</a>` : ''}</p>
    </div>
  </section>`,

  report: () => reportBlock('home'),

  faq: () => faqBlock(config.faq, 'Questions clients ask'),
};

const DEFAULT_SECTIONS = ['paths', 'search', 'plan', 'hoods', 'sold', 'reviews', 'about', 'report', 'faq'];

function homeSections() {
  const list = config.sections ?? DEFAULT_SECTIONS;
  const unknown = list.filter((k) => !HOME_SECTIONS[k]);
  if (unknown.length) {
    throw new Error(`site.config.mjs sections: unknown "${unknown.join('", "')}". Use any of: ${Object.keys(HOME_SECTIONS).join(', ')}.`);
  }
  const dupes = list.filter((k, i) => list.indexOf(k) !== i);
  if (dupes.length) throw new Error(`site.config.mjs sections: "${dupes.join('", "')}" listed twice.`);
  const hidden = DEFAULT_SECTIONS.filter((k) => !list.includes(k));
  if (hidden.length) console.log(`Homepage sections hidden: ${hidden.join(', ')}.`);
  return list;
}

function home() {
  const list = homeSections();
  const body = `
<main id="main">
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <h1>${esc(config.hero.headline)}</h1>
        <p class="lede">${esc(config.hero.sub)}</p>
        ${proofList()}
        ${a.languages ? `<p class="lang">${esc(a.languages)}</p>` : ''}
      </div>
      ${quizCard('home-check', "What's your home worth, and when should you sell?")}
    </div>
  </section>

  ${list.map((k) => HOME_SECTIONS[k]()).filter(Boolean).join('\n\n  ')}
</main>`;
  const showFaq = list.includes('faq') && config.faq.length;
  return head({ title: config.site.title, description: config.site.description, path: '/', ld: [agentLd, ...(showFaq ? [faqLd(config.faq)] : [])] })
    + header('') + body + footer();
}

/* ---------- sell page ---------- */

function sell() {
  const title = `Sell your home in ${a.city} | ${a.name}`;
  const body = `
<main id="main">
  <section class="hero hero-sell">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <h1>Selling in ${esc(a.city)}? Here's how ${we.we}'ll sell your home.</h1>
        <p class="lede">${esc(config.sellPlan.intro)}</p>
        ${proofList()}
      </div>
      ${quizCard('sell-check', 'Find out what your home is worth, and when to sell.')}
    </div>
  </section>
  ${planBlock(false)}
  ${config.services.length ? `<section class="wrap services" aria-labelledby="svc-h"><h2 id="svc-h">How ${we.we} can help</h2><ul class="svc-list">${config.services.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>` : ''}
  ${soldBlock()}
  ${faqBlock(config.sellerFaq, 'Seller questions')}
  <section class="wrap closer"><h2>Find out what your home is worth.</h2><p>Takes about a minute. ${a.textOk ? `${cap(we.we)}'ll text you the result if you leave a number.` : ''}</p><button type="button" class="btn" data-quiz="seller">Start my home check</button></section>
</main>`;
  return head({ title, description: `How ${a.name} prices, prepares and markets homes in ${a.city}. Get your home value and timing in about a minute.`, path: '/sell/', ld: [agentLd, ...(config.sellerFaq.length ? [faqLd(config.sellerFaq)] : [])] })
    + header('sell') + body + footer();
}

/* ---------- neighborhoods ---------- */

function hoodFaq(h) {
  const out = [];
  if (h.medianPrice) out.push({ q: `How much does a home cost in ${h.name}?`, a: `The median sale price in ${h.name} is ${usd(h.medianPrice)}${h.medianNote ? ` (${h.medianNote.replace(/\.$/, '')})` : ''}. Prices vary by home type, size and tract; ask ${a.name} for recent sales that match what you want.` });
  if (h.schools.length) out.push({ q: `What schools serve ${h.name}?`, a: `${h.name} is in the ${h.district}. ${h.schools.map(([s, g, r]) => `${s} (${g}, GreatSchools ${r})`).join('; ')}. ${h.schoolsNote} Confirm assignments with the district before you buy.` });
  if (h.hoa) out.push({ q: `What are HOA fees like in ${h.name}?`, a: `${h.hoa} Dues vary by tract, so confirm with the HOA before you buy.` });
  if (h.amenities) out.push({ q: `What parks and amenities are in ${h.name}?`, a: h.amenities });
  return out;
}

function hoodPage(h) {
  const faq = hoodFaq(h);
  const path = `/neighborhoods/${h.slug}/`;
  const title = `Living in ${h.name}, ${h.city}: homes, schools and HOA | ${a.name}`;
  const placeLd = { '@context': 'https://schema.org', '@type': 'Place', name: `${h.name}, ${h.city}, CA`, description: h.summary };
  const body = `
<main id="main" class="hood-page">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/neighborhoods/">Neighborhoods</a> <span aria-hidden="true">/</span> ${esc(h.name)}</nav>
  </div>
  <section class="wrap hood-top">
    <div class="hood-intro">
      <p class="hood-city">${esc(h.city)}</p>
      <h1>Living in ${esc(h.name)}</h1>
      <p class="lede">${esc(h.summary)}</p>
      <p class="updated">Updated ${esc(config.neighborhoodsUpdated)} by ${esc(a.name)}</p>
    </div>
    <aside class="snapshot" aria-labelledby="snap-h" data-snapshot="${esc(h.zips.join(','))}">
      <h2 id="snap-h">Market snapshot</h2>
      <dl class="snap-figs">
        ${h.medianPrice ? `<div><dt>Median sale price</dt><dd>${usd(h.medianPrice)}</dd></div>` : ''}
        ${h.agentSales ? `<div><dt>${esc(a.voice === 'I' ? 'My' : 'Our')} sales here</dt><dd>${esc(h.agentSales)}</dd></div>` : ''}
      </dl>
      <p class="snap-src">${esc([h.medianNote, h.agentSalesNote].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(' '))}</p>
      <div class="snap-live" data-live hidden>
        <h3>Last 6 months in ZIP ${esc(h.zips.join(', '))}</h3>
        <dl class="snap-figs" data-figs></dl>
        <p class="snap-src" data-src></p>
      </div>
      <button type="button" class="btn" data-quiz="seller">Own here? Get your home value</button>
    </aside>
  </section>

  <section class="wrap hood-facts">
    ${h.schools.length ? `<div class="schools">
      <h2>Schools</h2>
      <p>${esc(h.district)}</p>
      <table><thead><tr><th scope="col">School</th><th scope="col">Grades</th><th scope="col">GreatSchools</th></tr></thead>
      <tbody>${h.schools.map(([s, g, r]) => `<tr><th scope="row">${esc(s)}</th><td>${esc(g)}</td><td>${esc(r)}</td></tr>`).join('')}</tbody></table>
      <p class="note">${esc(h.schoolsNote)} Confirm schools with the district before you buy.</p>
    </div>` : ''}
    <div class="hood-side">
      ${h.hoa ? `<h2>HOA</h2><p>${esc(h.hoa)}</p>` : ''}
      ${h.amenities ? `<h2>Parks and amenities</h2><p>${esc(h.amenities)}</p>` : ''}
    </div>
  </section>

  <section class="search hood-listings" aria-labelledby="hl-h" data-hood-listings="${esc(h.zips.join(','))}">
    <div class="wrap">
      <div class="sec-head"><h2 id="hl-h">Homes for sale near ${esc(h.name)}</h2></div>
      <p class="search-count" role="status" aria-live="polite" data-count></p>
      <div class="grid" data-grid></div>
      <p class="mls-disc" data-disc></p>
    </div>
  </section>

  <section class="wrap closer">
    <h2>Not sure ${esc(h.name)} is the one?</h2>
    <p>Answer four questions about budget and priorities and see which neighborhood fits.</p>
    <button type="button" class="btn" data-quiz="match">Find my neighborhood</button>
  </section>

  ${faqBlock(faq, `${h.name} questions`)}
  ${reportBlock(h.slug)}
</main>`;
  return head({ title, description: `${h.summary} Median sale price, schools, HOA and homes for sale in ${h.name}, ${h.city}.`, path, ld: [placeLd, faqLd(faq)] })
    + header('hoods') + body + footer();
}

function hoodIndex() {
  const n = config.neighborhoods;
  const body = `
<main id="main">
  <section class="wrap page-head">
    <h1>Neighborhood guides</h1>
    <p class="lede">The communities ${a.voice === 'I' ? 'I know' : 'we know'} best, with prices, schools, HOA and homes for sale.</p>
    <button type="button" class="btn" data-quiz="match">Find my neighborhood</button>
  </section>
  <section class="wrap hoods"><ul class="hood-list">${n.map((h) => `<li><a href="/neighborhoods/${h.slug}/"><span class="hood-city">${esc(h.city)}</span><span class="hood-name">${esc(h.name)}</span><span class="hood-sum">${esc(h.summary)}</span>${h.medianPrice ? `<span class="hood-fig">Median sale ${usd(h.medianPrice)}</span>` : ''}</a></li>`).join('')}</ul></section>
  ${reportBlock('neighborhoods')}
</main>`;
  return head({ title: `Neighborhood guides | ${a.name}`, description: `Prices, schools, HOA and homes for sale in ${n.map((h) => h.name).join(', ')}.`, path: '/neighborhoods/' })
    + header('hoods') + body + footer();
}

/* ---------- sold page ---------- */

function soldPage() {
  const mine = a.voice === 'I' ? 'I' : 'we';
  const body = `
<main id="main">
  <section class="wrap page-head">
    <h1>Homes ${mine}'ve sold</h1>
    <p class="lede">Recent sales by ${esc(a.name)}${a.city ? ` in ${esc(a.city)} and across ${esc(a.region || 'the area')}` : ''}, straight from the MLS.</p>
    <button type="button" class="btn" data-quiz="seller">What's my home worth?</button>
  </section>
  <section class="wrap sold-page" aria-labelledby="sp-h" data-sold-page>
    <h2 id="sp-h" class="visually-hidden">Sold homes</h2>
    <p class="search-count" role="status" aria-live="polite" data-count>Loading sold homes…</p>
    <div class="grid" data-grid></div>
    <p class="more"><button type="button" class="btn btn-line" data-more hidden>Show more sold homes</button></p>
    <p class="mls-disc" data-disc></p>
  </section>
  <section class="wrap closer">
    <h2>Thinking about selling?</h2>
    <p>See what homes near you sold for and the timing that fits your plans. Takes about a minute.</p>
    <button type="button" class="btn" data-quiz="seller">Start my home check</button>
  </section>
</main>`;
  return head({ title: `Homes sold by ${a.name}${a.city ? ` in ${a.city}` : ''}`, description: `Recent home sales by ${a.name}${a.city ? ` in ${a.city} and ${a.region || 'nearby'}` : ''}, from the MLS. Find out what your home is worth.`, path: '/sold/', ld: [agentLd] })
    + header('sold') + body + footer();
}

/* ---------- privacy policy ---------- */

// Plain-language policy for what these sites actually collect. Update PRIVACY_UPDATED
// whenever the wording or the data the site collects changes.
const PRIVACY_UPDATED = 'December 8, 2026';
const PROVIDER = 'célabs';

function privacy() {
  const who = a.name;
  const langs = true; // every quiz asks for an optional second language
  const body = `
<main id="main" class="wrap legal">
  <h1>Privacy policy</h1>
  <p class="updated">Effective ${esc(PRIVACY_UPDATED)}</p>
  <p>This website belongs to ${esc(who)}${a.brokerage ? `, affiliated with ${esc(a.brokerage)}` : ''}. This page explains what information the site collects, why, and the choices you have. Questions? Email <a href="mailto:${esc(a.email)}">${esc(a.email)}</a> or call <a href="tel:${esc(a.phoneE164)}">${esc(a.phone)}</a>.</p>

  <h2>What we collect</h2>
  <ul>
    <li><strong>What you type into a form or quiz:</strong> your first name, email, mobile number, your answers (for example ZIP code, home type, budget or timeline)${langs ? ', a second language you speak' : ''}, and the page you were on.</li>
    <li><strong>Market report signups:</strong> your email address.</li>
    <li><strong>Basic technical data:</strong> like any website, our hosting provider receives your IP address and browser details when pages load. We don't use advertising or tracking cookies, and we don't run analytics that follow you across other sites.</li>
  </ul>
  <p>You can use the quizzes and see your results without giving any contact information.</p>

  <h2>How we use it</h2>
  <ul>
    <li>To answer your request, send your results and follow up by email, phone or text.</li>
    <li>To send the monthly market report, if you signed up for it.</li>
    <li>To keep the site working and secure.</li>
  </ul>
  <p>We do not sell your personal information, and we do not share it for advertising.</p>

  <h2>Who helps us run the site</h2>
  <p>These service providers handle information only to provide their service to ${esc(who)}:</p>
  <ul>
    <li><strong>${esc(PROVIDER)}</strong> builds and maintains this website and its lead tools.</li>
    <li><strong>Netlify</strong> hosts the website.</li>
    <li><strong>Google</strong> stores form submissions in Google Sheets and serves the site's fonts.</li>
    <li><strong>Repliers</strong> supplies the MLS listing data shown on the site. It does not receive the information you type into forms.</li>
  </ul>
  <p>We may also disclose information if the law requires it.</p>

  <h2>Texts and emails</h2>
  <p>If you give us your mobile number, we may text you about your request. Reply STOP to stop texts at any time. Every email has a way to unsubscribe, or you can ask us directly.</p>

  <h2>Your choices</h2>
  <p>You can ask to see, correct or delete the information we have about you by emailing <a href="mailto:${esc(a.email)}">${esc(a.email)}</a>. We'll respond within 45 days. California residents may have additional rights under state law, and we won't treat you differently for using them.</p>

  <h2>How long we keep it</h2>
  <p>We keep your information while we're helping you and for a reasonable time after, unless you ask us to delete it sooner or the law requires us to keep it longer.</p>

  <h2>Do Not Track</h2>
  <p>Because this site doesn't track you across other websites, it works the same whether or not your browser sends a Do Not Track signal.</p>

  <h2>Children</h2>
  <p>This site is meant for adults. We don't knowingly collect information from anyone under 16.</p>

  <h2>Changes</h2>
  <p>If we change this policy, we'll post the new version on this page with a new effective date.</p>

  <h2>Contact</h2>
  <p>${esc(who)}${a.office ? `<br>${esc(a.office)}` : ''}<br><a href="mailto:${esc(a.email)}">${esc(a.email)}</a><br><a href="tel:${esc(a.phoneE164)}">${esc(a.phone)}</a></p>
</main>`;
  return head({ title: `Privacy policy | ${a.name}`, description: `How ${a.name} collects and uses information on this website.`, path: '/privacy/' })
    + header('') + body + footer();
}

function notFound() {
  return head({ title: `Page not found | ${a.name}`, description: 'This page does not exist.', path: '/404', noindex: true })
    + header('') + `<main id="main" class="wrap page-head"><h1>This page doesn't exist.</h1><p class="lede">Try the homepage or call ${esc(a.phone)}.</p><p><a class="btn" href="/">Go to the homepage</a></p></main>` + footer();
}

/* ---------- write ---------- */

write('index.html', home());
write('sell/index.html', sell());
write('neighborhoods/index.html', hoodIndex());
config.neighborhoods.forEach((h) => write(`neighborhoods/${h.slug}/index.html`, hoodPage(h)));
write('sold/index.html', soldPage());
write('privacy/index.html', privacy());
write('404.html', notFound());

const urls = ['/', '/sell/', '/sold/', '/neighborhoods/', ...config.neighborhoods.map((h) => `/neighborhoods/${h.slug}/`), '/privacy/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${config.site.url}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', process.env.INDEXABLE === 'true'
  ? `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${config.site.url}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n');

console.log(`Built ${urls.length} pages for ${a.name}${process.env.INDEXABLE === 'true' ? '' : ' (noindex: set INDEXABLE=true to go public)'}.`);
