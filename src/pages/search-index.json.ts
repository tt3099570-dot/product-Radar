import type { APIRoute } from 'astro';
import { allProducts } from '../lib/products';
import { SITE, abs, productPath, url } from '../lib/site';

/** Index de recherche du site (utilisé par /recherche/ : SearchAction). */
export const GET: APIRoute = async () => {
  const items = (await allProducts()).filter((p) => p.data.offerStatus !== 'ended').map((p) => {
    const d = p.data;
    return { t: d.h1, u: url(productPath(d)), c: d.category, s: d.subcategory, m: d.merchant, b: d.brand, p: d.price ?? null, lp: d.listPrice ?? null, d: d.discountPct ?? null, cur: d.currency,
      i: d.images[0] ? url(d.images[0].src) : '', k: [...d.keywords, ...d.features.slice(0, 3)].join(' ').slice(0, 300) };
  });
  return new Response(JSON.stringify({ site: SITE.siteName, items }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
