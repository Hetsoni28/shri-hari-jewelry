'use client';

import Link from 'next/link';
import FramedImage, { type Fit } from '@/components/atoms/FramedImage';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ASK_RATE_HREF, useMetalRateState } from '@/hooks/useMetalRates';
import { shopInfo } from '@/data/shopInfo';

// ─────────────────────────────────────────────────────────────────────────────
// The jharokha facade.
//
// The welcome animation ends with the haveli doors opening; the hero is what you
// find inside: three arched windows on a brass sill, each holding a piece. Pieces
// move through the windows in a slow wave (right → centre → left), the centre
// window is the one being shown, and tapping a side window brings its piece in.
//
// Each piece stays SLIDE_MS. The gold line on the sill runs on a CSS animation of
// that length and advances the facade when it ends, so hovering (which pauses the
// animation) pauses the facade too.
// ─────────────────────────────────────────────────────────────────────────────

const SLIDE_MS = 6000;
const EASE = [0.22, 1, 0.36, 1] as const;

type HeroImage = { src: string; fit: Fit; ratio: number; alt?: string; name: string; category: string; slug?: string };
type Props = { heroImages?: HeroImage[]; productCount?: number };

const CATEGORY_LABEL: Record<string, string> = { Set: 'Sets' };
const label = (c: string) => CATEGORY_LABEL[c] ?? c;
const pad = (n: number) => String(n).padStart(2, '0');
const hrefOf = (p: HeroImage) =>
  p.slug ? `/catalog/${encodeURIComponent(p.slug)}` : `/catalog?category=${encodeURIComponent(p.category)}`;

const WHATSAPP_HREF = `https://wa.me/${shopInfo.phone2.replace(/\D/g, '')}?text=${encodeURIComponent(
  'Namaste! I saw your collection on the website and would like to know more.',
)}`;

// Faint jaali (pierced-stone lattice) behind the windows — a static image, painted once
const JAALI = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='#B8963E' stroke-width='0.9' opacity='0.55'><path d='M28 4c6 8 6 16 0 24c-6-8-6-16 0-24zM28 28c6 8 6 16 0 24c-6-8-6-16 0-24zM4 28c8-6 16-6 24 0c-8 6-16 6-24 0zM28 28c8-6 16-6 24 0c-8 6-16 6-24 0z'/><circle cx='28' cy='28' r='2.2'/><circle cx='0' cy='0' r='2.2'/><circle cx='56' cy='0' r='2.2'/><circle cx='0' cy='56' r='2.2'/><circle cx='56' cy='56' r='2.2'/></g></svg>`,
)}")`;

// ── The splash loader covers the page on a full load. Hold the intro until it
// lifts so the entrance is actually seen; on client-side navigation there is
// no loader and the intro plays straight away.
type LoaderWindow = Window & { __shLoaderDone?: boolean };

function subscribeLoader(onChange: () => void) {
  window.addEventListener('sh:loader-done', onChange);
  // Safety net in case the loader never reports in
  const fallback = setTimeout(() => {
    (window as LoaderWindow).__shLoaderDone = true;
    onChange();
  }, 4000);
  return () => {
    window.removeEventListener('sh:loader-done', onChange);
    clearTimeout(fallback);
  };
}

function useIntroReady() {
  return useSyncExternalStore(subscribeLoader, () => !!(window as LoaderWindow).__shLoaderDone, () => false);
}

const intro = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.25 + 0.09 * i } }),
};

