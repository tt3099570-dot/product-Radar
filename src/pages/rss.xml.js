import rss from '@astrojs/rss';
import fs from 'node:fs';
import path from 'node:path';
import { allProducts } from '../lib/products';
import { SITE, abs, url, productPath } from '../lib/site';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sizeOf = (rel) => { try { return fs.statSync(path.join(process.cwd(), 'public', rel)).size; } catch { return 0; } };
const mime = (rel) => (rel.endsWith('.jpg') || rel.endsWith('.jpeg') ? 'image/jpeg' : rel.endsWith('.png') ? 'image/png' : 'image/webp');

/** Flux RSS 2.0 pour Make / Pinterest (publication automatique via RSS) : image principale en <enclosure> et <media:content>
 *  (image verticale 1000x1500 JPEG de préférence), galerie complète, catégories, résumé HTML. Les offres terminées sont exclues. */
export async function GET(context) {
  const items = (await allProducts()).filter((p) => p.data.offerStatus !== 'ended');
  return rss({
    title: SITE.siteName, description: SITE.description, site: context.site,
    xmlns: { media: 'http://search.yahoo.com/mrss/', content: 'http://purl.org/rss/1.0/modules/content/', dc: 'http://purl.org/dc/elements/1.1/', atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>fr-FR</language><atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml"/><image><url>${abs('/logo.png')}</url><title>${esc(SITE.siteName)}</title><link>${abs('/')}</link></image>`,
    items: items.map((p) => {
      const d = p.data;
      const main = d.pin?.image ?? d.images[0]?.src;
      const mainAbs = main ? abs(main) : '';
      const alt = d.pin?.alt ?? d.images[0]?.alt ?? d.h1;
      const desc = d.pin?.description ?? d.summary ?? d.description;
      const gallery = d.images.map((i) => `<media:content url="${abs(i.src)}" medium="image" type="${mime(i.src)}"><media:title>${esc(i.alt)}</media:title></media:content>`).join('');
      return {
        title: d.pin?.title ?? d.h1, description: d.description, link: url(productPath(d)), pubDate: new Date(d.publishedAt),
        categories: [d.category, d.subcategory, d.merchant].filter(Boolean),
        ...(main && { enclosure: { url: mainAbs, length: sizeOf(main), type: mime(main) } }),
        content: `${mainAbs ? `<p><img src="${mainAbs}" alt="${esc(alt)}" width="${d.pin?.width ?? ''}" height="${d.pin?.height ?? ''}"/></p>` : ''}<p>${esc(d.summary || d.description)}</p>`,
        customData: (mainAbs ? `<media:content url="${mainAbs}" medium="image" type="${mime(main)}"${d.pin ? ` width="${d.pin.width}" height="${d.pin.height}"` : ''}><media:title>${esc(d.pin?.title ?? d.h1)}</media:title><media:description>${esc(desc)}</media:description></media:content><media:thumbnail url="${mainAbs}"/>` : '') + gallery + `<dc:creator>${esc(SITE.siteName)}</dc:creator>`,
      };
    }),
  });
}
