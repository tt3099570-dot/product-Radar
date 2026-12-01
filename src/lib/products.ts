import { getCollection, type CollectionEntry } from 'astro:content';

export type Product = CollectionEntry<'products'>;

export async function allProducts(): Promise<Product[]> {
  const all = await getCollection('products');
  const ended = (p: Product) => (p.data.offerStatus === 'ended' ? 1 : 0);
  return all.sort((a, b) => ended(a) - ended(b) || +new Date(b.data.updatedAt) - +new Date(a.data.updatedAt));
}

/** Produits similaires : même catégorie d'abord (maillage interne automatique) */
export function similar(all: Product[], p: Product, n = 4): Product[] {
  const others = all.filter((x) => x.data.slug !== p.data.slug);
  const same = others.filter((x) => x.data.categorySlug === p.data.categorySlug);
  return [...same, ...others.filter((x) => !same.includes(x))].slice(0, n);
}

export function categories(all: Product[]) {
  const m = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of all) {
    const c = m.get(p.data.categorySlug) ?? { slug: p.data.categorySlug, name: p.data.category, count: 0 };
    c.count++; m.set(c.slug, c);
  }
  return [...m.values()];
}
