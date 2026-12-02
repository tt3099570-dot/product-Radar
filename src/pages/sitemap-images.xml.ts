import type { APIRoute } from 'astro';
import { allProducts } from '../lib/products';
import { abs, productPath } from '../lib/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async () => {
  const all = await allProducts();
  const urls = all.map((p) => `<url><loc>${abs(productPath(p.data))}</loc>${p.data.images
    .map((i) => `<image:image><image:loc>${abs(i.src)}</image:loc><image:title>${esc(i.alt)}</image:title></image:image>`).join('')}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
