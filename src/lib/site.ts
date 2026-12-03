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

/** Avis rédactionnel (schema.org Review) : auteur = le site, daté, avec points forts / limites. Aucune note chiffrée n'est inventée
 *  (Google l'autorise : la note d'un avis individuel est facultative si l'auteur et la date sont présents) et aucune note n'est reprise
 *  d'un autre site (les notes doivent venir directement des visiteurs du site). */
export function reviewLd(d: any, body: string, pageUrl: string) {
  if (!SITE.schemaReview) return undefined;
  const m = body.match(/##\s*Notre avis\s*\n+([\s\S]*?)(?:\n##|$)/);
  const text = ((m?.[1] ?? d.summary ?? d.description) as string).replace(/\s+/g, ' ').trim().slice(0, 650);
  const list = (items: string[]) => ({ '@type': 'ItemList', itemListElement: items.slice(0, 6).map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) });
  return {
    '@type': 'Review', name: `Avis ${SITE.siteName} sur ${d.h1}`, url: pageUrl,
    author: { '@type': 'Organization', name: SITE.siteName, url: abs('/') },
    publisher: { '@type': 'Organization', name: SITE.siteName },
    datePublished: d.publishedAt, dateModified: d.updatedAt, inLanguage: 'fr',
    reviewBody: `${text} (Analyse fondée sur la présentation du ${d.kind === 'tool' ? 'service' : 'produit'} et les retours publics, sans test en laboratoire.)`,
    ...(d.pros.length > 0 && { positiveNotes: list(d.pros) }),
    ...(d.cons.length > 0 && { negativeNotes: list(d.cons) }),
  };
}

export type Crumb = { name: string; path: string };
export const breadcrumbLd = (items: Crumb[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
});
