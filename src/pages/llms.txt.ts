import type { APIRoute } from 'astro';
import { allProducts } from '../lib/products';
import { SITE, abs, productPath } from '../lib/site';

// Fichier d'orientation pour les assistants IA (convention llms.txt) : résumé du site + liste des pages.
export const GET: APIRoute = async () => {
  const all = await allProducts();
  const lines = [
    `# ${SITE.siteName}`, '', `> ${SITE.description}`, '',
    'Bons plans et promotions sélectionnés chez des marchands (Amazon, AliExpress…) et fiches d\'outils IA et logiciels. Les prix sont datés ; seul le prix affiché chez le marchand fait foi. Les liens sont affiliés.', '',
    '## Bons plans',
    ...all.filter((p) => p.data.kind !== 'tool' && p.data.offerStatus !== 'ended').map((p) => `- [${p.data.h1}](${abs(productPath(p.data))}): ${(p.data.summary || p.data.description).replace(/\s+/g, ' ').slice(0, 200)}`),
    '',
    '## Outils IA et logiciels',
    ...all.filter((p) => p.data.kind === 'tool').map((p) => `- [${p.data.h1}](${abs(productPath(p.data))}): ${(p.data.summary || p.data.description).replace(/\s+/g, ' ').slice(0, 200)}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
