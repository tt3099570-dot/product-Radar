import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import sitemapClean from './integrations/sitemap-clean.mjs';

// site.json est réécrit par l'application desktop (Paramètres)
const cfg = JSON.parse(fs.readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf-8'));

export default defineConfig({
  site: cfg.siteUrl,
  base: cfg.basePath || '/',
  trailingSlash: 'always',
  // sitemapClean() doit rester APRÈS sitemap() : il retire ensuite les pages redirigées ou en noindex.
  integrations: [mdx(), sitemap({ filter: (page) => !/\/(avis|guides|faq|recherche)\//.test(page) }), sitemapClean()],
  vite: { plugins: [tailwindcss()] },
});
