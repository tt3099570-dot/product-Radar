import rss from '@astrojs/rss';
import { allProducts } from '../lib/products';
import { SITE, url } from '../lib/site';

export async function GET(context) {
  const all = await allProducts();
  return rss({
    title: SITE.siteName, description: SITE.description, site: context.site,
    items: all.map((p) => ({ title: p.data.seoTitle, description: p.data.description, pubDate: new Date(p.data.publishedAt), link: url(`/produits/${p.data.slug}/`) })),
  });
}
