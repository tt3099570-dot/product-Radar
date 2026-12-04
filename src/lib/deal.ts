import { SITE, abs, money, productPath } from './site';
import type { Product } from './products';

const active = (p: Product) => p.data.offerStatus !== 'ended';
export const byDiscount = (a: Product, b: Product) => (b.data.discountPct ?? 0) - (a.data.discountPct ?? 0);
export const activeDeals = (all: Product[]) => all.filter((p) => p.data.kind !== 'tool' && active(p));
export const topDeals = (all: Product[], min = 1) => activeDeals(all).filter((p) => (p.data.discountPct ?? 0) >= min).sort(byDiscount);

export const merchantSlug = (m: string) => m.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Informations d'offre prêtes à l'emploi pour Make / Facebook / Pinterest (RSS et JSON Feed). Tout vient du MDX : rien n'est inventé. */
export function dealInfo(p: Product) {
  const d = p.data, page = abs(productPath(d));
  const price = d.price ? Number(d.price) : null, list = d.listPrice ? Number(d.listPrice) : null;
  const fmt = (n: number | null) => (n === null ? '' : money(String(n), d.currency));
  const link = (src: string) => `${page}?utm_source=${src}&utm_medium=social&utm_campaign=deal`;
  const tags = ['#BonPlan', '#Promo', ...[d.category, d.brand].filter(Boolean).map((t) => '#' + t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, ''))].filter((t) => t.length > 2).slice(0, 5);
  const lines = [
    d.discountPct ? `🔥 -${d.discountPct} % : ${d.h1}` : `🔥 Bon plan : ${d.h1}`,
    price !== null ? `💶 ${fmt(price)}${list ? ` au lieu de ${fmt(list)}` : ''}` : '',
    d.delivery?.label ? `🚚 ${d.delivery.label}` : '',
    d.priceDate ? `🕒 Prix vérifié le ${new Date(d.priceDate).toLocaleDateString('fr-FR')} — les offres évoluent vite.` : '',
    `👉 ${link('facebook')}`,
    tags.join(' '),
  ].filter(Boolean);
  return {
    page, title: d.h1, merchant: d.merchant || '', price, listPrice: list, discountPct: d.discountPct ?? null, currency: d.currency,
    priceChecked: d.priceDate ?? null, delivery: d.delivery?.label ?? '', deliveryMinDays: d.delivery?.minDays ?? null, deliveryMaxDays: d.delivery?.maxDays ?? null,
    socialImage: d.social ? abs(d.social) : d.images[0] ? abs(d.images[0].src) : '', facebookMessage: lines.join('\n'), facebookLink: link('facebook'), tags,
    priceText: price !== null ? `${fmt(price)}${list ? ` (au lieu de ${fmt(list)}${d.discountPct ? `, -${d.discountPct} %` : ''})` : ''}` : '',
  };
}

export const siteStatement = `${SITE.siteName} est un site français spécialisé dans les promotions, les comparatifs de produits, les avis consommateurs et les guides d'achat.`;
