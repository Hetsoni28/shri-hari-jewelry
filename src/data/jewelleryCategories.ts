// Landing pages for each kind of piece: /jewellery/<slug>
//
// Each page gets its own words (search engines and AI answer engines rank pages that
// say something specific, not a filtered grid). Only facts the shop already states
// elsewhere on the site are used: BIS hallmarked gold, made to order in the family
// workshop, priced on the day's rate, in Mogar since 2001. Counts come from Sanity.

export type QA = { q: string; a: string };

export type JewelleryCategory = {
  /** URL segment: /jewellery/<slug> */
  slug: string;
  /** normalised catalogue key (lib/catalog.ts categoryKey) — also the /catalog?category= value */
  key: string;
  /** short name, plural: "Rings" */
  name: string;
  /** Gujarati name shown under the heading and used as a search term */
  gujarati: string;
  /** H1 / page title, carries the local keyword */
  heading: string;
  /** meta description (≤160 characters) */
  description: string;
  /** opening paragraphs: the first one answers "what can I get here" on its own */
  intro: string[];
  /** questions specific to this kind of piece (shared shop questions are added on the page) */
  questions: QA[];
};

export const JEWELLERY_CATEGORIES: JewelleryCategory[] = [
  {
    slug: 'rings',
    key: 'rings',
    name: 'Rings',
    gujarati: 'સોનાની વીંટી',
    heading: 'Gold Rings in Mogar, Anand',
    description:
      'Gold rings for women and men at Shri Hari Jewellers, Mogar, Anand: BIS hallmarked, priced on the day’s gold rate, and made to order in our workshop.',
    intro: [
      'Shri Hari Jewellers (Padrawala) in Mogar, Anand makes and sells gold rings for women and men: everyday bands, engagement and wedding rings, and heavier statement rings. Our gold is BIS hallmarked and every ring is priced on the day’s gold rate.',
      'Every design below can be seen at the shop, and any of them can be made to your size or changed to your taste in our own workshop. Save the ones you like and send them to us on WhatsApp for today’s price.',
    ],
    questions: [
      {
        q: 'How do I get the right ring size?',
        a: 'Bring a ring that already fits you well to the shop in Mogar and we will match its size. If the ring is a gift, tell us the finger and we will help you choose a size that can be adjusted later.',
      },
      {
        q: 'Do you have gold rings for men?',
        a: 'Yes. The catalogue has rings for men and for women, and each one is labelled. We can also make a men’s ring to your own design.',
      },
    ],
  },
  {
    slug: 'mala',
    key: 'mala',
    name: 'Mala',
    gujarati: 'સોનાની માળા',
    heading: 'Gold Mala & Chains in Mogar, Anand',
    description:
      'Gold mala and chains at Shri Hari Jewellers, Mogar, Anand: daily-wear and festive designs for women and men, BIS hallmarked and priced on the day’s rate.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold mala and chains for daily wear, festivals and weddings, for women and for men. Our gold is BIS hallmarked, and the price of each mala is worked out from its weight and the day’s gold rate.',
      'A mala can be made longer, shorter, lighter or heavier than the piece in the photo. Choose a design below, then ask us on WhatsApp for its weight and today’s price, or visit the shop to try it on.',
    ],
    questions: [
      {
        q: 'Can a mala be made in a different length or weight?',
        a: 'Yes. Most designs can be made to a length and weight you choose in our workshop. Tell us the design name and what you need, and we will tell you the approximate weight and price.',
      },
    ],
  },
  {
    slug: 'earrings',
    key: 'earrings',
    name: 'Earrings',
    gujarati: 'સોનાની બુટ્ટી',
    heading: 'Gold Earrings in Mogar, Anand',
    description:
      'Gold earrings at Shri Hari Jewellers, Mogar, Anand: studs, drops and festive earrings, BIS hallmarked gold priced on the day’s rate, made to order.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold earrings (બુટ્ટી) for everyday wear and for occasions: small studs, drops and fuller festive designs. Our gold is BIS hallmarked and priced on the day’s gold rate.',
      'Earrings can be made to match a necklace or set you already own. Send us a photo on WhatsApp and we will suggest a design, or choose one of the pieces below.',
    ],
    questions: [
      {
        q: 'Can you make earrings to match my necklace or set?',
        a: 'Yes. Bring the piece to the shop or send a clear photo on WhatsApp and our workshop can make earrings in a matching design.',
      },
    ],
  },
  {
    slug: 'sets',
    key: 'set',
    name: 'Jewellery sets',
    gujarati: 'સોનાના સેટ',
    heading: 'Gold Jewellery Sets in Mogar, Anand',
    description:
      'Gold pendant sets, necklace sets and bridal sets at Shri Hari Jewellers, Mogar, Anand: BIS hallmarked, priced on the day’s gold rate, made to order.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold jewellery sets (a pendant or necklace with matching earrings) for weddings, festivals and family occasions. Our gold is BIS hallmarked and every set is priced on the day’s gold rate.',
      'Bridal sets are often made to order so the weight, length and design suit the bride. Start with a design below, then talk to us at the shop or on WhatsApp about the changes you want.',
    ],
    questions: [
      {
        q: 'How early should I order a bridal set?',
        a: 'Talk to us as early as you can. The time needed depends on the design and the workshop’s current orders, so ask us when you order and we will give you a date.',
      },
    ],
  },
  {
    slug: 'necklaces',
    key: 'necklaces',
    name: 'Necklaces',
    gujarati: 'સોનાનો હાર',
    heading: 'Gold Necklaces in Mogar, Anand',
    description:
      'Gold necklaces (haar) at Shri Hari Jewellers, Mogar, Anand: light and heavy designs, BIS hallmarked gold priced on the day’s rate, made to order.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold necklaces (હાર), from light pieces for regular wear to heavier designs for weddings. Our gold is BIS hallmarked and every necklace is priced on the day’s gold rate.',
      'A necklace can be made with matching earrings to form a set. Choose a design below and ask us on WhatsApp for its weight and today’s price.',
    ],
    questions: [
      {
        q: 'Can I buy matching earrings with a necklace?',
        a: 'Yes. Many necklaces can be paired with earrings in the same design, made in our workshop. See our jewellery sets too.',
      },
    ],
  },
  {
    slug: 'mangalsutra',
    key: 'mangalsutra',
    name: 'Mangalsutra',
    gujarati: 'મંગળસૂત્ર',
    heading: 'Gold Mangalsutra in Mogar, Anand',
    description:
      'Gold mangalsutra designs at Shri Hari Jewellers, Mogar, Anand: traditional and modern, BIS hallmarked, priced on the day’s gold rate, made to order.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold mangalsutra (મંગળસૂત્ર) in traditional and modern designs, for daily wear and for the wedding day. Our gold is BIS hallmarked and every mangalsutra is priced on the day’s gold rate.',
      'The length of the chain and the design of the pendant can both be made to order. Choose a design below, or bring an idea to the shop.',
    ],
    questions: [
      {
        q: 'Can the mangalsutra chain length be changed?',
        a: 'Yes. Tell us the length you want and our workshop will make the chain to suit; the price changes with the weight.',
      },
    ],
  },
  {
    slug: 'bracelets',
    key: 'bracelet',
    name: 'Bracelets',
    gujarati: 'બ્રેસલેટ',
    heading: 'Gold & Silver Bracelets in Mogar, Anand',
    description:
      'Gold and silver bracelets for men and women at Shri Hari Jewellers, Mogar, Anand. BIS hallmarked gold, priced on the day’s rate, made to order.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold and silver bracelets for men and women, from fine chains to heavier links. Our gold is BIS hallmarked and every bracelet is priced on the day’s rate for its metal.',
      'Bracelets can be made to your wrist size in our workshop. Choose a design below and send it to us on WhatsApp for the weight and today’s price.',
    ],
    questions: [
      {
        q: 'Can a bracelet be made to my wrist size?',
        a: 'Yes. Tell us your wrist size, or bring a bracelet that fits, and the piece will be made to suit.',
      },
    ],
  },
  {
    slug: 'pendants',
    key: 'pendants',
    name: 'Pendants',
    gujarati: 'સોનાનું પેન્ડન્ટ',
    heading: 'Gold Pendants in Mogar, Anand',
    description:
      'Gold pendants at Shri Hari Jewellers, Mogar, Anand: devotional and modern designs, BIS hallmarked gold priced on the day’s rate, made to order.',
    intro: [
      'Shri Hari Jewellers in Mogar, Anand has gold pendants in devotional and modern designs, to wear on a chain you own or with a new one. Our gold is BIS hallmarked and every pendant is priced on the day’s gold rate.',
      'A pendant can be made with a name, initial or symbol of your choice in our workshop. Choose a design below or send us your idea on WhatsApp.',
    ],
    questions: [
      {
        q: 'Can you make a pendant with a name or a god’s image?',
        a: 'Yes. Send us the name, initial or image you want on WhatsApp, or bring it to the shop, and we will make the pendant in our workshop.',
      },
    ],
  },
];

export const categoryBySlug = (slug: string) => JEWELLERY_CATEGORIES.find((c) => c.slug === slug);

/** Landing page for a catalogue category key, when there is one */
export const categoryPageFor = (key: string) => JEWELLERY_CATEGORIES.find((c) => c.key === key);
