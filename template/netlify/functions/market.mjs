// GET /api/market?zip=92618,92620
// Recent-sales snapshot for the seller quiz result and neighborhood pages:
// closed sales in the last 180 days (median, middle-half range, days on market,
// sale-to-list) plus the number of active listings.
import { repliers, mlsDisclaimer, ConfigError, SANDBOX } from '../../lib/repliers.mjs';

const DAYS = 180;
const json = (body, status = 200, cache = true) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Netlify-CDN-Cache-Control': cache ? 'public, s-maxage=21600, stale-while-revalidate=86400' : 'no-store',
    'Cache-Control': 'public, max-age=300',
  },
});

const num = (v) => { const n = typeof v === 'string' ? parseFloat(v) : v; return Number.isFinite(n) && n > 0 ? n : null; };
function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
const roundTo = (n, step) => (n === null ? null : Math.round(n / step) * step);

export function summarize(listings) {
  const prices = [], days = [], ratios = [];
  for (const l of listings) {
    const sold = num(l.soldPrice);
    if (!sold) continue;
    prices.push(sold);
    const list = num(l.listPrice);
    if (list) ratios.push(sold / list);
    const a = Date.parse(l.listDate), b = Date.parse(l.soldDate);
    if (Number.isFinite(a) && Number.isFinite(b) && b >= a) days.push((b - a) / 86400000);
  }
  prices.sort((x, y) => x - y); days.sort((x, y) => x - y); ratios.sort((x, y) => x - y);
  return {
    sales: prices.length,
    median: roundTo(quantile(prices, 0.5), 1000),
    low: roundTo(quantile(prices, 0.25), 5000),
    high: roundTo(quantile(prices, 0.75), 5000),
    medianDays: days.length ? Math.round(quantile(days, 0.5)) : null,
    saleToList: ratios.length ? Math.round(quantile(ratios, 0.5) * 1000) / 10 : null,
  };
}

export default async (req) => {
  const zips = (new URL(req.url).searchParams.get('zip') || '').split(',').map((z) => z.trim()).filter((z) => /^\d{5}$/.test(z)).slice(0, 12);
  if (!zips.length) return json({ error: 'Add at least one 5-digit ZIP code.' }, 400, false);
  const since = new Date(Date.now() - DAYS * 86400000).toISOString().slice(0, 10);
  try {
    const [sold, active] = await Promise.all([
      repliers('/listings', {
        zip: SANDBOX ? undefined : zips, status: 'U', lastStatus: 'Sld', minSoldDate: SANDBOX ? undefined : since,
        resultsPerPage: 100, pageNum: 1, sortBy: 'soldDateDesc',
        fields: 'soldPrice,listPrice,soldDate,listDate',
      }),
      repliers('/listings', { zip: SANDBOX ? undefined : zips, status: 'A', resultsPerPage: 1, pageNum: 1, fields: 'mlsNumber' }),
    ]);
    const stats = summarize((sold && sold.listings) || []);
    return json({
      configured: true,
      sample: SANDBOX,
      zips,
      days: DAYS,
      ...stats,
      sampled: sold && sold.count > 100 ? `Based on the 100 most recent of ${sold.count} sales.` : '',
      active: active ? active.count ?? null : null,
      disclaimer: mlsDisclaimer(),
    });
  } catch (err) {
    if (err instanceof ConfigError) return json({ configured: false }, 200, false);
    console.error(err);
    return json({ error: 'Market data is unavailable right now.' }, 502, false);
  }
};

export const config = { path: '/api/market' };
