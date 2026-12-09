import Link from 'next/link';
import QuestionList from '@/components/organisms/QuestionList';
import { ArrowRight, Eyebrow } from '@/components/organisms/home/SectionHeading';
import { shopInfo } from '@/data/shopInfo';
import { SHOP_FAQ } from '@/data/shopFaq';
import { SITE_NAME, SITE_URL, jsonLd, pageMeta } from '@/lib/seo';
import { whatsappHref } from '@/lib/shop';

export const metadata = pageMeta({
  title: 'Questions & Answers – Jewellers in Mogar, Anand',
  description:
    'Where Shri Hari Jewellers is in Mogar, Anand, how gold jewellery is priced on the day’s rate, BIS hallmarking, custom orders and how to contact us.',
  path: '/faq',
});

// Plain visible questions and answers. (FAQ rich results are limited to government and
// health sites, so there's no FAQPage markup — just a WebPage that belongs to the store.)
const pageLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${SITE_URL}/faq#page`,
  name: `Questions & Answers | ${SITE_NAME}`,
  url: `${SITE_URL}/faq`,
  inLanguage: 'en-IN',
  isPartOf: { '@id': `${SITE_URL}/#website` },
  about: { '@id': `${SITE_URL}/#store` },
};

export default function FaqPage() {
  return (
    <div className="bg-[#FDFCFA]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(pageLd)} />

      <header className="mx-auto max-w-5xl px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <Eyebrow>Questions &amp; answers</Eyebrow>
        <h1 className="mt-5 font-headline text-[clamp(2.3rem,5vw,3.8rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#1C1726]">
          Buying jewellery from <em className="font-normal italic text-[#8069BF]">{SITE_NAME}</em>
        </h1>
        <p className="mt-6 max-w-2xl font-body text-[17px] leading-[1.75] text-[#4F4A5B]">
          The questions people ask us most, about finding the shop in Mogar, how gold is priced, hallmarking and
          custom orders. Anything else, call {shopInfo.phone1} or send us a message on WhatsApp.
        </p>
        <nav aria-label="Topics" className="mt-8">
          <ul className="flex flex-wrap gap-3">
            {SHOP_FAQ.map((g, i) => (
              <li key={g.title}>
                <a
                  href={`#topic-${i + 1}`}
                  className="inline-flex min-h-11 items-center border border-[#E1D8C4] bg-white px-4 font-body text-[15px] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-[#FBF7EC]"
                >
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="mx-auto max-w-5xl px-5 pb-20 sm:px-8 lg:px-12">
        {SHOP_FAQ.map((g, i) => (
          <section key={g.title} id={`topic-${i + 1}`} aria-labelledby={`topic-${i + 1}-title`} className="scroll-mt-28 pt-16">
            <h2 id={`topic-${i + 1}-title`} className="mb-8 font-headline text-[clamp(1.7rem,2.8vw,2.3rem)] font-medium text-[#1C1726]">
              {g.title}
            </h2>
            <QuestionList items={g.items} />
          </section>
        ))}

        <div className="mt-16 flex flex-col gap-5 border border-[#E9E3D6] bg-white p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <p className="font-headline text-[22px] leading-snug text-[#1C1726]">Still have a question?</p>
          <div className="flex flex-wrap gap-4">
            <a
              href={whatsappHref('Namaste! I have a question about your jewellery.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center bg-[#1C1726] px-6 font-label text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#8069BF]"
            >
              Ask on WhatsApp
            </a>
            <Link
              href="/contact"
              className="group inline-flex min-h-12 items-center gap-2.5 font-label text-[13px] font-semibold text-[#1C1726]"
            >
              <span className="border-b border-[#C9A74D]/70 pb-1 group-hover:border-[#1C1726]">Visit the shop</span>
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
