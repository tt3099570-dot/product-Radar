import site from '../data/site.json';

type Cfg = typeof site & {
  homeTitle: string; homeDescription: string; tagline: string; brandColor: string; brandAccent: string; schemaReview: boolean; returnDays: number;
  legal: { name?: string; status?: string; publisher?: string; email?: string; address?: string; host?: string };
};
/** site.json est réécrit par l'application : les champs récents ont des valeurs par défaut pour ne jamais casser le build. */
export const SITE = {
  homeTitle: `${(site as any).siteName} | Comparatifs, Avis et Meilleures Promotions`,
  homeDescription: "Découvrez les meilleures promotions en France. Comparatifs, avis, analyses et guides d'achat pour trouver les meilleurs prix sur Amazon, AliExpress et chez nos marchands partenaires.",
  tagline: 'Votre radar des meilleures promotions', brandColor: '#0b2a6f', brandAccent: '#ff7a00', schemaReview: true, returnDays: 14, legal: {},
  ...site,
} as Cfg;

/** Slug ASCII : « Smartphones & accessoires » → « smartphones-accessoires » */
export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const SITE_NAME_UP = SITE.siteName.toUpperCase();
export const REDACTION = `La rédaction ${SITE.siteName}`;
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

/** Livraison : bloc `delivery` du MDX (indicatif) → OfferShippingDetails. Aucune donnée inventée : sans frais connus, le tarif est omis. */
export function shippingLd(d: any) {
  const dv = d.delivery;
  if (!dv) return undefined;
  const rate = dv.free ? 0 : typeof dv.cost === 'number' ? dv.cost : undefined;
  return {
    '@type': 'OfferShippingDetails',
    ...(rate !== undefined && { shippingRate: { '@type': 'MonetaryAmount', value: rate, currency: d.currency || 'EUR' } }),
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'FR' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 2, unitCode: 'DAY' },
      transitTime: { '@type': 'QuantitativeValue', minValue: dv.minDays, maxValue: dv.maxDays, unitCode: 'DAY' },
    },
  };
}

/** Retours : droit de rétractation légal (14 jours minimum pour un achat en ligne auprès d'un professionnel dans l'UE) ; modifiable dans l'appli. */
export function returnPolicyLd(d: any) {
  return {
    '@type': 'MerchantReturnPolicy', applicableCountry: 'FR',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: d.returnDays || SITE.returnDays || 14, returnMethod: 'https://schema.org/ReturnByMail',
  };
}

/** Offer complète (prix, disponibilité, vendeur, livraison, retours). Renvoie undefined s'il n'y a pas de prix. */
export function offerLd(d: any, pageUrl: string, ended: boolean, shop: string) {
  if (!d.price) return undefined;
  return {
    '@type': 'Offer', price: d.price, priceCurrency: d.currency, url: pageUrl, itemCondition: 'https://schema.org/NewCondition',
    availability: ended ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
    seller: { '@type': 'Organization', name: shop },
    ...(shippingLd(d) && { shippingDetails: shippingLd(d) }),
    hasMerchantReturnPolicy: returnPolicyLd(d),
  };
}

export const faqLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const orgLd = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', '@id': abs('/') + '#organization', name: SITE.siteName, url: abs('/'),
  description: 'Site français de promotions, bons plans, comparatifs et guides d’achat.',
  logo: { '@type': 'ImageObject', url: abs('/logo.png'), width: 512, height: 512 }, image: abs('/og-image.jpg'),
  ...(SITE.legal?.email && { contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SITE.legal.email, availableLanguage: 'fr' } }),
});

export const articleLd = (o: { path: string; headline: string; description: string; published: string; modified: string; image?: string }) => ({
  '@context': 'https://schema.org', '@type': 'Article', headline: o.headline.slice(0, 110), description: o.description, mainEntityOfPage: abs(o.path),
  datePublished: o.published, dateModified: o.modified, inLanguage: 'fr',
  author: { '@type': 'Organization', name: SITE.siteName, url: abs('/') }, publisher: { '@id': abs('/') + '#organization', '@type': 'Organization', name: SITE.siteName, logo: { '@type': 'ImageObject', url: abs('/logo.png') } },
  image: abs(o.image || '/og-image.jpg'),
});
