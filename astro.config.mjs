import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';

// site.json est réécrit par l'application desktop (Paramètres)
const cfg = JSON.parse(fs.readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf-8'));

export default defineConfig({
  site: cfg.siteUrl,
  base: cfg.basePath || '/',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/guides/') && !page.includes('/faq/') })],
  vite: { plugins: [tailwindcss()] },
});
