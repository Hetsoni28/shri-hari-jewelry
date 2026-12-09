import Link from 'next/link';
import { notFound } from 'next/navigation';
import CatalogCard from '@/components/organisms/catalog/CatalogCard';
import QuestionList from '@/components/organisms/QuestionList';
import { ArrowRight, Eyebrow } from '@/components/organisms/home/SectionHeading';
import { client } from '@/sanity/client';
import { catalogProductsQuery } from '@/sanity/queries';
import { categoryKey } from '@/lib/catalog';
import { toCatalogItem, type CatalogProduct } from '@/lib/catalogItems';
import { SITE_NAME, SITE_URL, jsonLd, pageMeta } from '@/lib/seo';
import { whatsappHref } from '@/lib/shop';
import { JEWELLERY_CATEGORIES, categoryBySlug } from '@/data/jewelleryCategories';
import { categoryShopQuestions } from '@/data/shopFaq';

// Product list refreshes every minute, like the home page; unknown types are a 404
export const revalidate = 60;
export const dynamicParams = false;

export function generateStaticParams() {
  return JEWELLERY_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const cat = categoryBySlug((await params).category);
  if (!cat) return { title: 'Not found', robots: { index: false } };
  return pageMeta({ title: cat.heading, description: cat.description, path: `/jewellery/${cat.slug}` });
}

const GENDER_WORD: Record<string, string> = { Women: 'for women', Men: 'for men', Unisex: 'unisex' };

