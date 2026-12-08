// Nettoie les sitemaps après le build : retire toute URL dont la page générée est
// une redirection (meta refresh, ex. anciennes catégories, /avis/, /guides/, /faq/)
// ou porte <meta name="robots" content="noindex">  (ex. rayon vide, /recherche/).
// Google ne doit recevoir dans le sitemap que des URL canoniques finales et indexables,
// sinon Search Console signale « Page avec redirection » / « Exclue par la balise noindex ».
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const isRedirect = (html) => /<meta[^>]+http-equiv=["']?refresh/i.test(html);
const isNoindex = (html) => /<meta[^>]+name=["']?robots["']?[^>]+content=["'][^"']*noindex/i.test(html);

export default function sitemapClean() {
  let base = '/';
  return {
    name: 'sitemap-clean',
    hooks: {
      'astro:config:done': ({ config }) => { base = config.base || '/'; },
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const pageFile = (loc) => {
          let p = decodeURIComponent(new URL(loc).pathname);
          if (base !== '/' && p.startsWith(base)) p = p.slice(base.replace(/\/$/, '').length);
          const f = path.join(out, p, p.endsWith('/') ? 'index.html' : '');
          return fs.existsSync(f) && fs.statSync(f).isFile() ? f : fs.existsSync(f + '.html') ? f + '.html' : null;
        };
        let removed = 0;
        for (const name of fs.readdirSync(out).filter((n) => /^sitemap.*\.xml$/.test(n))) {
          const file = path.join(out, name);
          const xml = fs.readFileSync(file, 'utf-8');
          if (!xml.includes('<urlset')) continue;   // sitemap-index : rien à filtrer
          const cleaned = xml.replace(/<url>[\s\S]*?<\/url>/g, (block) => {
            const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
            const f = loc && pageFile(loc);
            if (!f) return block;
            const html = fs.readFileSync(f, 'utf-8');
            if (isRedirect(html) || isNoindex(html)) { removed++; logger.info(`retiré du sitemap : ${loc}`); return ''; }
            return block;
          });
          if (cleaned !== xml) fs.writeFileSync(file, cleaned);
        }
        logger.info(`${removed} URL non indexable(s) retirée(s) des sitemaps`);
      },
    },
  };
}
