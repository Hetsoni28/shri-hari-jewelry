import HeroSection from '@/components/organisms/HeroSection';
import HomeCategories, { type CategoryTile } from '@/components/organisms/home/HomeCategories';
import HomeNewIn, { type NewInItem } from '@/components/organisms/home/HomeNewIn';
import HomeRates from '@/components/organisms/home/HomeRates';
import HomeCustomOrder from '@/components/organisms/home/HomeCustomOrder';
import HomeVisit from '@/components/organisms/home/HomeVisit';
import { groq } from 'next-sanity';
import { urlForImage } from '@/sanity/image';
import { client } from '@/sanity/client';
import { catalogProductsQuery } from '@/sanity/queries';
import { bestFit, frame } from '@/lib/framing';
import { jsonLd, pageMeta, productAlt } from '@/lib/seo';
import { jewelryStoreLd, websiteLd } from '@/lib/storeLd';
import { categoryKey } from '@/lib/catalog';
import { categoryPageFor } from '@/data/jewelleryCategories';

// Hero: wide photos on a dark background fill the hero edge to edge, with the
// text on a panel toned from the photo itself. Sanity gives each image's size and
// colour palette, so the choice is made from the data (no hand-picking needed).
const heroPhotosQuery = groq`*[_type=="product" && defined(images[0].asset)] | order(_createdAt desc){
  name, category, "slug": slug.current, "image": images[0],
  "w": images[0].asset->metadata.dimensions.width,
  "h": images[0].asset->metadata.dimensions.height,
  "tone": images[0].asset->metadata.palette.dominant.background
}`;

// Order the types appear in, and how many slides in all
const HERO_ORDER = ['Necklaces', 'Set', 'Rings', 'MS Lockets', 'Earrings', 'Bracelet', 'Bangles', 'Kanchain'];
const HERO_SLIDES = 6;

const luminance = (hex?: string) => {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return 1;
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** A deep version of the photo's own background, for the text panel beside it */
const deepen = (hex: string, keep = 0.5) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * keep).toString(16).padStart(2, '0'));
  return `#${ch.join('')}`;
};

// Categories shown in "Browse by piece", in display order. Each tile opens that
// type's /jewellery page, and its count matches the designs listed there.
const CATEGORY_TILES = [
  { value: 'Rings',       label: 'Rings' },
  { value: 'Mala',        label: 'Mala' },
  { value: 'Earrings',    label: 'Earrings' },
  { value: 'Set',         label: 'Sets' },
  { value: 'Necklaces',   label: 'Necklaces' },
  { value: 'Mangalsutra', label: 'Mangalsutra' },
  { value: 'Bracelet',    label: 'Bracelets' },
  { value: 'Pendants',    label: 'Pendants' },
];

type SanityImage = Parameters<typeof urlForImage>[0];
type Product = {
  _id: string;
  name: string;
  slug: string;
  images?: SanityImage[];
  category?: string;
  isNewArrival?: boolean;
  metalType?: string;
};
type RawHero = { name: string; category: string; slug: string; image: SanityImage; w: number; h: number; tone?: string };

export const revalidate = 60;

export const metadata = pageMeta({
  title: 'Gold & Silver Jewellery in Mogar, Anand',
  description:
    'Handcrafted gold and silver jewellery by Shri Hari Jewellers (Padrawala), Mogar, Anand. BIS hallmarked gold rings, mala, sets and made-to-order pieces.',
  path: '/',
});

export default async function Home() {
  const [products, heroRaw]: [Product[], RawHero[]] = await Promise.all([
    client.fetch(catalogProductsQuery), // newest first
    client.fetch(heroPhotosQuery),
  ]);

  // ── Hero — wide photos (at least 6:5) shot on a dark background, newest first,
  // at most two of a kind, taken in HERO_ORDER so the slides vary
  const wideDark = (heroRaw ?? []).filter((p) => p.slug && p.w / p.h >= 1.2 && luminance(p.tone) < 0.2);
  const picked: RawHero[] = [];
  for (let round = 0; round < 2 && picked.length < HERO_SLIDES; round++) {
    for (const cat of HERO_ORDER) {
      const next = wideDark.find((p) => p.category === cat && !picked.includes(p));
      if (next && picked.filter((p) => p.category === cat).length === round) picked.push(next);
      if (picked.length === HERO_SLIDES) break;
    }
  }
  const heroImages = picked
    .map((p) => ({
      src: urlForImage(p.image)?.width(1600).fit('max').quality(85).auto('format').url() || '',
      ratio: p.w / p.h,
      tone: deepen(p.tone!, 0.42),
      name: p.name,
      category: p.category,
      slug: p.slug,
      alt: productAlt({ name: p.name, category: p.category, alt: (p.image as { alt?: string })?.alt }),
    }))
    .filter((p) => p.src !== '');

  // ── Zero-repeat allocator: each product appears in only one section,
  // and each slot takes the best-fitting photo among the matches
  const withImage = products.filter((p) => p.images?.[0]);
  const used = new Set<string>(heroImages.map((h) => h.slug).filter(Boolean) as string[]);
  const take = (match: (p: Product) => boolean) => {
    const pool = withImage.filter((p) => !used.has(p.slug) && match(p));
    const hit = bestFit(pool.length ? pool : withImage.filter(match), (p) => p.images![0]);
    if (hit) used.add(hit.slug);
    return hit;
  };

  const categories: CategoryTile[] = CATEGORY_TILES.flatMap(({ value, label }) => {
    const key = categoryKey(value);
    const inCat = (x: Product) => categoryKey(x.category) === key; // "Bracelet" and "Bracelets" alike
    const count = products.filter(inCat).length;
    const p = count > 0 ? take(inCat) : undefined;
    const page = categoryPageFor(key);
    const href = page ? `/jewellery/${page.slug}` : `/catalog?category=${encodeURIComponent(key)}`;
    return p?.images?.[0] ? [{ label, count, ...frame(p.images[0], 640), href }] : [];
  });

  const customOrder = take((p) => ['Set', 'Necklaces', 'Mangalsutra', 'Mala'].includes(p.category ?? ''));

  // New arrivals first, then the most recently added
  const newIn: NewInItem[] = [...withImage]
    .sort((a, b) => Number(!!b.isNewArrival) - Number(!!a.isNewArrival))
    .filter((p) => !used.has(p.slug))
    .slice(0, 8)
    .map((p) => ({
      name: p.name,
      slug: p.slug,
      category: p.category ?? '',
      metal: p.metalType ?? 'Gold',
      ...frame(p.images![0], 640),
      alt: productAlt({ name: p.name, category: p.category, metal: p.metalType, alt: (p.images![0] as { alt?: string })?.alt }),
      isNew: !!p.isNewArrival,
    }));

  const goldCount = products.filter((p) => p.metalType === 'Gold').length;
  const silverCount = products.filter((p) => p.metalType === 'Silver').length;

  return (
    <div className="flex w-full flex-col bg-[#FDFCFA]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(jewelryStoreLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(websiteLd)} />
      <HeroSection heroImages={heroImages} productCount={products.length} />
      <HomeCategories categories={categories} total={products.length} />
      <HomeNewIn items={newIn} />
      <HomeRates goldCount={goldCount} silverCount={silverCount} />
      <HomeCustomOrder
        image={customOrder?.images?.[0] ? frame(customOrder.images[0], 920) : undefined}
        imageAlt={customOrder ? productAlt({ name: customOrder.name, category: customOrder.category, metal: customOrder.metalType }) : undefined}
      />
      <HomeVisit />
    </div>
  );
}
