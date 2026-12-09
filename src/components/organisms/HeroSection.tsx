'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ASK_RATE_HREF, useMetalRateState } from '@/hooks/useMetalRates';
import { shopInfo } from '@/data/shopInfo';

// ─────────────────────────────────────────────────────────────────────────────
// Full-bleed hero.
//
// A wide photo fills the hero edge to edge; its left side melts into a panel
// toned from the photo's own background, so photo and text read as one image.
// Each piece is lifted into view like a shutter rising (the motif of the welcome
// gate and its jharokha), and the panel's tone shifts with it.
//
// Only transforms and opacity move (the reveal is a pair of opposite translates
// inside an overflow box, not a clip), so the large photo stays on the GPU.
// The bar under the current slide runs SLIDE_MS on a CSS animation and moves the
// slideshow on when it ends; hovering pauses it.
// ─────────────────────────────────────────────────────────────────────────────

const SLIDE_MS = 6500;
const EASE = [0.22, 1, 0.36, 1] as const;
/** slow in, slow out — the shutter */
const HAND = [0.7, 0, 0.25, 1] as const;

type HeroImage = { src: string; ratio: number; tone: string; alt?: string; name: string; category: string; slug?: string };
type Props = { heroImages?: HeroImage[]; productCount?: number };

const CATEGORY_LABEL: Record<string, string> = { Set: 'Pendant set', 'MS Lockets': 'Locket', Necklaces: 'Necklace', Rings: 'Rings' };
const label = (c: string) => CATEGORY_LABEL[c] ?? c;
const pad = (n: number) => String(n).padStart(2, '0');
const hrefOf = (p: HeroImage) =>
  p.slug ? `/catalog/${encodeURIComponent(p.slug)}` : `/catalog?category=${encodeURIComponent(p.category)}`;

const WHATSAPP_HREF = `https://wa.me/${shopInfo.phone2.replace(/\D/g, '')}?text=${encodeURIComponent(
  'Namaste! I saw your collection on the website and would like to know more.',
)}`;
const FALLBACK_TONE = '#2A1B16';

const ARROW = (
  <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
    <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

// ── The splash loader covers the page on a full load. Hold the intro until it
// lifts so the entrance is actually seen; on client-side navigation there is
// no loader and the intro plays straight away.
type LoaderWindow = Window & { __shLoaderDone?: boolean };

function subscribeLoader(onChange: () => void) {
  window.addEventListener('sh:loader-done', onChange);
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

const rise = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay: 0.55 + 0.1 * i } }),
};

// ── One photo layer ─────────────────────────────────────────────────────────
// Every photo that has been on show (and the one coming next) stays mounted, so
// an image is never re-created or pulled out mid-load; a slide change only swaps
// which layer is on top.
// The piece on show rises into view: the outer box moves up from below while the
// photo inside moves down by the same amount, so the photo itself stays put and
// is uncovered from the bottom edge up. The one it replaces waits underneath.
type Role = 'current' | 'prev' | 'idle';

