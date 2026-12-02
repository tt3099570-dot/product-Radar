import site from '../data/site.json';

export const SITE = site;
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Chemin interne avec le base path GitHub Pages */
export const url = (p: string) => `${base}${p.startsWith('/') ? p : '/' + p}`;
/** URL absolue (canonical, Open Graph, sitemaps) */
export const abs = (p: string) => new URL(url(p), SITE.siteUrl).href;
export const money = (price?: string, currency = 'EUR') =>
  price ? new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(Number(price)) : '';
export const dateFr = (d?: string) => (d ? new Date(d).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }) : '');

/** Chemin de la page d'un produit ou d'un outil */
export const productPath = (d: { kind?: string; slug: string }) => (d.kind === 'tool' ? `/outils/${d.slug}/` : `/produits/${d.slug}/`);
export const merchantOf = (d: { merchant?: string }) => d.merchant || 'Amazon';

export type Crumb = { name: string; path: string };
export const breadcrumbLd = (items: Crumb[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
});
