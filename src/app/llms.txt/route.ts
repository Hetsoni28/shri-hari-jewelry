// /llms.txt — a short markdown guide to the site for AI assistants (llmstxt.org format).
// Optional extra: Google ignores it and no AI provider has confirmed reading it, but it
// costs nothing and every fact here is also on the site's normal pages.

import { client } from '@/sanity/client';
import { catalogProductsQuery } from '@/sanity/queries';
import { categoryKey } from '@/lib/catalog';
import type { CatalogProduct } from '@/lib/catalogItems';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import { FULL_ADDRESS, MAPS_HREF } from '@/lib/shop';
import { shopInfo } from '@/data/shopInfo';
import { JEWELLERY_CATEGORIES } from '@/data/jewelleryCategories';

export const revalidate = 3600;

export async function GET() {
  const products: CatalogProduct[] = await client.fetch(catalogProductsQuery);
  const count = (key: string) => products.filter((p) => categoryKey(p.category) === key).length;

  const body = `# ${SITE_NAME} ${shopInfo.subtitle}

> Family jewellery shop in Mogar, Anand district, Gujarat, India, since 2001. Handcrafted gold and silver jewellery: BIS hallmarked gold, priced on the day's gold rate, and made to order in the shop's own workshop. Gujarati name: શ્રી હરિ જ્વેલર્સ.

- Address: ${FULL_ADDRESS}, India ([map](${MAPS_HREF}))
- Phone: ${shopInfo.phone1}, ${shopInfo.phone2} (WhatsApp: ${shopInfo.phone2})
- Owner: ${shopInfo.owner}
- Languages: Gujarati, Hindi, English
- Buying: the website is a catalogue with no online checkout. Prices are given on request (WhatsApp or at the shop) because gold is priced on the day's rate: weight x the day's rate for the purity, plus a making charge.

## Jewellery by type

${JEWELLERY_CATEGORIES.map((c) => `- [${c.heading}](${SITE_URL}/jewellery/${c.slug}): ${count(c.key)} designs. ${c.description}`).join('\n')}

## Key pages

- [Home](${SITE_URL}/): today's shop rate for 22KT and 24KT gold and silver, new arrivals, custom orders
- [Full catalogue](${SITE_URL}/catalog): all ${products.length} designs, filterable by type, metal and who it is for
- [Questions & answers](${SITE_URL}/faq): location, pricing, hallmarking, custom orders
- [Visit / contact](${SITE_URL}/contact): address, phone numbers, map
- [Collections](${SITE_URL}/collections): bridal, heritage gold and silver collections
- [PDF catalogue](${SITE_URL}/catalog-download): downloadable catalogue

## Optional

${products
  .slice(0, 150)
  .map((p) => `- [${p.name}](${SITE_URL}/catalog/${encodeURIComponent(p.slug)}): ${[p.metalType, p.category].filter(Boolean).join(' ').toLowerCase() || 'jewellery'}`)
  .join('\n')}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
