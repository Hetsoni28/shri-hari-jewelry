import Link from 'next/link';
import HomeCategories, { type CategoryTile } from '@/components/organisms/home/HomeCategories';
import { Eyebrow } from '@/components/organisms/home/SectionHeading';
import { client } from '@/sanity/client';
import { catalogProductsQuery } from '@/sanity/queries';
import { bestFit, frame } from '@/lib/framing';
import { categoryKey } from '@/lib/catalog';
import type { CatalogProduct } from '@/lib/catalogItems';
import { SITE_NAME, SITE_URL, jsonLd, pageMeta } from '@/lib/seo';
import { FULL_ADDRESS } from '@/lib/shop';
import { JEWELLERY_CATEGORIES } from '@/data/jewelleryCategories';

export const revalidate = 60;

export const metadata = pageMeta({
  title: 'Gold & Silver Jewellery by Type – Mogar, Anand',
  description:
    'Gold rings, mala, earrings, sets, necklaces, mangalsutra, bracelets and pendants at Shri Hari Jewellers, Mogar, Anand. BIS hallmarked, made to order.',
  path: '/jewellery',
});

export default async function JewelleryIndexPage() {
  const products: CatalogProduct[] = await client.fetch(catalogProductsQuery); // newest first

  const tiles: CategoryTile[] = JEWELLERY_CATEGORIES.flatMap((c) => {
    const inCat = products.filter((p) => categoryKey(p.category) === c.key);
    const pick = bestFit(inCat.filter((p) => p.images?.[0]), (p) => p.images![0]);
    return pick?.images?.[0]
      ? [{ label: c.name, count: inCat.length, ...frame(pick.images[0], 640), href: `/jewellery/${c.slug}` }]
      : [];
  });

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/jewellery#page`,
    name: `Gold & Silver Jewellery by Type | ${SITE_NAME}`,
    url: `${SITE_URL}/jewellery`,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#store` },
    hasPart: JEWELLERY_CATEGORIES.map((c) => ({
      '@type': 'CollectionPage',
      name: c.heading,
      url: `${SITE_URL}/jewellery/${c.slug}`,
    })),
  };

  return (
    <div className="bg-[#FDFCFA]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(listLd)} />

      <header className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <Eyebrow>Mogar, Anand · Since 2001</Eyebrow>
        <h1 className="mt-5 max-w-4xl font-headline text-[clamp(2.3rem,5vw,4rem)] font-medium leading-[1.04] tracking-[-0.02em] text-[#1C1726]">
          Gold &amp; silver jewellery <em className="font-normal italic text-[#8069BF]">in Mogar, Anand</em>
        </h1>
        <p className="mt-6 max-w-2xl font-body text-[17px] leading-[1.75] text-[#4F4A5B]">
          {SITE_NAME} (Padrawala) has made and sold gold and silver jewellery in Mogar, Anand since 2001. Our gold is
          BIS hallmarked, every piece is priced on the day’s rate, and any design can be made to order in our own
          workshop. Choose a type of jewellery below, or visit us at {FULL_ADDRESS}.
        </p>
        <ul className="mt-8 flex flex-wrap gap-3">
          {JEWELLERY_CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/jewellery/${c.slug}`}
                className="inline-flex min-h-11 items-center gap-2 border border-[#E1D8C4] bg-white px-4 font-body text-[15px] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-[#FBF7EC]"
              >
                {c.name}
                <span lang="gu" className="text-[13px] text-[#8A6D25]">{c.gujarati}</span>
              </Link>
            </li>
          ))}
        </ul>
      </header>

      <HomeCategories categories={tiles} total={products.length} />
    </div>
  );
}
