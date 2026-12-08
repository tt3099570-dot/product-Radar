import rss from '@astrojs/rss';
import fs from 'node:fs';
import path from 'node:path';
import { allProducts } from '../lib/products';
import { SITE, abs, url, productPath } from '../lib/site';
import { dealInfo } from '../lib/deal';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sizeOf = (rel) => { try { return fs.statSync(path.join(process.cwd(), 'public', rel)).size; } catch { return 0; } };
const mime = (rel) => (rel.endsWith('.jpg') || rel.endsWith('.jpeg') ? 'image/jpeg' : rel.endsWith('.png') ? 'image/png' : 'image/webp');

/** Flux RSS 2.0 pour Make / Pinterest (publication automatique via RSS) : image principale en <enclosure> et <media:content>
 *  (image verticale 1000x1500 JPEG de préférence), galerie complète, catégories, résumé HTML. Les offres terminées sont exclues. */
export async function GET(context) {
  const items = (await allProducts()).filter((p) => p.data.offerStatus !== 'ended');
  return rss({
    title: SITE.siteName, description: SITE.description, site: context.site,
    xmlns: { media: 'http://search.yahoo.com/mrss/', content: 'http://purl.org/rss/1.0/modules/content/', dc: 'http://purl.org/dc/elements/1.1/', atom: 'http://www.w3.org/2005/Atom', deal: abs('/ns/deal'), g: 'http://base.google.com/ns/1.0' },
    customData: `<language>fr-FR</language><atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml"/><image><url>${abs('/logo.png')}</url><title>${esc(SITE.siteName)}</title><link>${abs('/')}</link></image>`,
    items: items.map((p) => {
      const d = p.data;
      const main = d.pin?.image ?? d.images[0]?.src;
      const mainAbs = main ? abs(main) : '';
      const alt = d.pin?.alt ?? d.images[0]?.alt ?? d.h1;
      const desc = d.pin?.description ?? d.summary ?? d.description;
      const deal = dealInfo(p);
      const dealXml = d.kind === 'tool' ? '' : [
        deal.price !== null && `<deal:price>${deal.price.toFixed(2)}</deal:price>`,
        deal.listPrice !== null && `<deal:list_price>${deal.listPrice.toFixed(2)}</deal:list_price>`,
        deal.discountPct !== null && `<deal:discount_pct>${deal.discountPct}</deal:discount_pct>`,
        `<deal:currency>${esc(deal.currency)}</deal:currency>`, `<deal:merchant>${esc(deal.merchant)}</deal:merchant>`,
        deal.priceChecked && `<deal:price_checked>${deal.priceChecked}</deal:price_checked>`,
        deal.delivery && `<deal:delivery>${esc(deal.delivery)}</deal:delivery>`,
        deal.deliveryMinDays !== null && `<deal:delivery_min_days>${deal.deliveryMinDays}</deal:delivery_min_days><deal:delivery_max_days>${deal.deliveryMaxDays}</deal:delivery_max_days>`,
        deal.socialImage && `<deal:social_image>${deal.socialImage}</deal:social_image>`,
        `<deal:facebook_link>${esc(deal.facebookLink)}</deal:facebook_link>`, `<deal:facebook_message>${esc(deal.facebookMessage)}</deal:facebook_message>`,
        deal.price !== null && `<g:price>${(deal.listPrice ?? deal.price).toFixed(2)} ${esc(deal.currency)}</g:price>`,
        deal.price !== null && deal.listPrice !== null && `<g:sale_price>${deal.price.toFixed(2)} ${esc(deal.currency)}</g:sale_price>`,
      ].filter(Boolean).join('');
      const gallery = d.images.map((i) => `<media:content url="${abs(i.src)}" medium="image" type="${mime(i.src)}"><media:title>${esc(i.alt)}</media:title></media:content>`).join('');
      return {
        title: d.pin?.title ?? d.h1, description: d.description, link: url(productPath(d)), pubDate: new Date(d.publishedAt.slice(0, 10)),   // jour seul, comme avant : Make ne doit pas reprendre d’anciens produits
        categories: [d.category, d.subcategory, d.merchant].filter(Boolean),
        ...(main && { enclosure: { url: mainAbs, length: sizeOf(main), type: mime(main) } }),
        content: `${mainAbs ? `<p><img src="${mainAbs}" alt="${esc(alt)}" width="${d.pin?.width ?? ''}" height="${d.pin?.height ?? ''}"/></p>` : ''}<p>${esc(d.summary || d.description)}</p>${d.kind !== 'tool' && deal.priceText ? `<p><strong>Prix : ${esc(deal.priceText)}</strong></p>` : ''}${deal.delivery ? `<p>${esc(deal.delivery)}</p>` : ''}`,
        customData: (mainAbs ? `<media:content url="${mainAbs}" medium="image" type="${mime(main)}"${d.pin ? ` width="${d.pin.width}" height="${d.pin.height}"` : ''}><media:title>${esc(d.pin?.title ?? d.h1)}</media:title><media:description>${esc(desc)}</media:description></media:content><media:thumbnail url="${mainAbs}"/>` : '') + gallery + dealXml + `<dc:creator>${esc(SITE.siteName)}</dc:creator>`,
      };
    }),
  });
}