// ── One arched window ───────────────────────────────────────────────────────
function Window({
  piece,
  index,
  role,
  delay,
  reduceMotion,
  onSelect,
}: {
  piece: HeroImage;
  index: number;
  role: 'side' | 'centre';
  delay: number;
  reduceMotion: boolean;
  onSelect?: () => void;
}) {
  const centre = role === 'centre';

  const glass = (
    <div className={`relative overflow-hidden rounded-t-full bg-[#EFE8DA] ${centre ? 'aspect-[3/4.3]' : 'aspect-[3/4]'}`}>
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={index}
          className="absolute inset-0"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: EASE, delay } }}
          transition={{ opacity: { duration: 0.9, ease: EASE, delay }, scale: { duration: 2.2, ease: EASE, delay } }}
        >
          <FramedImage
            src={piece.src}
            fit={piece.fit}
            ratio={piece.ratio}
            alt={centre ? piece.alt || `${piece.name} — ${label(piece.category)}` : ''}
            priority={centre}
            eager
            sizes={centre ? '(min-width: 1024px) 320px, 52vw' : '(min-width: 1024px) 220px, 30vw'}
          />
        </motion.div>
      </AnimatePresence>
      {/* Glass: a soft inner edge so the photo sits inside the stone, not on top of it */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35),inset_0_-40px_60px_-40px_rgba(28,23,38,0.35)]" />
      {!centre && <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FDFCFA]/25 transition-opacity duration-500 group-hover:opacity-0" />}
    </div>
  );

  return (
    <div className="relative">
      {/* Stone surround: an offset gold line, with a small finial over the centre window */}
      <div aria-hidden="true" className={`absolute rounded-t-full border border-[#C9A74D]/50 ${centre ? '-inset-2.5 sm:-inset-3.5' : '-inset-1.5 sm:-inset-2.5'}`} />
      {centre && (
        <svg aria-hidden="true" viewBox="0 0 24 30" className="absolute -top-9 left-1/2 h-6 w-5 -translate-x-1/2 sm:-top-11 sm:h-7 sm:w-6">
          <path d="M12 1c2.6 3.4 4 6.2 4 8.6a4 4 0 0 1-8 0C8 7.2 9.4 4.4 12 1z" fill="#C9A74D" />
          <path d="M5 21c2.4-.4 4.8-2.2 7-6 2.2 3.8 4.6 5.6 7 6-2.4.5-4.8 2.4-7 7-2.2-4.6-4.6-6.5-7-7z" fill="none" stroke="#C9A74D" strokeWidth="1.1" />
        </svg>
      )}

      {onSelect ? (
        <button
          type="button"
          onClick={onSelect}
          aria-label={`Show ${piece.name} (${label(piece.category)})`}
          className="group relative block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#8069BF]"
        >
          {glass}
        </button>
      ) : (
        <Link href={hrefOf(piece)} className="relative block focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#8069BF]" aria-label={`View ${piece.name}`}>
          {glass}
        </Link>
      )}
    </div>
  );
}

