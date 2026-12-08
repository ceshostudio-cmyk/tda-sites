// GET /homes/:mls — listing detail page, rendered on the server so search
// engines and AI crawlers see the content and structured data.
import { repliers, normalize, mlsDisclaimer, courtesy, fmtNum, fmtUsd, ConfigError, SANDBOX } from '../../lib/repliers.mjs';
import { head, header, footer, esc, config as site } from '../../lib/layout.mjs';

const page = (body, status, cache = false) => new Response(body, {
  status,
  headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Netlify-CDN-Cache-Control': cache ? 'public, s-maxage=900, stale-while-revalidate=3600' : 'no-store',
    'Cache-Control': 'public, max-age=120',
  },
});

function message(title, text, status) {
  const a = site.agent;
  return page(head({ title: `${title} | ${a.name}`, description: text, path: '/homes/', noindex: true })
    + header('buy')
    + `<main id="main" class="wrap page-head"><h1>${esc(title)}</h1><p class="lede">${esc(text)}</p><p class="actions"><a class="btn" href="/#search">Search homes</a> <a class="btn btn-line" href="tel:${esc(a.phoneE164)}">Call ${esc(a.phone)}</a></p></main>`
    + footer(), status);
}

export default async (req, context) => {
  const mls = String(context.params?.mls || '').trim();
  if (!/^[A-Za-z0-9-]{3,30}$/.test(mls)) return message('This home is no longer listed.', 'It may have sold or been taken off the market.', 404);

  let raw;
  try {
    raw = await repliers(`/listings/${encodeURIComponent(mls)}`);
  } catch (err) {
    if (!(err instanceof ConfigError)) console.error(err);
    return message('Listing details are unavailable right now.', 'Try again in a few minutes, or call and we will send you the details.', 503);
  }
  if (!raw) return message('This home is no longer listed.', 'It may have sold or been taken off the market.', 404);

  const a = site.agent;
  const h = normalize(raw);
  const place = [h.city, [h.state, h.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const full = `${h.address}, ${place}`;
  const path = `/homes/${encodeURIComponent(h.mls)}`;
  const specs = [h.beds && `${fmtNum(h.beds)} bd`, h.baths && `${h.baths} ba`, h.sqft && `${fmtNum(h.sqft)} sq ft`].filter(Boolean).join(', ');
  const photos = h.photos;
  const facts = [
    h.beds && ['Beds', fmtNum(h.beds)], h.baths && ['Baths', String(h.baths)], h.sqft && ['Sq ft', fmtNum(h.sqft)],
    h.year && ['Built', String(h.year)], h.type && ['Type', h.type], ['MLS #', h.mls],
  ].filter(Boolean);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    url: site.site.url + path,
    name: full,
    ...(h.listDate ? { datePosted: h.listDate.slice(0, 10) } : {}),
    ...(photos[0] ? { image: photos.slice(0, 6) } : {}),
    about: {
      '@type': 'SingleFamilyResidence',
      address: { '@type': 'PostalAddress', streetAddress: h.address, addressLocality: h.city, addressRegion: h.state, postalCode: h.zip, addressCountry: 'US' },
      ...(h.beds ? { numberOfBedrooms: h.beds } : {}),
      ...(h.baths ? { numberOfBathroomsTotal: h.baths } : {}),
      ...(h.sqft ? { floorSize: { '@type': 'QuantitativeValue', value: h.sqft, unitCode: 'FTK' } } : {}),
      ...(h.lat && h.lng ? { geo: { '@type': 'GeoCoordinates', latitude: h.lat, longitude: h.lng } } : {}),
    },
    ...(!h.sold && h.price ? { offers: { '@type': 'Offer', price: h.price, priceCurrency: 'USD', availability: 'https://schema.org/InStock' } } : {}),
    provider: { '@type': 'RealEstateAgent', name: a.name, url: site.site.url, telephone: a.phoneE164 },
  };

  const img = (src, alt, eager) => `<img src="${esc(src)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  const status = h.sold ? `Sold${h.soldDate ? ` ${new Date(h.soldDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })}` : ''}` : 'For sale';
  const mail = `mailto:${a.email}?subject=${encodeURIComponent(`${full} (MLS ${h.mls})`)}`;

  const body = `
${SANDBOX ? '<p class="sample-bar">Demo: sample listing data from the MLS sandbox. This is not a real home for sale.</p>' : ''}
<main id="main" class="listing">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/#search">Homes for sale</a> <span aria-hidden="true">/</span> ${esc(h.city)}</nav>
    ${photos.length ? `<div class="gallery">${img(photos[0], `Front of ${h.address}`, true)}${photos.slice(1, 3).map((p, i) => img(p, `Photo ${i + 2} of ${h.address}`)).join('')}</div>` : ''}
    <div class="l-head">
      <div><p class="l-status">${esc(status)}</p><h1>${esc(h.address)}</h1><p>${esc(place)}</p></div>
      <p class="l-price">${esc(fmtUsd(h.price) || 'Price on request')}</p>
    </div>
    <dl class="l-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="l-body">
      <div>
        ${h.description ? `<h2>About this home</h2><p class="l-desc">${esc(h.description)}</p>` : ''}
        ${photos.length > 3 ? `<div class="l-more">${photos.slice(3, 27).map((p, i) => img(p, `Photo ${i + 4} of ${h.address}`)).join('')}</div>` : ''}
        ${courtesy(h) ? `<p class="mls-disc"><strong>${esc(courtesy(h))}.</strong></p>` : ''}
        <p class="mls-disc">${esc(mlsDisclaimer())}</p>
      </div>
      <aside class="l-ask" aria-labelledby="ask-h">
        <h2 id="ask-h">${h.sold ? 'What does this sale mean for your home?' : 'Want to see it?'}</h2>
        <p>${h.sold ? 'Find out what your home is worth based on sales like this one.' : 'Ask for a tour or how it compares with recent sales nearby.'}</p>
        ${h.sold ? '<button type="button" class="btn" data-quiz="seller">Get my home value</button>'
          : `<a class="btn" href="${a.textOk ? `sms:${esc(a.phoneE164)}` : `tel:${esc(a.phoneE164)}`}">${a.textOk ? 'Text' : 'Call'} ${esc(a.phone)}</a><a class="btn btn-line" href="${esc(mail)}">Email about this home</a>`}
      </aside>
    </div>
  </div>
</main>`;

  return page(head({
    title: `${h.address}, ${h.city} | ${h.sold ? 'Sold' : fmtUsd(h.price)} | ${a.name}`,
    description: `${h.sold ? 'Sold' : 'For sale'}: ${full}${specs ? `. ${specs}` : ''}.`,
    path,
    ld: [ld],
  }) + header('buy') + body + footer(), 200, true);
};

export const config = { path: '/homes/:mls' };