export default async function JewelleryCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const cat = categoryBySlug((await params).category);
  if (!cat) notFound();

  const all: CatalogProduct[] = await client.fetch(catalogProductsQuery); // newest first
  const items = all
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => categoryKey(p.category) === cat.key)
    .map(({ p, i }) => toCatalogItem(p, i));

  const thing = cat.heading.replace(/ in Mogar, Anand$/, '').toLowerCase(); // "gold rings"
  const url = `${SITE_URL}/jewellery/${cat.slug}`;

  // Facts for the summary line, all counted from the catalogue
  const metals = [...new Set(items.map((i) => i.metal).filter(Boolean))] as string[];
  const genders = Object.entries(
    items.reduce<Record<string, number>>((acc, i) => {
      if (i.gender && GENDER_WORD[i.gender]) acc[i.gender] = (acc[i.gender] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const questions = [...cat.questions, ...categoryShopQuestions(thing)];
  const others = JEWELLERY_CATEGORIES.filter((c) => c.slug !== cat.slug);

  const collectionLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#page`,
    name: `${cat.heading} | ${SITE_NAME}`,
    description: cat.description,
    url,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#store` },
    mainEntity: {
      '@type': 'ItemList',
      name: cat.heading,
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}/catalog/${encodeURIComponent(item.slug)}`,
        name: item.name,
      })),
    },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Jewellery', item: `${SITE_URL}/jewellery` },
      { '@type': 'ListItem', position: 3, name: cat.name, item: url },
    ],
  };

  return (
    <div className="bg-[#FDFCFA]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(collectionLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd)} />

      {/* ── Opening ── */}
      <header className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12 lg:px-12">
        <nav aria-label="Breadcrumb" className="font-label text-[12px] text-[#6B6577]">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-[#1C1726]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/jewellery" className="hover:text-[#1C1726]">Jewellery</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-[#1C1726]">{cat.name}</li>
          </ol>
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow>Mogar, Anand · Since 2001</Eyebrow>
            <h1 className="mt-5 font-headline text-[clamp(2.3rem,5vw,4rem)] font-medium leading-[1.04] tracking-[-0.02em] text-[#1C1726]">
              {cat.heading.replace(/ in Mogar, Anand$/, '')}{' '}
              <em className="font-normal italic text-[#8069BF]">in Mogar, Anand</em>
            </h1>
            <p lang="gu" className="mt-4 font-headline text-[22px] text-[#8A6D25]">{cat.gujarati}</p>
            {cat.intro.map((p) => (
              <p key={p.slice(0, 24)} className="mt-5 max-w-2xl font-body text-[17px] leading-[1.75] text-[#4F4A5B]">
                {p}
              </p>
            ))}
          </div>

          <aside className="border border-[#E9E3D6] bg-white p-6 sm:p-8">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D25]">Designs</dt>
                <dd className="mt-1 font-headline text-[26px] tabular-nums text-[#1C1726]">{items.length}</dd>
              </div>
              <div>
                <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D25]">Metal</dt>
                <dd className="mt-1 font-body text-[16px] text-[#1C1726]">{metals.join(' & ') || 'Gold'}</dd>
              </div>
              {genders.length > 0 && (
                <div className="col-span-2">
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D25]">Made for</dt>
                  <dd className="mt-1 font-body text-[16px] text-[#1C1726]">
                    {genders.map(([g, n]) => `${n} ${GENDER_WORD[g]}`).join(' · ')}
                  </dd>
                </div>
              )}
              <div className="col-span-2">
                <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D25]">Every piece</dt>
                <dd className="mt-1 font-body text-[16px] leading-relaxed text-[#1C1726]">
                  BIS hallmarked gold · priced on the day’s rate · made to order
                </dd>
              </div>
            </dl>
            <a
              href={whatsappHref(`Namaste! I'd like today's price for ${thing} I saw on your website.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex min-h-12 items-center justify-center gap-2 bg-[#1C1726] px-6 font-label text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#8069BF]"
            >
              Ask today’s price on WhatsApp
            </a>
          </aside>
        </div>
      </header>

      {/* ── The designs ── */}
      <section aria-labelledby="designs" className="border-t border-[#EFE9DC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="designs" className="font-headline text-[clamp(1.8rem,3vw,2.5rem)] font-medium leading-[1.1] text-[#1C1726]">
              {items.length} {thing} <em className="font-normal italic text-[#8069BF]">to choose from</em>
            </h2>
            <Link
              href={`/catalog?category=${encodeURIComponent(cat.key)}`}
              className="group inline-flex shrink-0 items-center gap-2.5 self-start border-b border-[#C9A74D]/70 pb-1 font-label text-[13px] font-semibold text-[#1C1726] transition-colors hover:border-[#1C1726] sm:self-auto"
            >
              Filter in the catalogue
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {items.length > 0 ? (
            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
              {items.map((item, i) => (
                <li key={item.id}>
                  <CatalogCard item={item} priority={i < 2} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 font-body text-[16px] text-[#4F4A5B]">
              New designs are being photographed. Message us on WhatsApp and we will send you photos of what is in the shop today.
            </p>
          )}
        </div>
      </section>

      {/* ── Questions ── */}
      <section aria-labelledby="questions" className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:px-12">
          <Eyebrow>Before you visit</Eyebrow>
          <h2 id="questions" className="mt-4 font-headline text-[clamp(1.8rem,3vw,2.5rem)] font-medium leading-[1.1] text-[#1C1726]">
            Questions about buying {thing}
          </h2>
          <div className="mt-10">
            <QuestionList items={questions} />
          </div>
          <Link
            href="/faq"
            className="group mt-8 inline-flex items-center gap-2.5 border-b border-[#C9A74D]/70 pb-1 font-label text-[13px] font-semibold text-[#1C1726] transition-colors hover:border-[#1C1726]"
          >
            More questions and answers
            <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ── Other kinds of piece ── */}
      <nav aria-labelledby="more-types" className="border-t border-[#EFE9DC] bg-white py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <h2 id="more-types" className="font-label text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8A6D25]">
            More jewellery from {SITE_NAME}
          </h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {others.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/jewellery/${c.slug}`}
                  className="inline-flex min-h-11 items-center border border-[#E1D8C4] px-4 font-body text-[15px] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-[#FBF7EC]"
                >
                  {c.heading.replace(/ in Mogar, Anand$/, '')}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  );
}
