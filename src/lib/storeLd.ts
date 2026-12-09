import { shopInfo } from '@/data/shopInfo';
import { JEWELLERY_CATEGORIES } from '@/data/jewelleryCategories';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo';
import { MAPS_HREF } from '@/lib/shop';

const { address } = shopInfo;

// Add these to shopInfo when known and they'll appear here (never guess them):
// exact map coordinates, opening hours and Google Business Profile / social links.

/** schema.org JewelryStore — the shop as a local business (home + contact pages) */
export const jewelryStoreLd = {
  '@context': 'https://schema.org',
  '@type': 'JewelryStore',
  '@id': `${SITE_URL}/#store`,
  name: SITE_NAME,
  alternateName: ['શ્રી હરિ જ્વેલર્સ', `${SITE_NAME} ${shopInfo.subtitle.replace(/[()]/g, '')}`],
  description:
    'Family jewellery shop in Mogar, Anand since 2001: handcrafted gold and silver jewellery, BIS hallmarked gold, priced on the day’s rate and made to order in our own workshop.',
  url: SITE_URL,
  image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
  logo: `${SITE_URL}/icon.svg`,
  telephone: shopInfo.phone1.replace(/\s+/g, ''),
  contactPoint: [shopInfo.phone1, shopInfo.phone2].map((ph) => ({
    '@type': 'ContactPoint',
    telephone: ph.replace(/\s+/g, ''),
    contactType: 'customer service',
    areaServed: 'IN',
    availableLanguage: ['Gujarati', 'Hindi', 'English'],
  })),
  address: {
    '@type': 'PostalAddress',
    streetAddress: `${address.line1}, ${address.line2}`,
    addressLocality: address.city,
    addressRegion: address.state,
    addressCountry: 'IN',
    ...(address.pin && { postalCode: address.pin }),
  },
  hasMap: MAPS_HREF,
  areaServed: [
    { '@type': 'City', name: address.city },
    { '@type': 'AdministrativeArea', name: `${address.taluka_district} district` },
    { '@type': 'State', name: address.state },
  ],
  founder: { '@type': 'Person', name: shopInfo.owner },
  foundingDate: '2001',
  currenciesAccepted: 'INR',
  knowsAbout: [
    'Gold jewellery', 'Silver jewellery', 'BIS hallmarked gold', '22KT gold jewellery',
    'Custom jewellery', 'Bridal jewellery', 'Mangalsutra', 'Gold mala',
  ],
  // What the shop sells, one entry per jewellery page
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Gold and silver jewellery',
    itemListElement: JEWELLERY_CATEGORIES.map((c) => ({
      '@type': 'OfferCatalog',
      name: c.heading.replace(/ in Mogar, Anand$/, ''),
      url: `${SITE_URL}/jewellery/${c.slug}`,
    })),
  },
};

/** schema.org WebSite */
export const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: 'શ્રી હરિ જ્વેલર્સ',
  url: SITE_URL,
  inLanguage: 'en-IN',
  publisher: { '@id': `${SITE_URL}/#store` },
};
