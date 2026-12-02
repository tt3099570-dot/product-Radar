import type { APIRoute } from 'astro';
import { abs } from '../lib/site';

// Moteurs de recherche ET assistants IA explicitement autorisés (retirez un bloc pour refuser un robot).
const BOTS = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended'];

export const GET: APIRoute = () =>
  new Response(
    [...BOTS.map((b) => `User-agent: ${b}\nAllow: /\n`), 'User-agent: *\nAllow: /\n', `Sitemap: ${abs('/sitemap-index.xml')}`, `Sitemap: ${abs('/sitemap-images.xml')}`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
