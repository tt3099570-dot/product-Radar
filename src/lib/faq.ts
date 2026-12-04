import { SITE, dateFr, money } from './site';
import { topDeals } from './deal';
import type { Product } from './products';

type QA = { q: string; a: string };
const latest = (items: Product[]) => items.map((p) => p.data.priceDate || '').sort().pop() || '';
const euro = (p: Product) => (p.data.price ? money(p.data.price, p.data.currency) : '');

/** Réponses calculées à partir des offres réellement publiées (jamais de chiffres inventés). */
function bestDealAnswer(items: Product[], scope: string): string {
  const deals = topDeals(items);
  if (deals.length === 0) return `Aucune promotion confirmée ${scope} n'est publiée pour le moment. Revenez bientôt : les offres sont revérifiées régulièrement.`;
  const t = deals[0], d = latest(items);
  return `À la date du ${dateFr(d)}, la plus forte remise vérifiée ${scope} est de -${t.data.discountPct} % sur « ${t.data.h1} »${euro(t) ? ` (${euro(t)}` + (t.data.listPrice ? ` au lieu de ${money(t.data.listPrice, t.data.currency)}` : '') + `, ${t.data.merchant || 'Amazon'})` : ''}. Les promotions changent vite : seul le prix affiché chez le marchand fait foi.`;
}

function valueAnswer(items: Product[], scope: string): string {
  const rated = items.filter((p) => p.data.rating && (p.data.reviews ?? 0) >= 20 && p.data.discountPct && p.data.offerStatus !== 'ended')
    .sort((a, b) => (b.data.rating! * 20 + (b.data.discountPct ?? 0)) - (a.data.rating! * 20 + (a.data.discountPct ?? 0)));
  if (rated[0]) {
    const t = rated[0].data;
    return `Parmi les offres ${scope}, « ${t.h1} » combine une remise de -${t.discountPct} % et une note d'acheteurs de ${t.rating!.toFixed(1)}/5 sur ${t.reviews} avis (note du marchand, pas la nôtre). C'est un repère, pas un classement absolu : comparez les caractéristiques et vos besoins avant d'acheter.`;
  }
  return `Le meilleur rapport qualité prix dépend de votre usage. Nous croisons la remise réelle, le prix par rapport à l'historique constaté, les caractéristiques et les avis publics des acheteurs : comparez les fiches ${scope} et lisez les points forts et les points à vérifier avant d'acheter.`;
}

export function homeFaq(all: Product[]): QA[] {
  return [
    { q: 'Quelle est la meilleure promotion actuellement ?', a: bestDealAnswer(all, 'sur le site') },
    { q: 'Comment trouver le meilleur rapport qualité prix ?', a: valueAnswer(all, 'du site') },
    { q: `Comment ${SITE.siteName} sélectionne-t-il les bons plans ?`, a: "Nous retenons les offres dont la remise est visible sur la page du marchand, avec un produit clairement identifié. Les prix sont relus automatiquement à intervalles réguliers et datés sur chaque fiche ; une offre terminée est signalée puis retirée. Voir notre méthodologie." },
    { q: `${SITE.siteName} teste-t-il les produits ?`, a: "Non : nous n'effectuons pas de tests en laboratoire. Nos avis sont des analyses éditoriales fondées sur la fiche du produit, les caractéristiques annoncées et les retours publics des acheteurs. Chaque avis indique ses points forts et ses points à vérifier." },
    { q: 'Les prix affichés sont-ils garantis ?', a: "Non. Les prix, remises et délais de livraison sont indicatifs et datés. Seul le prix affiché chez le marchand au moment de l'achat fait foi." },
    { q: `Comment ${SITE.siteName} gagne-t-il de l'argent ?`, a: "Certains liens sont affiliés : nous pouvons toucher une commission si vous achetez après un clic, sans surcoût pour vous. Elle ne change ni notre sélection ni nos analyses." },
  ];
}

export function rayonFaq(name: string, items: Product[]): QA[] {
  const n = name.toLowerCase();
  return [
    { q: `Quelle est la meilleure promotion ${n} actuellement ?`, a: bestDealAnswer(items, `en ${n}`) },
    { q: `Quel est le meilleur rapport qualité prix en ${n} ?`, a: valueAnswer(items, `en ${n}`) },
    { q: `Comment choisir un produit ${n} en promotion ?`, a: "Vérifiez que la remise correspond à un vrai prix de référence, comparez les caractéristiques essentielles à votre usage, lisez les points à vérifier de chaque fiche et contrôlez le prix et la livraison chez le marchand avant d'acheter." },
    { q: 'Les délais de livraison sont-ils fiables ?', a: "Ils sont indicatifs : lus sur la page du marchand quand il les affiche, sinon estimés selon le marchand. Le délai réel dépend de votre adresse, du vendeur et du stock." },
  ];
}
