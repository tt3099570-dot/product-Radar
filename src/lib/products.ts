import { getCollection, type CollectionEntry } from 'astro:content';

export type Product = CollectionEntry<'products'>;

export async function allProducts(): Promise<Product[]> {
  const all = await getCollection('products');
  const ended = (p: Product) => (p.data.offerStatus === 'ended' ? 1 : 0);
  return all.sort((a, b) => ended(a) - ended(b) || byNewest(a, b));
}

/** Les plus récemment publiés d'abord (updatedAt est réécrit à chaque publication : il ne distingue pas les nouveautés). */
export const byNewest = (a: Product, b: Product) =>
  (b.data.publishedAt || '').localeCompare(a.data.publishedAt || '') || (b.data.discountPct ?? 0) - (a.data.discountPct ?? 0);

export const onlyProducts = (all: Product[]) => all.filter((p) => p.data.kind !== 'tool');
export const onlyTools = (all: Product[]) => all.filter((p) => p.data.kind === 'tool');

/** Similaires : même type (produit/outil), même sous-catégorie puis même catégorie (maillage interne automatique) */
export function similar(all: Product[], p: Product, n = 4): Product[] {
  const others = all.filter((x) => x.data.slug !== p.data.slug && x.data.kind === p.data.kind && x.data.offerStatus !== 'ended');
  const score = (x: Product) => (x.data.subcategory && x.data.subcategory === p.data.subcategory ? 2 : 0) + (x.data.categorySlug === p.data.categorySlug ? 1 : 0);
  return [...others].sort((a, b) => score(b) - score(a)).slice(0, n);
}

export function categories(all: Product[]) {
  const m = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of all) {
    const c = m.get(p.data.categorySlug) ?? { slug: p.data.categorySlug, name: p.data.category, count: 0 };
    c.count++; m.set(c.slug, c);
  }
  return [...m.values()].sort((a, b) => b.count - a.count);
}
