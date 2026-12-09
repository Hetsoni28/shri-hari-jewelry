import Link from 'next/link';
import { ArrowRight } from '@/components/organisms/home/SectionHeading';

export type Question = { q: string; a: string; link?: { href: string; label: string } };

// Questions as visible headings with the answer directly underneath: easy to scan,
// and each answer can be quoted on its own by search and AI answer engines.
// headingLevel: 3 when the list sits under its own <h2>.
export default function QuestionList({ items, headingLevel = 3 }: { items: Question[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <dl className="divide-y divide-[#E9E3D6] border-y border-[#E9E3D6]">
      {items.map((item) => (
        <div key={item.q} className="py-7 sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-10 sm:py-8">
          <dt>
            <H className="font-headline text-[19px] leading-snug text-[#1C1726] sm:text-[21px]">{item.q}</H>
          </dt>
          <dd className="mt-3 sm:mt-0">
            <p className="font-body text-[16px] leading-[1.75] text-[#4F4A5B]">{item.a}</p>
            {item.link && (
              <Link
                href={item.link.href}
                className="group mt-3 inline-flex items-center gap-2 border-b border-[#C9A74D]/70 pb-0.5 font-label text-[13px] font-semibold text-[#1C1726] transition-colors hover:border-[#1C1726]"
              >
                {item.link.label}
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
