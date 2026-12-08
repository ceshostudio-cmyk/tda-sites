// Shared Repliers helpers. Runs only on the server (Netlify Functions),
// so the API key never reaches the browser.

const API = 'https://api.repliers.io';
const CDN = 'https://cdn.repliers.io/';

// MLS display text. Confirm the exact wording against the current CRMLS IDX
// rules before launch; it lives here so there is one place to change it.
export const MLS_NAME = 'California Regional Multiple Listing Service, Inc. (CRMLS)';
export function mlsDisclaimer(date = new Date()) {
  const d = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });
  return `Based on information from ${MLS_NAME} as of ${d}. This information is for your personal, non-commercial use and may not be used for any purpose other than to identify prospective properties you may be interested in purchasing. Display of MLS data is deemed reliable but is not guaranteed accurate by the MLS. Buyers are responsible for verifying the accuracy of all information and should investigate the data themselves or retain appropriate professionals.`;
}

export class ConfigError extends Error {}

// Demo mode for a Repliers sandbox key: the sandbox has sample listings that
// aren't in Orange County, so location and agent filters are dropped and every
// page says the listings are samples. Never set this with a live CRMLS key.
export const SANDBOX = process.env.REPLIERS_SANDBOX === 'true';

export async function repliers(path, params = {}) {
  const key = process.env.REPLIERS_API_KEY;
  if (!key) throw new ConfigError('REPLIERS_API_KEY is not set');
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v)) v.forEach((x) => qs.append(k, String(x)));
    else qs.append(k, String(v));
  }
  if (process.env.REPLIERS_BOARD_ID) qs.append('boardId', process.env.REPLIERS_BOARD_ID);
  const res = await fetch(`${API}${path}${qs.size ? `?${qs}` : ''}`, {
    headers: { 'REPLIERS-API-KEY': key, Accept: 'application/json' },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Repliers ${res.status}`);
  return res.json();
}

const num = (v) => {
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return Number.isFinite(n) && n > 0 ? n : null;
};
const str = (v) => (v === undefined || v === null ? '' : String(v).trim());

export function imageUrl(path, size = 'medium') {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return `${CDN}${String(path).replace(/^\/+/, '')}?class=${size}`;
}

// Turns a raw Repliers listing into the small shape the site uses.
export function normalize(l) {
  const a = l.address || {};
  const d = l.details || {};
  const line1 = [str(a.streetNumber), str(a.streetName), str(a.streetSuffix)].filter(Boolean).join(' ')
    + (str(a.unitNumber) ? ` #${str(a.unitNumber)}` : '');
  const sold = str(l.lastStatus) === 'Sld' || num(l.soldPrice) !== null;
  // Plain counts only. The "Plus" fields mean different things across MLSs,
  // and adding them is how bath counts end up doubled. Check against a real
  // CRMLS listing once live data is on.
  const beds = num(d.numBedrooms);
  const baths = num(d.numBathrooms);
  const agents = Array.isArray(l.agents) ? l.agents : [];
  const office = (l.office && str(l.office.brokerageName)) || '';
  return {
    mls: str(l.mlsNumber),
    sold,
    price: sold ? num(l.soldPrice) ?? num(l.listPrice) : num(l.listPrice),
    listPrice: num(l.listPrice),
    soldPrice: num(l.soldPrice),
    soldDate: str(l.soldDate) || null,
    listDate: str(l.listDate) || null,
    address: line1 || 'Address withheld',
    city: str(a.city),
    state: str(a.state) || 'CA',
    zip: str(a.zip),
    beds,
    baths,
    sqft: num(d.sqft) ?? null,
    type: str(d.propertyType),
    style: str(d.style),
    year: num(d.yearBuilt),
    description: str(d.description),
    lat: num(l.map && l.map.latitude),
    lng: l.map && Number.isFinite(parseFloat(l.map.longitude)) ? parseFloat(l.map.longitude) : null,
    photos: (Array.isArray(l.images) ? l.images : []).map((p) => imageUrl(p, 'large')),
    thumb: Array.isArray(l.images) && l.images[0] ? imageUrl(l.images[0], 'medium') : '',
    agent: agents[0] ? str(agents[0].name) : '',
    office,
  };
}

// "1,850" style formatting shared by both functions.
export const fmtNum = (n) => (n === null || n === undefined ? '' : Math.round(n).toLocaleString('en-US'));
export const fmtUsd = (n) => (n === null || n === undefined ? '' : `$${fmtNum(n)}`);
export function courtesy(h) {
  const who = [h.agent, h.office].filter(Boolean).join(', ');
  return who ? `Listing courtesy of ${who}` : '';
}
