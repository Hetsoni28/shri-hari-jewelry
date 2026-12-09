import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// The CMS, internal endpoints and the personal wishlist aren't search content
const PRIVATE = ['/studio', '/api/', '/wishlist'];

// Named explicitly so the intent is clear (a named group replaces the * group for that bot,
// so each one repeats the same rules).
// AI search / answer engines: these fetch pages to answer people's questions and link back
const AI_SEARCH = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User'];
// AI model training: allowed, so assistants know the shop exists and what it sells
const AI_TRAINING = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: [...AI_SEARCH, ...AI_TRAINING], allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
