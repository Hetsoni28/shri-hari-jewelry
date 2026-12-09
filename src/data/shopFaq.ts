// Questions people ask before visiting the shop — shown on /faq and (the first few)
// on every /jewellery page. Each answer stands on its own, so it still makes sense
// when quoted alone by a search engine or an AI assistant. Only facts the shop states.

import { shopInfo } from '@/data/shopInfo';
import { FULL_ADDRESS } from '@/lib/shop';

export type ShopQA = {
  q: string;
  a: string;
  /** optional link shown under the answer */
  link?: { href: string; label: string };
};

const { name, subtitle, phone1, phone2, address } = shopInfo;
const NAME = `${name} ${subtitle}`;

export const SHOP_FAQ: { title: string; items: ShopQA[] }[] = [
  {
    title: 'Visiting the shop',
    items: [
      {
        q: `Where is ${name} in Mogar?`,
        a: `${NAME} is at ${FULL_ADDRESS}, India. Mogar is in Anand district; ask anyone near the Mahadev Temple or the water tank and they will point you to the shop.`,
        link: { href: '/contact', label: 'Directions and contact' },
      },
      {
        q: `How do I contact ${name}?`,
        a: `Call ${phone1} or ${phone2}, or send a WhatsApp message to ${phone2}. We reply in Gujarati, Hindi or English.`,
        link: { href: '/contact', label: 'Contact page' },
      },
      {
        q: `How long has ${name} been in business?`,
        a: `${NAME} has been a family jewellery business in ${address.city}, ${address.taluka_district} since 2001, making and selling gold and silver ornaments from its own workshop.`,
      },
    ],
  },
  {
    title: 'Gold, purity and price',
    items: [
      {
        q: 'Is your gold jewellery BIS hallmarked?',
        a: `Yes. Gold jewellery from ${name} is BIS hallmarked. Ask us the purity of any design; for a made-to-order piece you choose the purity when you order.`,
      },
      {
        q: 'How is the price of gold jewellery worked out?',
        a: 'Gold jewellery is priced on the day’s gold rate: the weight of the piece multiplied by that day’s rate for its purity, plus the making charge. We tell you the weight and making charge before you buy, so you can see how the price is reached.',
      },
      {
        q: 'Where can I see today’s gold and silver rate in Mogar?',
        a: 'Our home page shows the shop’s rate for the day for 22KT and 24KT gold and for silver. For the exact price of a design, send us its name or photo on WhatsApp.',
        link: { href: '/', label: 'See today’s rate' },
      },
      {
        q: 'Do you sell silver jewellery too?',
        a: `Yes. ${name} sells silver jewellery as well as gold, including silver rings and bracelets. Silver pieces are priced on the day’s silver rate.`,
        link: { href: '/catalog?metal=Silver', label: 'Silver jewellery in the catalogue' },
      },
    ],
  },
  {
    title: 'Designs and custom orders',
    items: [
      {
        q: 'Can I get jewellery made to my own design?',
        a: 'Yes. Pick a design from the catalogue, send a photo on WhatsApp, or describe your idea at the shop. We agree the purity, approximate weight and making charge with you; our craftsmen then make the piece, it is BIS hallmarked, and you collect it from the shop in Mogar.',
      },
      {
        q: 'What kinds of jewellery do you have?',
        a: 'Gold rings, mala and chains, earrings, necklaces, jewellery sets, mangalsutra, bracelets and pendants, plus silver pieces. The online catalogue shows more than 100 designs.',
        link: { href: '/jewellery', label: 'Shop by type of jewellery' },
      },
      {
        q: 'Can I buy jewellery on this website?',
        a: 'The website is a catalogue, with no online checkout. Save the designs you like to your wishlist, send the list to us on WhatsApp, and we will give you the price and keep the pieces ready for you to see at the shop.',
        link: { href: '/wishlist', label: 'Your wishlist' },
      },
      {
        q: 'Is there a catalogue I can download?',
        a: 'Yes. The full catalogue is available as a PDF that you can save on your phone or share with family.',
        link: { href: '/catalog-download', label: 'Download the PDF catalogue' },
      },
    ],
  },
];

/** The shop questions repeated on every /jewellery/<type> page, phrased for that type */
export const categoryShopQuestions = (thing: string) => [
  {
    q: `Where can I buy ${thing} near Anand?`,
    a: `At ${NAME}, ${FULL_ADDRESS}. Call ${phone1} or WhatsApp ${phone2} before you visit and we will keep the designs you like ready.`,
  },
  {
    q: `What is the price of ${thing} today?`,
    a: `Every piece is priced on the day’s rate: the weight of the piece multiplied by that day’s rate for its metal and purity, plus the making charge. Send us the design name on WhatsApp for today’s exact price.`,
  },
  {
    q: `Is the gold BIS hallmarked?`,
    a: `Yes. Gold jewellery from ${name} is BIS hallmarked, and made-to-order pieces are hallmarked before you collect them.`,
  },
  {
    q: `Can ${thing} be made to order?`,
    a: 'Yes. Choose a design here, send a photo on WhatsApp, or describe your idea at the shop. We agree the purity, weight and making charge with you, and our craftsmen make the piece in our own workshop.',
  },
];