export default function HeroSection({ heroImages = [], productCount }: Props) {
  const reduceMotion = !!useReducedMotion();
  const ready = useIntroReady();
  const { rates, status: rateStatus } = useMetalRateState();

  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);

  const total = heroImages.length;
  const at = (i: number) => ((i % total) + total) % total;
  const go = useCallback(
    (i: number, d: 1 | -1 = 1) => {
      setDir(d);
      setCurrent(((i % total) + total) % total);
    },
    [total],
  );

  // Warm the cache with the piece that enters next so the change never shows a blank window
  useEffect(() => {
    if (total < 2) return;
    const next = new window.Image();
    next.src = heroImages[(current + 2) % total].src;
  }, [current, total, heroImages]);

  const anim = (i: number) =>
    reduceMotion ? {} : { variants: intro, custom: i, initial: 'hidden', animate: ready ? 'show' : 'hidden' };

  const item = heroImages[current];
  const trio = total >= 3;
  // The wave travels the way the pieces move: forward = right window changes first
  const wave = (pos: -1 | 0 | 1) => (reduceMotion ? 0 : (dir === 1 ? 1 - pos : pos + 1) * 0.14);

  // Windows rise into place one after another once the doors have opened
  const rise = (i: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 40 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 },
          transition: { duration: 1.1, ease: EASE, delay: 0.1 + i * 0.12 },
        };

  const facade = item && (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* Jaali screen behind the windows, fading out at the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -bottom-6 -top-16 [mask-image:radial-gradient(ellipse_at_50%_55%,black_20%,transparent_70%)]"
        style={{ backgroundImage: JAALI, backgroundSize: '56px 56px', opacity: 0.5 }}
      />

      {/* Windows — on phones the side windows run off the screen edges */}
      <div
        className={`relative mx-auto grid items-end ${
          trio
            ? 'w-[128%] -translate-x-[10.9375%] grid-cols-[1fr_1.75fr_1fr] gap-4 sm:w-full sm:translate-x-0 sm:gap-6 lg:gap-7'
            : 'max-w-[360px] grid-cols-1'
        } lg:max-w-[min(100%,max(30rem,calc((100svh-15rem)*1.12)))]`}
      >
        {trio && (
          <motion.div {...rise(1)} className="pb-[9%]">
            <Window piece={heroImages[at(current - 1)]} index={at(current - 1)} role="side" delay={wave(-1)} reduceMotion={reduceMotion} onSelect={() => go(current - 1, -1)} />
          </motion.div>
        )}
        <motion.div {...rise(0)}>
          <Window piece={item} index={current} role="centre" delay={wave(0)} reduceMotion={reduceMotion} />
        </motion.div>
        {trio && (
          <motion.div {...rise(2)} className="pb-[9%]">
            <Window piece={heroImages[at(current + 1)]} index={at(current + 1)} role="side" delay={wave(1)} reduceMotion={reduceMotion} onSelect={() => go(current + 1, 1)} />
          </motion.div>
        )}
      </div>

      {/* Brass sill: the window ledge, with the timer running along it */}
      <motion.div
        {...(reduceMotion ? {} : { initial: { scaleX: 0 }, animate: ready ? { scaleX: 1 } : { scaleX: 0 }, transition: { duration: 1.2, ease: EASE, delay: 0.2 } })}
        className="relative mt-5 h-[3px] origin-center bg-[linear-gradient(90deg,transparent,#B8963E_12%,#E8CF85_50%,#B8963E_88%,transparent)] sm:mt-7"
      >
        {total > 1 && !reduceMotion && (
          <span aria-hidden="true" className="absolute inset-x-[30%] -bottom-[5px] h-[2px] bg-[#EFE8DA]">
            <span
              key={current}
              className="block h-full origin-left bg-[#8069BF]"
              style={{ animation: `hero-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: hovered || !ready ? 'paused' : 'running' }}
              onAnimationEnd={() => go(current + 1, 1)}
            />
          </span>
        )}
      </motion.div>

      {/* Caption for the centre window */}
      <div className="relative mt-6 flex items-start justify-between gap-6 sm:mt-7">
        <div aria-live="polite" className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <p className="font-label text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A6D25]">
                {label(item.category)}
              </p>
              <Link
                href={hrefOf(item)}
                className="group mt-1 inline-flex max-w-full items-baseline gap-2 font-headline text-[18px] leading-snug text-[#1C1726] transition-colors hover:text-[#8069BF] sm:text-[20px]"
              >
                <span className="line-clamp-2 sm:line-clamp-1">{item.name}</span>
                <svg width="14" height="9" viewBox="0 0 16 10" fill="none" aria-hidden="true" className="shrink-0 translate-y-[-1px] transition-transform duration-300 group-hover:translate-x-1">
                  <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {total > 1 && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => go(current - 1, -1)}
              aria-label="Previous piece"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E1D8C4] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-white"
            >
              <svg width="14" height="9" viewBox="0 0 16 10" fill="none" aria-hidden="true" className="rotate-180">
                <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
            <span className="w-14 text-center font-label text-[11px] tabular-nums tracking-[0.12em] text-[#6B6577]">
              {pad(current + 1)} / {pad(total)}
            </span>
            <button
              type="button"
              onClick={() => go(current + 1, 1)}
              aria-label="Next piece"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E1D8C4] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-white"
            >
              <svg width="14" height="9" viewBox="0 0 16 10" fill="none" aria-hidden="true">
                <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section aria-label="Shri Hari Jewellers — featured pieces" className="relative w-full overflow-hidden bg-[#FDFCFA]">
      {/* Warm light falling on the facade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] top-[-10%] h-[880px] w-[880px] rounded-full bg-[radial-gradient(circle,rgba(232,207,133,0.20)_0%,rgba(232,207,133,0)_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-[-20%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(128,105,191,0.08)_0%,rgba(128,105,191,0)_65%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* ── Facade: first on phones, so the jewellery is the first thing seen ── */}
          <div className="min-w-0 pt-6 lg:order-2 lg:col-span-7 lg:pl-6 lg:pt-10">{facade}</div>

          {/* ── Words ── */}
          <div className="min-w-0 lg:order-1 lg:col-span-5">
            <motion.p
              {...anim(0)}
              className="flex items-center gap-3 font-label text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A6D25]"
            >
              <span className="h-px w-8 bg-[#C9A74D]" />
              Mogar, Anand · Since 2001
            </motion.p>

            {/* Each line rises out of its own mask */}
            <h1 className="mt-6 font-headline text-[clamp(2.7rem,4.9vw,4.6rem)] font-medium leading-none tracking-[-0.022em] text-[#1C1726]">
              {[<>Jewellery</>, <>made to be</>, <><em className="font-normal italic text-[#8069BF]">handed down.</em></>].map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.08em]">
                  <motion.span
                    className="block"
                    {...(reduceMotion
                      ? {}
                      : {
                          initial: { y: '105%' },
                          animate: ready ? { y: '0%' } : { y: '105%' },
                          transition: { duration: 1, ease: EASE, delay: 0.3 + i * 0.12 },
                        })}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p {...anim(1)} lang="gu" className="mt-4 font-headline text-[19px] text-[#8A6D25] sm:text-[21px]">
              પેઢી દર પેઢી ચાલે એવા દાગીના
            </motion.p>

            <motion.p {...anim(2)} className="mt-6 max-w-[31rem] font-body text-[16px] leading-[1.7] text-[#5F5A6B] sm:text-[17px]">
              Gold and silver ornaments handcrafted in our family workshop — BIS hallmarked, priced on the day&apos;s
              rate, and made to order when you want a piece that is only yours.
            </motion.p>

            <motion.div {...anim(3)} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Link
                href="/catalog"
                className="group inline-flex items-center gap-3 bg-[#1C1726] px-7 py-4 font-label text-[12px] font-semibold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#8069BF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8069BF]"
              >
                Explore {productCount && productCount > 0 ? `${productCount} designs` : 'the catalogue'}
                <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </Link>

              <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2.5 font-label text-[14px] font-semibold text-[#1C1726]">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[18px] w-[18px] text-[#25D366]">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span className="border-b border-[#C9A74D]/70 pb-0.5 transition-colors duration-300 group-hover:border-[#1C1726]">Ask us on WhatsApp</span>
              </a>
            </motion.div>

            {/* Facts a buyer actually checks — the live rate first */}
            <motion.dl {...anim(4)} className="mt-12 grid max-w-[31rem] grid-cols-3 divide-x divide-[#E9E3D6] border-y border-[#E9E3D6]">
              <div className="py-4 pr-3 sm:pr-5">
                <dt className="font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6577] sm:text-[11px]">22KT today</dt>
                <dd className="mt-1.5 font-headline text-[19px] tabular-nums text-[#1C1726] sm:text-[24px]">
                  {rates ? (
                    `₹${rates.gold22.toLocaleString('en-IN')}`
                  ) : rateStatus === 'unavailable' ? (
                    <a href={ASK_RATE_HREF} target="_blank" rel="noopener noreferrer" className="tap-target inline-block border-b border-[#C9A74D]/70 py-2 text-[17px] transition-colors hover:text-[#8069BF] sm:text-[20px]">
                      Ask us
                    </a>
                  ) : (
                    <span className="text-[#CFC8BA]">₹ —</span>
                  )}
                </dd>
                <dd className="mt-0.5 flex items-center gap-1.5 font-label text-[11px] text-[#6B6577]">
                  <span className={`h-1.5 w-1.5 rounded-full ${rates ? 'bg-emerald-500' : 'bg-[#C9A74D]'}`} aria-hidden="true" />
                  {rates ? 'per gram, our rate' : 'on WhatsApp'}
                </dd>
              </div>
              <div className="px-3 py-4 sm:px-5">
                <dt className="font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6577] sm:text-[11px]">Hallmark</dt>
                <dd className="mt-1.5 font-headline text-[19px] text-[#1C1726] sm:text-[24px]">BIS</dd>
                <dd className="mt-0.5 font-label text-[11px] text-[#6B6577]">certified gold</dd>
              </div>
              <div className="py-4 pl-3 sm:pl-5">
                <dt className="font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6577] sm:text-[11px]">Since</dt>
                <dd className="mt-1.5 font-headline text-[19px] tabular-nums text-[#1C1726] sm:text-[24px]">2001</dd>
                <dd className="mt-0.5 font-label text-[11px] text-[#6B6577]">family workshop</dd>
              </div>
            </motion.dl>
          </div>
        </div>
      </div>

      {/* Closing gold hairline */}
      <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A74D]/50 to-transparent" />
    </section>
  );
}
