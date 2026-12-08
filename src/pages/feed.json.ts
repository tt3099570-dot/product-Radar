import type { APIRoute } from 'astro';
import { allProducts } from '../lib/products';
import { SITE, abs, productPath } from '../lib/site';
import { dealInfo } from '../lib/deal';

/** JSON Feed 1.1 pour Make et les agents de publication : une entrée par produit/outil avec tout ce qu'il faut pour Pinterest
 *  (`_pinterest` : titre ≤100, description ≤500 avec hashtags, image JPEG 1000x1500, texte alternatif, tableau suggéré, lien vers la page)
 *  et les infos de l'offre (`_deal`). Les offres terminées sont exclues. Les liens pointent vers le site (jamais directement vers le marchand). */
export const GET: APIRoute = async () => {
  const items = (await allProducts()).filter((p) => p.data.offerStatus !== 'ended');
  const feed = {
    version: 'https://jsonfeed.org/version/1.1', title: SITE.siteName, home_page_url: abs('/'), feed_url: abs('/feed.json'),
    description: SITE.description, icon: abs('/logo.png'), favicon: abs('/favicon.png'), language: 'fr-FR',
    items: items.map((p) => {
      const d = p.data, page = abs(productPath(d));
      const pin = d.pin, deal = dealInfo(p);
      return {
        id: page, url: page, title: d.h1, summary: d.summary || d.description, content_text: [d.summary || d.intro, ...d.pros.slice(0, 4).map((x) => `- ${x}`)].join('\n'),
        image: pin ? abs(pin.image) : d.images[0] ? abs(d.images[0].src) : undefined,
        date_published: new Date(d.publishedAt.slice(0, 10)).toISOString(), date_modified: new Date(d.updatedAt).toISOString(),
        tags: [d.category, d.subcategory, d.merchant, d.brand].filter(Boolean),
        attachments: d.images.map((i) => ({ url: abs(i.src), mime_type: i.src.endsWith('.png') ? 'image/png' : 'image/webp', title: i.alt })),
        _pinterest: pin ? { title: pin.title, description: pin.description, image_url: abs(pin.image), image_width: pin.width, image_height: pin.height,
                            alt_text: pin.alt, board: pin.board, link: `${page}?utm_source=pinterest&utm_medium=social&utm_campaign=pin` } : undefined,
        _facebook: d.kind === 'tool' ? undefined : { message: deal.facebookMessage, link: deal.facebookLink, image_url: deal.socialImage, price: deal.price, list_price: deal.listPrice,
                                                     discount_pct: deal.discountPct, currency: deal.currency, price_text: deal.priceText, delivery: deal.delivery || null, hashtags: deal.tags },
        _deal: { delivery: d.delivery ?? null, gtin: d.gtin ?? null, brand: d.brand || null, kind: d.kind, merchant: d.merchant, price: d.price ?? null, list_price: d.listPrice ?? null, discount_pct: d.discountPct ?? null, currency: d.currency,
                 price_checked: d.priceDate ?? null, offer_status: d.offerStatus, pricing: d.tool?.pricing ?? null },
      };
    }),
  };
  return new Response(JSON.stringify(feed, null, 2), { headers: { 'Content-Type': 'application/feed+json; charset=utf-8' } });
};
