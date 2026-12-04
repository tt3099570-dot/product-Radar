import { slugify } from './site';
import type { Product } from './products';

/** Les rayons du site (les 13 catégories d'accueil + quelques rayons complémentaires, affichés seulement s'ils contiennent des offres).
 *  Un produit est rangé dans un rayon d'après sa catégorie / sous-catégorie (voir app/services/categories.py). */
export type Rayon = { slug: string; name: string; icon: string; blurb: string; core: boolean; match: (cat: string, sub: string) => boolean };
const eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const R = (slug: string, name: string, icon: string, blurb: string, core: boolean, match: Rayon['match']): Rayon => ({ slug, name, icon, blurb, core, match });

export const RAYONS: Rayon[] = [
  R('high-tech', 'High-Tech', '💡', 'objets connectés, photo, vidéo et gadgets high-tech', true, (c, s) => (c === 'High-tech & informatique' && !['Informatique', 'Smartphones & accessoires'].includes(s)) || s === 'Photo & vidéo'),
  R('informatique', 'Informatique', '💻', 'ordinateurs, écrans, claviers, stockage et accessoires', true, (_c, s) => s === 'Informatique'),
  R('maison', 'Maison', '🏠', 'confort, éclairage, sécurité connectée, rangement et décoration', true, (c) => c === 'Maison & sécurité'),
  R('jardin', 'Jardin', '🌿', 'tondeuses, arrosage, outils de jardin et plein air', true, (_c, s) => s === 'Jardin'),
  R('cuisine', 'Cuisine', '🍳', 'petit électroménager de cuisine : cafetières, robots, friteuses, blenders', true, (_c, s) => s === 'Cuisine'),
  R('beaute', 'Beauté', '💄', 'coiffure, soins, maquillage, rasage et parfums', true, (c) => c === 'Beauté & cosmétiques'),
  R('sante', 'Santé', '🩺', 'bien-être, hygiène dentaire, mesure et appareils de soin', true, (c) => c === 'Santé & bien-être'),
  R('sport', 'Sport', '🏃', 'fitness, running, vélo, randonnée et équipement sportif', true, (c) => c === 'Sport & plein air'),
  R('auto-moto', 'Auto Moto', '🚗', 'accessoires auto et moto, entretien et sécurité routière', true, (c) => c === 'Auto & moto'),
  R('jeux-video', 'Jeux Vidéo', '🎮', 'consoles, manettes, jeux et accessoires gaming', true, (c, s) => c === 'Jeux vidéo & consoles' || s === 'Consoles & jeux'),
  R('telephone', 'Téléphone', '📱', 'smartphones, coques, protections et accessoires mobiles', true, (_c, s) => s === 'Smartphones & accessoires'),
  R('tv-audio', 'TV Audio', '📺', 'télévisions, streaming, enceintes, casques et barres de son', true, (c, s) => c === 'Audio, TV & photo' && s !== 'Photo & vidéo'),
  R('electromenager', 'Électroménager', '🧺', 'aspirateurs, entretien, chauffage, ventilation et gros électroménager', true, (c, s) => c === 'Électroménager' && s !== 'Cuisine'),
  R('mode', 'Mode & accessoires', '👟', 'montres, bijoux, chaussures, sacs et vêtements', false, (c) => c === 'Mode & accessoires'),
  R('bebe-jouets', 'Bébé & jouets', '🧸', 'puériculture, jouets et jeux de société', false, (c) => c === 'Bébé, jouets & jeux'),
  R('bricolage', 'Bricolage', '🔧', 'outillage, perceuses et matériel de bricolage', false, (_c, s) => s === 'Bricolage'),
  R('animalerie', 'Animalerie', '🐾', 'accessoires et soins pour animaux', false, (c) => c === 'Animalerie'),
  R('autres', 'Autres bons plans', '🏷️', 'bons plans variés', false, () => true),
];

export const rayonOf = (d: { category: string; subcategory?: string }): Rayon => RAYONS.find((r) => r.match(d.category || '', d.subcategory || '')) ?? RAYONS[RAYONS.length - 1];
export const rayonBySlug = (slug: string) => RAYONS.find((r) => r.slug === slug);

export type RayonInfo = Rayon & { count: number; active: number; items: Product[] };
/** Rayons avec leurs produits (les 13 rayons principaux toujours présents, les autres seulement s'ils ont des offres). Outils IA exclus. */
export function rayonsWith(products: Product[]): RayonInfo[] {
  const list = RAYONS.map((r) => ({ ...r, items: [] as Product[], count: 0, active: 0 }));
  for (const p of products) {
    if (p.data.kind === 'tool') continue;
    const r = list.find((x) => x.match(p.data.category, p.data.subcategory)) ?? list[list.length - 1];
    r.items.push(p); r.count++; if (p.data.offerStatus !== 'ended') r.active++;
  }
  return list.filter((r) => r.core || r.count > 0);
}

/** Anciennes URLs /categories/<slug>/ (catégories « larges » des versions précédentes) → rayon actuel du premier produit concerné. */
export function legacyCategoryRedirects(products: Product[]): Map<string, string> {
  const m = new Map<string, string>();
  const rayonSlugs = new Set(RAYONS.map((r) => r.slug));
  for (const p of products) {
    if (p.data.kind === 'tool') continue;
    const s = p.data.categorySlug;
    if (s && !rayonSlugs.has(s) && !m.has(s)) m.set(s, rayonOf(p.data).slug);
  }
  return m;
}

/** Comparatifs : un par sous-catégorie (ou catégorie) comptant au moins 2 offres valides. */
export type Comparatif = { slug: string; name: string; rayon: Rayon; items: Product[] };
export function comparatifs(products: Product[]): Comparatif[] {
  const groups = new Map<string, Comparatif>();
  for (const p of products) {
    if (p.data.kind === 'tool' || p.data.offerStatus === 'ended') continue;
    const name = p.data.subcategory || p.data.category;
    if (!name || eq(name, 'Autres bons plans')) continue;
    const slug = slugify(name);
    const g = groups.get(slug) ?? { slug, name, rayon: rayonOf(p.data), items: [] };
    g.items.push(p); groups.set(slug, g);
  }
  return [...groups.values()].filter((g) => g.items.length >= 2).sort((a, b) => b.items.length - a.items.length);
}
