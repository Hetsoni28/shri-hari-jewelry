'use client';

import Link from 'next/link';
import FramedImage, { type Fit } from '@/components/atoms/FramedImage';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ASK_RATE_HREF, useMetalRateState } from '@/hooks/useMetalRates';
import { shopInfo } from '@/data/shopInfo';

// ─────────────────────────────────────────────────────────────────────────────
// The jharokha facade.
//
// The welcome animation ends with the haveli doors opening; the hero is what you
// find inside: three arched windows on a brass sill, each holding a piece.
//
// Arrival: the sill is laid, the gold arches are drawn around the windows, and
// each photo is lifted up into its window from the sill, like a shutter opening.
// A small diya flame burns on the finial over the centre window.
//
// After that the pieces move through the windows in a slow wave (right → centre
// → left): the next photo rises up over the one before it. Tapping a side window
// brings its piece to the centre. On desktop the windows sit at slightly
// different depths and shift a little with the mouse.
//
// Each piece stays SLIDE_MS. The line on the sill runs on a CSS animation of that
// length and advances the facade when it ends, so hovering (which pauses the
// animation) pauses the facade too. Only transform, opacity and a clip on small
// boxes are animated, so it stays smooth on phones.
// ─────────────────────────────────────────────────────────────────────────────

const SLIDE_MS = 6000;
const EASE = [0.22, 1, 0.36, 1] as const;
/** slow in, slow out — for things being drawn or lifted by hand */
const HAND = [0.65, 0, 0.35, 1] as const;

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

const CLIP_HIDDEN = 'inset(100% 0% 0% 0%)';
const CLIP_SHOWN = 'inset(0% 0% 0% 0%)';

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