function PhotoLayer({
  piece,
  role,
  from,
  shown,
  delay,
  reduceMotion,
  priority,
}: {
  piece: HeroImage;
  role: Role;
  /** 1: rises from below (next), -1: comes down from above (previous) */
  from: 1 | -1;
  shown: boolean;
  delay: number;
  reduceMotion: boolean;
  priority: boolean;
}) {
  const off = `${from * 100}%`;
  const back = `${-from * 100}%`;
  const isCurrent = role === 'current';
  const shutter = { duration: 1.5, ease: HAND, delay };
  const z = isCurrent ? 'z-[2]' : role === 'prev' ? 'z-[1]' : 'z-0';

  const image = (
    <Image
      src={piece.src}
      alt={isCurrent ? piece.alt || piece.name : ''}
      fill
      sizes="(min-width: 1024px) 66vw, 100vw"
      loading="eager"
      fetchPriority={priority ? 'high' : undefined}
      quality={85}
      className="object-cover"
    />
  );

  if (reduceMotion) {
    return (
      <motion.div
        aria-hidden={!isCurrent}
        className={`absolute inset-0 ${z}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: role === 'idle' || (isCurrent && !shown) ? 0 : 1 }}
        transition={{ duration: 0.8 }}
      >
        {image}
      </motion.div>
    );
  }

  return (
    <motion.div
      aria-hidden={!isCurrent}
      className={`absolute inset-0 overflow-hidden ${z} ${role === 'idle' ? 'opacity-0' : ''}`}
      initial={isCurrent ? { y: off } : false}
      animate={isCurrent ? (shown ? { y: [off, '0%'] } : { y: off }) : { y: '0%' }}
      transition={shutter}
    >
      <motion.div
        className="absolute inset-0"
        initial={isCurrent ? { y: back } : false}
        animate={isCurrent ? (shown ? { y: [back, '0%'] } : { y: back }) : { y: '0%' }}
        transition={shutter}
      >
        {/* Arrives a little close and settles slowly while on show */}
        <motion.div
          className="absolute inset-0"
          initial={isCurrent ? { scale: 1.16 } : false}
          animate={isCurrent ? (shown ? { scale: [1.16, 1.02] } : { scale: 1.16 }) : {}}
          transition={{ duration: SLIDE_MS / 1000 + 2, ease: [0.16, 1, 0.3, 1], delay }}
        >
          {image}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function HeroSection({ heroImages = [], productCount }: Props) {
  const reduceMotion = !!useReducedMotion();
  const ready = useIntroReady();
  const shown = ready || reduceMotion;
  const { rates, status: rateStatus } = useMetalRateState();

  const total = heroImages.length;
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  // The photo being replaced stays underneath while the new one rises over it
  const [prev, setPrev] = useState<number | null>(null);
  // Photos that have been on show stay mounted (see PhotoLayer)
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const go = useCallback(
    (i: number, d: 1 | -1 = 1) => {
      if (total < 2) return;
      const next = ((i % total) + total) % total;
      if (next === current) return;
      setPrev(current);
      setDir(d);
      setCurrent(next);
      setVisited((v) => (v.has(next) ? v : new Set(v).add(next)));
    },
    [total, current],
  );

  // Scrolling away: the photo moves slower than the page, the words lift ahead of it
  const { scrollYProgress: p } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const photoY = useTransform(p, [0, 1], reduceMotion ? ['0%', '0%'] : ['0%', '16%']);
  const wordsY = useTransform(p, [0, 1], reduceMotion ? [0, 0] : [0, -70]);
  const wordsFade = useTransform(p, [0, 0.6], reduceMotion ? [1, 1] : [1, 0]);

  const anim = (i: number) =>
    reduceMotion ? {} : { variants: rise, custom: i, initial: 'hidden', animate: ready ? 'show' : 'hidden' };

  const item = heroImages[current];
  const tone = item?.tone ?? FALLBACK_TONE;

  const rate = rates ? (
    <span className="tabular-nums">
      ₹{rates.gold22.toLocaleString('en-IN')}
      <span className="text-white/55"> /g</span>
    </span>
  ) : rateStatus === 'unavailable' ? (
    <a href={ASK_RATE_HREF} target="_blank" rel="noopener noreferrer" className="border-b border-[#E8CF85]/60 transition-colors hover:text-[#E8CF85]">
      ask us
    </a>
  ) : (
    <span className="text-white/40">₹ —</span>
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Shri Hari Jewellers — featured pieces"
      className="sh-hero relative flex w-full flex-col overflow-hidden text-white lg:min-h-[calc(100svh-6.5rem)]"
      style={{ ['--sh-tone' as string]: tone }}
    >
      <div className="relative flex flex-1 flex-col lg:block">
        {/* ── The photograph ─────────────────────────────────────────────── */}
        <div
          className="relative aspect-[5/4] w-full overflow-hidden sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[66%]"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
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
          <motion.div className="absolute inset-0 isolate" style={{ y: photoY }}>
            {heroImages.map((piece, i) => {
              // Mount what has been seen, plus the next photo so it is loaded before its turn
              const upNext = total > 1 && i === (current + 1) % total;
              if (!visited.has(i) && !upNext) return null;
              return (
                <PhotoLayer
                  key={piece.src}
                  piece={piece}
                  role={i === current ? 'current' : i === prev ? 'prev' : 'idle'}
                  from={dir}
                  shown={shown}
                  delay={prev === null ? 0.15 : 0}
                  reduceMotion={reduceMotion}
                  priority={i === 0}
                />
              );
            })}
          </motion.div>

          {/* The photo melts into the panel: to the left on desktop, downwards on phones */}
          <div aria-hidden="true" className="sh-hero-melt pointer-events-none absolute inset-0" />
          {/* A quiet shade along the bottom for the caption */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[38%] bg-gradient-to-t from-black/45 to-transparent lg:block" />

          {/* Gold seam, drawn down the edge of the photo on arrival (desktop) */}
          <motion.span
            aria-hidden="true"
            className="absolute inset-y-[9%] left-[22%] hidden w-px origin-top bg-gradient-to-b from-transparent via-[#E8CF85]/45 to-transparent lg:block"
            {...(reduceMotion ? {} : { initial: { scaleY: 0 }, animate: { scaleY: ready ? 1 : 0 }, transition: { duration: 1.8, ease: HAND, delay: 0.4 } })}
          />

          {/* ── Caption plate, over the photo on desktop ── */}
          {item && (
            <motion.div {...anim(5)} className="absolute bottom-0 right-0 z-10 hidden w-[min(30rem,62%)] p-10 lg:block xl:p-12">
              <Caption item={item} current={current} total={total} reduceMotion={reduceMotion} />
              <Controls total={total} current={current} hovered={hovered} ready={ready} reduceMotion={reduceMotion} go={go} />
            </motion.div>
          )}
        </div>

        {/* ── The words ──────────────────────────────────────────────────── */}
        <motion.div
          style={{ y: wordsY, opacity: wordsFade }}
          className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-center px-5 pb-10 pt-2 sm:px-8 lg:min-h-[calc(100svh-6.5rem-3.25rem)] lg:px-12 lg:py-16"
        >
          <div className="lg:max-w-[min(36rem,42%)]">
            {/* Caption first on phones, right under the photo */}
            {item && (
              <div className="-mt-1 mb-9 lg:hidden">
                <Caption item={item} current={current} total={total} reduceMotion={reduceMotion} />
                <Controls total={total} current={current} hovered={hovered} ready={ready} reduceMotion={reduceMotion} go={go} />
              </div>
            )}

            <motion.p {...anim(0)} className="flex items-center gap-3 font-label text-[11px] font-semibold uppercase tracking-[0.32em] text-[#D9B65C]">
              <span className="h-px w-8 bg-[#D9B65C]/80" />
              Mogar, Anand · Since 2001
            </motion.p>

            <h1 className="mt-6 font-headline text-[clamp(2.6rem,5vw,4.9rem)] font-medium leading-none tracking-[-0.022em] text-[#FBF6EC]">
              {[<>Jewellery</>, <>made to be</>, <><em className="font-normal italic text-[#E8CF85]">handed down.</em></>].map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.09em]">
                  <motion.span
                    className="block"
                    {...(reduceMotion
                      ? {}
                      : {
                          initial: { y: '108%' },
                          animate: ready ? { y: '0%' } : { y: '108%' },
                          transition: { duration: 1.15, ease: EASE, delay: 0.35 + i * 0.13 },
                        })}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            {/* Written in from left to right, like a line of ink */}
            <motion.p
              lang="gu"
              className="mt-4 font-headline text-[19px] text-[#E8CF85]/90 sm:text-[22px]"
              {...(reduceMotion
                ? {}
                : {
                    initial: { clipPath: 'inset(-30% 100% -30% 0%)' },
                    animate: { clipPath: ready ? 'inset(-30% 0% -30% 0%)' : 'inset(-30% 100% -30% 0%)' },
                    transition: { duration: 1.6, ease: HAND, delay: 1.0 },
                  })}
            >
              પેઢી દર પેઢી ચાલે એવા દાગીના
            </motion.p>

            <motion.p {...anim(2)} className="mt-6 max-w-[30rem] font-body text-[16px] leading-[1.7] text-white/70 sm:text-[17px]">
              Gold and silver ornaments handcrafted in our family workshop: BIS hallmarked, priced on the day&apos;s rate,
              and made to order when you want a piece that is only yours.
            </motion.p>

            <motion.div {...anim(3)} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Link
                href="/catalog"
                className="group relative inline-flex items-center gap-3 overflow-hidden bg-[#E8CF85] px-7 py-4 font-label text-[12px] font-semibold uppercase tracking-[0.2em] text-[#1C1726] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CF85]"
              >
                <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                <span className="relative">Explore {productCount && productCount > 0 ? `${productCount} designs` : 'the catalogue'}</span>
                <span className="relative transition-transform duration-300 group-hover:translate-x-1">{ARROW}</span>
              </Link>
              <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2.5 font-label text-[14px] font-semibold text-white">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[18px] w-[18px] text-[#4ADE80]">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span className="relative pb-0.5">
                  Ask on WhatsApp
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#E8CF85]/60" />
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                </span>
              </a>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* ── The shop's promises, with today's rate first ── */}
      <motion.div {...anim(6)} className="relative z-10 border-t border-white/10 bg-black/25">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 px-5 font-label sm:px-8 lg:flex lg:h-[3.25rem] lg:items-center lg:justify-between lg:px-12">
          {[
            { k: '22KT today', v: rate },
            { k: 'Hallmark', v: 'BIS hallmarked gold' },
            { k: 'Workshop', v: 'Made to order' },
            { k: 'Since', v: '2001 · Mogar, Anand' },
          ].map((f) => (
            <div key={f.k} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 py-3.5 lg:py-0">
              <span className="mr-1 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C9A74D]" aria-hidden="true" />
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B65C]">{f.k}</dt>
              <dd className="text-[13px] font-semibold text-white/90">{f.v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}

// ── The piece on show ───────────────────────────────────────────────────────
function Caption({ item, current, total, reduceMotion }: { item: HeroImage; current: number; total: number; reduceMotion: boolean }) {
  return (
    <div aria-live="polite" className="min-w-0">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={current} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
          <span className="block overflow-hidden">
            <motion.span
              className="block font-label text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8CF85]"
              initial={reduceMotion ? false : { y: '110%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
            >
              {pad(current + 1)} / {pad(total)} · {label(item.category)}
            </motion.span>
          </span>
          <span className="mt-1.5 block overflow-hidden pb-[0.12em]">
            <motion.span
              className="block"
              initial={reduceMotion ? false : { y: '110%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.62 }}
            >
              <Link
                href={hrefOf(item)}
                className="group inline-flex max-w-full items-baseline gap-2.5 font-headline text-[19px] leading-snug text-white transition-colors hover:text-[#E8CF85] sm:text-[22px]"
              >
                <span className="line-clamp-2">{item.name}</span>
                <span className="shrink-0 translate-y-[-1px] transition-transform duration-300 group-hover:translate-x-1">{ARROW}</span>
              </Link>
            </motion.span>
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ── One bar per piece (the current one runs the timer) + arrows ─────────────
function Controls({
  total,
  current,
  hovered,
  ready,
  reduceMotion,
  go,
}: {
  total: number;
  current: number;
  hovered: boolean;
  ready: boolean;
  reduceMotion: boolean;
  go: (i: number, d?: 1 | -1) => void;
}) {
  if (total < 2) return null;
  const btn =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-[#E8CF85] hover:text-[#E8CF85]';
  return (
    <div className="mt-5 flex items-center gap-5">
      <div className="flex flex-1 gap-1.5" role="group" aria-label="Choose a piece">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i, i > current ? 1 : -1)}
            aria-label={`Show piece ${i + 1} of ${total}`}
            aria-current={i === current ? 'true' : undefined}
            className="group relative h-6 flex-1"
          >
            <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden bg-white/20 transition-colors group-hover:bg-white/35">
              {i < current && <span className="absolute inset-0 bg-white/70" />}
              {i === current &&
                (reduceMotion ? (
                  <span className="absolute inset-0 bg-[#E8CF85]" />
                ) : (
                  <span
                    key={current}
                    className="absolute inset-0 origin-left bg-[#E8CF85]"
                    style={{ animation: `hero-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: hovered || !ready ? 'paused' : 'running' }}
                    onAnimationEnd={() => go(current + 1, 1)}
                  />
                ))}
            </span>
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => go(current - 1, -1)} aria-label="Previous piece" className={btn}>
          <span className="rotate-180">{ARROW}</span>
        </button>
        <button type="button" onClick={() => go(current + 1, 1)} aria-label="Next piece" className={btn}>
          {ARROW}
        </button>
      </div>
    </div>
  );
}
