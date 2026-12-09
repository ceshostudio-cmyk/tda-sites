// GET /api/listings
//   ?mode=search&zip=92618,92620&maxPrice=2000000&minBeds=3&page=1  → homes for sale
//   ?mode=listed  → the agent's active listings (agent.mlsAgents in site.config.mjs)
//   ?mode=sold&per=24&page=2 → the agent's recent sales (per: 8 or 24)
import { repliers, normalize, mlsDisclaimer, ConfigError, SANDBOX } from '../../lib/repliers.mjs';
import site from '../../site.config.mjs';

const json = (body, status = 200, cache = true) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    // Cache at Netlify's edge so repeat visits don't hit Repliers every time.
    'Netlify-CDN-Cache-Control': cache ? 'public, s-maxage=600, stale-while-revalidate=3600' : 'no-store',
    'Cache-Control': 'public, max-age=60',
  },
});

const int = (v, min, max) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

const FIELDS = [
  'mlsNumber', 'status', 'lastStatus', 'listPrice', 'soldPrice', 'soldDate', 'listDate',
  'address', 'details.numBedrooms', 'details.numBathrooms', 'details.sqft', 'details.propertyType', 'images[1]', 'agents', 'office',
].join(',');

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405, false);
  const q = new URL(req.url).searchParams;
  const mode = q.get('mode') || 'search';
  const params = { fields: FIELDS };

  if (mode === 'search') {
    const zips = (q.get('zip') || '').split(',').map((z) => z.trim()).filter((z) => /^\d{5}$/.test(z)).slice(0, 20);
    Object.assign(params, {
      status: 'A',
      zip: zips.length ? zips : undefined,
      maxPrice: int(q.get('maxPrice'), 1, 100000000),
      minBedrooms: int(q.get('minBeds'), 1, 10),
      pageNum: int(q.get('page'), 1, 50) || 1,
      resultsPerPage: 24,
      sortBy: 'createdOnDesc',
    });
  } else if (mode === 'listed' || mode === 'sold') {
    const agents = (process.env.TEAM_AGENTS ? process.env.TEAM_AGENTS.split(',') : site.agent.mlsAgents || []).map((s) => s.trim()).filter(Boolean);
    if (!agents.length) return json({ configured: false, listings: [] }, 200, false);
    // The /sold/ page asks for 24 at a time with ?per=24&page=N; the homepage takes 8.
    Object.assign(params, { agent: agents, resultsPerPage: q.get('per') === '24' ? 24 : 8, pageNum: int(q.get('page'), 1, 50) || 1 });
    if (mode === 'listed') Object.assign(params, { status: 'A', sortBy: 'createdOnDesc' });
    else Object.assign(params, { status: 'U', lastStatus: 'Sld', sortBy: 'soldDateDesc' });
  } else {
    return json({ error: 'Unknown mode' }, 400, false);
  }

  try {
    if (SANDBOX) { delete params.zip; delete params.agent; }
    const data = await repliers('/listings', params);
    const listings = (data && Array.isArray(data.listings) ? data.listings : []).map(normalize);
    return json({
      configured: true,
      sample: SANDBOX,
      count: data ? data.count || listings.length : 0,
      page: data ? data.page || params.pageNum : 1,
      numPages: data ? data.numPages || 1 : 1,
      listings,
      disclaimer: mlsDisclaimer(),
    });
  } catch (err) {
    if (err instanceof ConfigError) return json({ configured: false, listings: [] }, 200, false);
    console.error(err);
    return json({ error: 'Listings are unavailable right now.' }, 502, false);
  }
};

export const config = { path: '/api/listings' };