// ── The gold arch around a window, drawn on arrival ─────────────────────────
// Drawn in real pixels (measured), so the top is a true semicircle and the line
// is exactly 1px at every size
function ArchLine({ drawn, delay, reduceMotion }: { drawn: boolean; delay: number; reduceMotion: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize((s) => (s && Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  let d = '';
  if (size && size.w > 2 && size.h > size.w / 2) {
    const { w, h } = size;
    const r = w / 2 - 0.5;
    d = `M0.5 ${h - 0.5} V${r + 0.5} A${r} ${r} 0 0 1 ${w - 0.5} ${r + 0.5} V${h - 0.5} Z`;
  }

  return (
    <div ref={box} aria-hidden="true" className="absolute inset-0">
      {d && (
        <svg viewBox={`0 0 ${size!.w} ${size!.h}`} className="absolute inset-0 h-full w-full overflow-visible">
          <motion.path
            d={d}
            fill="none"
            stroke="#C9A74D"
            strokeOpacity={0.6}
            strokeWidth={1}
            {...(reduceMotion
              ? {}
              : {
                  initial: { pathLength: 0 },
                  animate: { pathLength: drawn ? 1 : 0 },
                  transition: { duration: 1.7, ease: HAND, delay },
                })}
          />
        </svg>
      )}
    </div>
  );
}

// ── One arched window ───────────────────────────────────────────────────────
function Window({
  pieces,
  index,
  role,
  shown,
  delay,
  introDelay,
  reduceMotion,
  onSelect,
}: {
  pieces: HeroImage[];
  index: number;
  role: 'side' | 'centre';
  /** the welcome has lifted: draw and open the window */
  shown: boolean;
  /** wave delay for a change of piece */
  delay: number;
  /** delay for the first opening */
  introDelay: number;
  reduceMotion: boolean;
  onSelect?: () => void;
}) {
  const centre = role === 'centre';
  const piece = pieces[index];

  // The photo being replaced stays underneath until the new one has fully risen over it
  const [top, setTop] = useState(index);
  const [under, setUnder] = useState<number | null>(null);
  const [opened, setOpened] = useState(false); // first opening done
  if (top !== index) {
    setUnder(top);
    setTop(index);
  }

  const photo = (p: HeroImage, isTop: boolean) => (
    <FramedImage
      src={p.src}
      fit={p.fit}
      ratio={p.ratio}
      alt={isTop && centre ? p.alt || `${p.name} — ${label(p.category)}` : ''}
      priority={centre && isTop}
      eager
      sizes={centre ? '(min-width: 1024px) 320px, 52vw' : '(min-width: 1024px) 220px, 30vw'}
    />
  );

  const wait = opened ? delay : introDelay;

  const glass = (
    // The whole window is lifted open on arrival, so no empty frame shows before it
    <motion.div
      className={`relative overflow-hidden rounded-t-full bg-[#EFE8DA] transition-transform duration-500 ease-out ${
        centre ? 'aspect-[3/4.3]' : 'aspect-[3/4] group-hover:-translate-y-1'
      }`}
      {...(reduceMotion
        ? {}
        : {
            initial: { clipPath: CLIP_HIDDEN },
            animate: { clipPath: shown ? CLIP_SHOWN : CLIP_HIDDEN },
            transition: { duration: 1.35, ease: HAND, delay: introDelay },
          })}
      onAnimationComplete={() => {
        if (shown) setOpened(true);
      }}
    >
      {under !== null && under !== index && <div className="absolute inset-0">{photo(pieces[under], false)}</div>}

      {/* A new piece rises up over the one before it */}
      <motion.div
        key={index}
        className="absolute inset-0 overflow-hidden"
        initial={reduceMotion ? { opacity: 0 } : opened ? { clipPath: CLIP_HIDDEN } : false}
        animate={reduceMotion ? { opacity: 1 } : { clipPath: CLIP_SHOWN }}
        transition={reduceMotion ? { duration: 0.6 } : { duration: 1.15, ease: HAND, delay }}
        onAnimationComplete={() => setUnder(null)}
      >
        {/* Arrives slightly close, then settles while it is on show */}
        <motion.div
          className="absolute inset-0"
          {...(reduceMotion
            ? {}
            : {
                initial: { scale: 1.14 },
                animate: { scale: shown ? 1 : 1.14 },
                transition: { duration: SLIDE_MS / 1000 + 1.5, ease: [0.16, 1, 0.3, 1], delay: wait },
              })}
        >
          {photo(piece, true)}
        </motion.div>
      </motion.div>

      {/* Glass: a soft inner edge so the photo sits inside the stone, not on top of it */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35),inset_0_-40px_60px_-40px_rgba(28,23,38,0.35)]" />
      {!centre && <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FDFCFA]/25 transition-opacity duration-500 group-hover:opacity-0" />}
    </motion.div>
  );

  return (
    <div className="relative">
      {/* Stone surround: a gold line drawn around the window */}
      <div aria-hidden="true" className={`absolute ${centre ? '-inset-2.5 sm:-inset-3.5' : '-inset-1.5 sm:-inset-2.5'}`}>
        <ArchLine drawn={shown} delay={centre ? 0.25 : 0.45} reduceMotion={reduceMotion} />
      </div>

      {/* Finial over the centre window, with a small diya flame */}
      {centre && (
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 24 30"
          className="absolute -top-9 left-1/2 h-6 w-5 -translate-x-1/2 overflow-visible sm:-top-11 sm:h-7 sm:w-6"
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 6 },
                animate: shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 },
                transition: { duration: 0.8, ease: EASE, delay: 1.55 },
              })}
        >
          <g className={reduceMotion ? '' : 'sh-flame'} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
            <path d="M12 1c2.6 3.4 4 6.2 4 8.6a4 4 0 0 1-8 0C8 7.2 9.4 4.4 12 1z" fill="#D9A93F" />
            <path d="M12 5.5c1.1 1.6 1.7 2.9 1.7 4a1.7 1.7 0 0 1-3.4 0c0-1.1.6-2.4 1.7-4z" fill="#F6DFA0" />
          </g>
          <path d="M5 21c2.4-.4 4.8-2.2 7-6 2.2 3.8 4.6 5.6 7 6-2.4.5-4.8 2.4-7 7-2.2-4.6-4.6-6.5-7-7z" fill="none" stroke="#C9A74D" strokeWidth="1.1" />
        </motion.svg>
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


// Depth: how far a layer drifts with the mouse (px at the edge of the hero)
function useDepth(mx: MotionValue<number>, my: MotionValue<number>, d: number) {
  return { x: useTransform(mx, (v) => v * d), y: useTransform(my, (v) => v * d * 0.6) };
}

const ARROW = (
  <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
    <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export default function HeroSection({ heroImages = [], productCount }: Props) {
  const reduceMotion = !!useReducedMotion();
  const ready = useIntroReady();
  const shown = ready || reduceMotion;
  const { rates, status: rateStatus } = useMetalRateState();

  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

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

  // ── Mouse depth (desktop only; phones and reduced motion stay still)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 50, damping: 18, mass: 0.8 });
  const my = useSpring(rawY, { stiffness: 50, damping: 18, mass: 0.8 });
  const side = useDepth(mx, my, 11);
  const mid = useDepth(mx, my, 5);
  const screen = useDepth(mx, my, -7);

  // ── Scrolling away: you walk past the facade. The side windows part, the centre
  // window comes a little closer, and the heading drifts up ahead of them.
  const { scrollYProgress: p } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const still = reduceMotion;
  const partL = useTransform(p, [0, 1], still ? [0, 0] : [0, -70]);
  const partR = useTransform(p, [0, 1], still ? [0, 0] : [0, 70]);
  const sink = useTransform(p, [0, 1], still ? [0, 0] : [0, 50]);
  const closer = useTransform(p, [0, 1], still ? [1, 1] : [1, 1.07]);
  const lift = useTransform(p, [0, 1], still ? [0, 0] : [0, -90]);
  const fade = useTransform(p, [0, 0.55], still ? [1, 1] : [1, 0]);

  const anim = (i: number) =>
    reduceMotion ? {} : { variants: intro, custom: i, initial: 'hidden', animate: ready ? 'show' : 'hidden' };

  const item = heroImages[current];
  const trio = total >= 3;
  // The wave travels the way the pieces move: forward = right window changes first
  const wave = (pos: -1 | 0 | 1) => (reduceMotion ? 0 : (dir === 1 ? 1 - pos : pos + 1) * 0.16);

  const rate = rates ? (
    <span className="tabular-nums">₹{rates.gold22.toLocaleString('en-IN')}<span className="text-white/55"> /g</span></span>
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
      className="relative flex w-full flex-col overflow-hidden bg-[#FDFCFA] lg:min-h-[calc(100svh-6.5rem)]"
      onPointerMove={(e) => {
        if (reduceMotion || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
        rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
    >
      {/* Warm lamp light falling on the facade from above */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[18%] h-[900px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,207,133,0.22)_0%,rgba(232,207,133,0.06)_40%,rgba(232,207,133,0)_68%)]"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center px-5 pt-10 sm:px-8 sm:pt-12 lg:px-12 lg:pt-10">
        {/* ── Name plate: eyebrow, heading, Gujarati line ── */}
        <motion.div style={{ y: lift, opacity: fade }} className="flex flex-col items-center text-center">
          <motion.p
            {...anim(0)}
            className="flex items-center gap-3 font-label text-[11px] font-semibold uppercase tracking-[0.32em] text-[#8A6D25]"
          >
            <span className="h-px w-8 bg-[#C9A74D]" />
            Mogar, Anand · Since 2001
            <span className="h-px w-8 bg-[#C9A74D]" />
          </motion.p>

          {/* Two lines on phones, one line on wide screens; each rises out of its own mask */}
          <h1 className="mt-5 font-headline text-[clamp(2.5rem,5vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.022em] text-[#1C1726] lg:whitespace-nowrap">
            {[<>Jewellery made</>, <>to be <em className="font-normal italic text-[#8069BF]">handed down.</em></>].map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.1em] lg:inline-block lg:align-bottom">
                <motion.span
                  className="block"
                  {...(reduceMotion
                    ? {}
                    : {
                        initial: { y: '108%' },
                        animate: ready ? { y: '0%' } : { y: '108%' },
                        transition: { duration: 1.1, ease: EASE, delay: 0.2 + i * 0.14 },
                      })}
                >
                  {line}
                  {i === 0 && <span className="hidden lg:inline">&nbsp;</span>}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Written in from left to right, like a line of ink */}
          <motion.p
            lang="gu"
            className="mt-2 font-headline text-[18px] text-[#8A6D25] sm:text-[21px]"
            {...(reduceMotion
              ? {}
              : {
                  initial: { clipPath: 'inset(-30% 100% -30% 0%)' },
                  animate: { clipPath: ready ? 'inset(-30% 0% -30% 0%)' : 'inset(-30% 100% -30% 0%)' },
                  transition: { duration: 1.5, ease: HAND, delay: 0.85 },
                })}
          >
            પેઢી દર પેઢી ચાલે એવા દાગીના
          </motion.p>
        </motion.div>

        {/* ── The facade: the stage ── */}
        {item && (
          <div
            className="relative mt-12 w-full sm:mt-14"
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
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-16 -bottom-8 -top-20 [mask-image:radial-gradient(ellipse_at_50%_55%,black_22%,transparent_70%)]"
              style={{ backgroundImage: JAALI, backgroundSize: '56px 56px', ...screen }}
              {...(reduceMotion
                ? { initial: false, animate: { opacity: 0.5 } }
                : { initial: { opacity: 0 }, animate: { opacity: ready ? 0.55 : 0 }, transition: { duration: 1.6, ease: EASE, delay: 0.3 } })}
            />

            {/* Windows: sized from the screen height on desktop so the whole stage fits */}
            <div
              className={`relative mx-auto grid items-end ${
                trio ? 'grid-cols-[1fr_2fr_1fr] gap-2.5 sm:grid-cols-[1fr_1.75fr_1fr] sm:gap-7 lg:gap-9' : 'max-w-[360px] grid-cols-1'
              } w-full max-w-[44rem] lg:w-[min(100%,max(30rem,calc((100svh-30rem)*1.5+4.5rem)))] lg:max-w-none`}
            >
              {trio && (
                <motion.div style={{ x: partL, y: sink }} className="pb-[9%]">
                  <motion.div style={side}>
                    <Window pieces={heroImages} index={at(current - 1)} role="side" shown={shown} delay={wave(-1)} introDelay={0.95} reduceMotion={reduceMotion} onSelect={() => go(current - 1, -1)} />
                  </motion.div>
                </motion.div>
              )}
              <motion.div style={{ scale: closer }} className="origin-bottom">
                <motion.div style={mid}>
                  <Window pieces={heroImages} index={current} role="centre" shown={shown} delay={wave(0)} introDelay={0.7} reduceMotion={reduceMotion} />
                </motion.div>
              </motion.div>
              {trio && (
                <motion.div style={{ x: partR, y: sink }} className="pb-[9%]">
                  <motion.div style={side}>
                    <Window pieces={heroImages} index={at(current + 1)} role="side" shown={shown} delay={wave(1)} introDelay={1.1} reduceMotion={reduceMotion} onSelect={() => go(current + 1, 1)} />
                  </motion.div>
                </motion.div>
              )}
            </div>

            {/* Brass sill: the window ledge, laid first, with the timer running along it */}
            <motion.div
              {...(reduceMotion ? {} : { initial: { scaleX: 0 }, animate: ready ? { scaleX: 1 } : { scaleX: 0 }, transition: { duration: 1.3, ease: HAND, delay: 0.05 } })}
              className="relative mx-auto mt-5 h-[3px] max-w-[60rem] origin-center bg-[linear-gradient(90deg,transparent,#B8963E_12%,#E8CF85_50%,#B8963E_88%,transparent)] sm:mt-7"
            >
              {total > 1 && !reduceMotion && (
                <span aria-hidden="true" className="absolute inset-x-[38%] -bottom-[5px] h-[2px] bg-[#EFE8DA]">
                  <span
                    key={current}
                    className="block h-full origin-left bg-[#8069BF]"
                    style={{ animation: `hero-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: hovered || !ready ? 'paused' : 'running' }}
                    onAnimationEnd={() => go(current + 1, 1)}
                  />
                </span>
              )}
            </motion.div>

            {/* ── Under the sill: the piece on show · actions · arrows ── */}
            <motion.div
              {...anim(4)}
              className="relative mx-auto mt-6 grid max-w-[60rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-7 sm:mt-7 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
            >
              <div aria-live="polite" className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={current} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
                    <span className="block overflow-hidden">
                      <motion.span
                        className="block font-label text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A6D25]"
                        initial={reduceMotion ? false : { y: '110%' }}
                        animate={{ y: '0%' }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
                      >
                        {label(item.category)} · {pad(current + 1)}/{pad(total)}
                      </motion.span>
                    </span>
                    <span className="mt-1 block overflow-hidden pb-[0.12em]">
                      <motion.span
                        className="block"
                        initial={reduceMotion ? false : { y: '110%' }}
                        animate={{ y: '0%' }}
                        transition={{ duration: 0.75, ease: EASE, delay: 0.25 }}
                      >
                        <Link
                          href={hrefOf(item)}
                          className="group inline-flex max-w-full items-baseline gap-2 font-headline text-[18px] leading-snug text-[#1C1726] transition-colors hover:text-[#8069BF] sm:text-[20px]"
                        >
                          <span className="line-clamp-2 sm:line-clamp-1">{item.name}</span>
                          <span className="shrink-0 translate-y-[-1px] transition-transform duration-300 group-hover:translate-x-1">{ARROW}</span>
                        </Link>
                      </motion.span>
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Actions — centred under the stage on desktop, full width on phones */}
              <div className="col-span-2 row-start-2 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 lg:col-span-1 lg:col-start-2 lg:row-start-1">
                <Link
                  href="/catalog"
                  className="group relative inline-flex items-center gap-3 overflow-hidden bg-[#1C1726] px-7 py-4 font-label text-[12px] font-semibold uppercase tracking-[0.2em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8069BF]"
                >
                  {/* Fills with colour from the left on hover */}
                  <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-[#8069BF] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                  <span className="relative">Explore {productCount && productCount > 0 ? `${productCount} designs` : 'the catalogue'}</span>
                  <span className="relative transition-transform duration-300 group-hover:translate-x-1">{ARROW}</span>
                </Link>
                <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2.5 font-label text-[14px] font-semibold text-[#1C1726]">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[18px] w-[18px] text-[#25D366]">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  <span className="relative pb-0.5">
                    Ask on WhatsApp
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#C9A74D]/70" />
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#1C1726] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                  </span>
                </a>
              </div>

              {total > 1 && (
                <div className="flex shrink-0 items-center justify-end gap-2 lg:col-start-3">
                  <button
                    type="button"
                    onClick={() => go(current - 1, -1)}
                    aria-label="Previous piece"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E1D8C4] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-white"
                  >
                    <span className="rotate-180">{ARROW}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => go(current + 1, 1)}
                    aria-label="Next piece"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E1D8C4] text-[#1C1726] transition-colors hover:border-[#C9A74D] hover:bg-white"
                  >
                    {ARROW}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>

      {/* ── The shop's promises, with today's rate first ── */}
      <motion.div {...anim(6)} className="relative mt-12 bg-[#231B36] text-white sm:mt-14">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 font-label text-[12px] sm:px-8 lg:flex lg:items-center lg:justify-between lg:px-12">
          {[
            { k: '22KT today', v: rate },
            { k: 'Hallmark', v: 'BIS hallmarked gold' },
            { k: 'Workshop', v: 'Made to order' },
            { k: 'Since', v: '2001 · Mogar, Anand' },
          ].map((f) => (
            <div key={f.k} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 py-4">
              <span className="mr-1 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C9A74D]" aria-hidden="true" />
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A74D]">{f.k}</dt>
              <dd className="text-[13px] font-semibold text-white/90">{f.v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}
