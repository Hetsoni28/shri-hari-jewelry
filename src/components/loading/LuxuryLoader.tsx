'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, type Transition } from 'framer-motion'

/**
 * Welcome — "પધારો", the shop door.
 *
 * A Gujarati haveli shop front on a white wall: two clay diyas catch, their light
 * finds the brass studs of the old wooden doors, the carved signboard and the marigold
 * toran above them, and a line of gold shows between the two leaves. A tap (or a short
 * wait) knocks the brass ring, the doors swing inward into warm light that reads
 * પધારો — "please, come in" — and the visitor walks through the doorway into the site.
 *
 * Shown once per browser session (repeat loads skip it with no flash — see the inline
 * script in app/layout.tsx), skippable at any point, and reduced to a short fade for
 * visitors who prefer less motion.
 */

type Bezier = [number, number, number, number]
const EASE: Bezier = [0.22, 1, 0.36, 1]
const SWING: Bezier = [0.62, 0, 0.22, 1] // heavy doors: slow to start, settle softly
const WALK_IN: Bezier = [0.7, 0, 0.84, 0]

const AUTO_OPEN_MS = 3000 // doors open by themselves if the visitor doesn't tap
const OPEN_HOLD_MS = 2300 // time in the open doorway before walking in
const WALK_S = 0.95
const SESSION_KEY = 'sh_welcome_seen'

type Phase = 'arrive' | 'open' | 'enter' | 'done'

function signalDone() {
  ;(window as Window & { __shLoaderDone?: boolean }).__shLoaderDone = true
  window.dispatchEvent(new Event('sh:loader-done'))
}

/* ───────────────────────────── Artwork ───────────────────────────── */

/*
 * Performance: the doors, toran and diyas are drawn as SVG *images* (data URLs), not as
 * hundreds of live SVG nodes. An image is rasterised once and then only moved by the GPU,
 * so the swinging doors, the walk-in zoom and the flickering flames never force the art
 * to be redrawn. The few things that genuinely move (knocker ring, flames) are their own
 * small layers on top.
 */

// Small deterministic jitter so the wood grain looks hand-cut, not ruled. Values are
// rounded so the server and the browser produce exactly the same markup.
const r1 = (v: number) => Math.round(v * 10) / 10
const jitter = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return r1((s - Math.floor(s)) * 100) / 100
}

const svgUrl = (viewBox: string, body: string, extra = '') =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${extra}><defs>${DEFS}</defs>${body}</svg>`,
  )}")`

const DEFS = [
  '<linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#24151B"/><stop offset=".45" stop-color="#3A2229"/><stop offset="1" stop-color="#2B1920"/></linearGradient>',
  '<linearGradient id="panel" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#3B232A"/><stop offset="1" stop-color="#25151B"/></linearGradient>',
  '<radialGradient id="brass" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".32" stop-color="#E2BE62"/><stop offset=".72" stop-color="#A47A28"/><stop offset="1" stop-color="#5C3F12"/></radialGradient>',
  '<linearGradient id="strip" x1="0" x2="1"><stop offset="0" stop-color="#6B4A16"/><stop offset=".5" stop-color="#D9B45E"/><stop offset="1" stop-color="#7A561C"/></linearGradient>',
  '<radialGradient id="mari" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFC24A"/><stop offset=".55" stop-color="#EE8A14"/><stop offset="1" stop-color="#A9500A"/></radialGradient>',
  '<linearGradient id="leaf" x1="0" x2="1"><stop offset="0" stop-color="#2E5320"/><stop offset=".5" stop-color="#558A35"/><stop offset="1" stop-color="#2A4A1B"/></linearGradient>',
  '<linearGradient id="clay" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#A9582C"/><stop offset="1" stop-color="#5E2A12"/></linearGradient>',
  '<linearGradient id="flame" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".45" stop-color="#FFB23C"/><stop offset="1" stop-color="#FF6A1A" stop-opacity=".15"/></linearGradient>',
].join('')

/* ── Door leaf (drawn as the LEFT leaf; inner edge at x=300) ── */

const panel = (outer: string, inner: string) =>
  `<path d="${outer}" fill="url(#panel)"/>` +
  `<path d="${outer}" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="5" transform="translate(2 2)"/>` +
  `<path d="${outer}" fill="none" stroke="rgba(255,214,160,.14)" stroke-width="3" transform="translate(-1.5 -1.5)"/>` +
  `<path d="${inner}" fill="none" stroke="rgba(214,178,92,.42)" stroke-width="1.2"/>`

const stud = (x: number, y: number, r = 5.2) =>
  `<circle cx="${r1(x + 1.2)}" cy="${r1(y + 1.6)}" r="${r}" fill="rgba(0,0,0,.5)"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#brass)"/>` +
  `<circle cx="${r1(x - r * 0.32)}" cy="${r1(y - r * 0.36)}" r="${r1(r * 0.3)}" fill="#FFF4CF" opacity=".75"/>`

const grain = Array.from({ length: 18 }, (_, i) => {
  const x = r1(8 + i * 16.5 + jitter(i, 1) * 8)
  const w = r1(3 + jitter(i, 2) * 5)
  const d = `M${x} 0 C${r1(x + w)} 250 ${r1(x - w)} 520 ${r1(x + w * 0.6)} 760 S${r1(x - w)} 930 ${x} 1000`
  return `<path d="${d}" fill="none" stroke="${i % 3 ? 'rgba(0,0,0,.22)' : 'rgba(255,208,160,.05)'}" stroke-width="${i % 4 ? 0.8 : 1.6}"/>`
}).join('')

const lattice = Array.from({ length: 9 }, (_, i) => {
  const x = 66 + i * 21
  return `<path d="M${x} 440 L${x - 60} 380"/><path d="M${x - 60} 440 L${x} 380"/>`
}).join('')

const rosette =
  '<g transform="translate(150 600)"><circle r="31" fill="rgba(0,0,0,.35)" transform="translate(1.5 2)"/>' +
  Array.from({ length: 8 }, (_, i) => `<ellipse cy="-15" rx="6.5" ry="15" fill="url(#brass)" transform="rotate(${i * 45})"/>`).join('') +
  '<circle r="8" fill="url(#brass)"/><circle r="3" cx="-2" cy="-2" fill="#FFF4CF" opacity=".7"/></g>'

const studs =
  [20, 280]
    .flatMap((x) => Array.from({ length: 20 }, (_, i) => ({ x, y: 40 + i * 48 })))
    // keep the knocker plate clear on the meeting stile
    .filter((s) => !(s.x === 280 && s.y > 548 && s.y < 668))
    .map((s) => stud(s.x, s.y))
    .join('') +
  [45, 480, 720, 972].flatMap((y) => Array.from({ length: 7 }, (_, i) => stud(r1(46 + i * 34.7), y, 4.4))).join('')

const LEAF_ART = svgUrl(
  '0 0 300 1000',
  '<rect width="300" height="1000" fill="url(#wood)"/>' +
    grain +
    // Top panel with a pointed haveli arch, a jali lattice glimpsed inside it
    panel(
      'M40 460 V250 C40 182 112 164 150 100 C188 164 260 182 260 250 V460 Z',
      'M54 446 V254 C54 194 120 178 150 128 C180 178 246 194 246 254 V446 Z',
    ) +
    `<g opacity=".22" stroke="#D9B45E" stroke-width="1">${lattice}</g>` +
    panel('M40 500 H260 V700 H40 Z', 'M54 514 H246 V686 H54 Z') +
    rosette +
    panel('M40 740 H260 V950 H40 Z', 'M54 754 H246 V936 H54 Z') +
    studs +
    // Meeting stile: a brass strip where the two leaves close
    '<rect x="293" width="7" height="1000" fill="url(#strip)"/>' +
    // Knocker plate (the ring itself is a separate layer so it can swing)
    '<circle cx="274.5" cy="582" r="15" fill="rgba(0,0,0,.45)"/><circle cx="273" cy="580" r="14" fill="url(#brass)"/>' +
    '<circle cx="270" cy="577" r="4" fill="#FFF4CF" opacity=".6"/>',
  'preserveAspectRatio="none"',
)

// The ring knocker (kadi), hung from the plate at (273, 580) of the leaf.
// Its box spans leaf x 243–303, y 570–642, so the plate sits at 50% / 13.9% of it.
const RING_ART = svgUrl(
  '243 570 60 72',
  '<circle cx="274.5" cy="616" r="22" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="6"/>' +
    '<circle cx="273" cy="614" r="22" fill="none" stroke="url(#brass)" stroke-width="5.5"/>',
  'preserveAspectRatio="none"',
)

function DoorLeaf({ knock }: { knock: boolean }) {
  return (
    <div className="absolute inset-0" style={{ backgroundImage: LEAF_ART, backgroundSize: '100% 100%' }}>
      <motion.span
        aria-hidden="true"
        className="absolute"
        style={{
          left: '81%',
          top: '57%',
          width: '20%',
          height: '7.2%',
          backgroundImage: RING_ART,
          backgroundSize: '100% 100%',
          transformOrigin: '50% 13.9%',
        }}
        animate={knock ? { rotate: [0, -24, 9, -4, 0] } : { rotate: 0 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
      />
    </div>
  )
}

/* ── Marigold-and-mango-leaf toran, hung from the signboard across the doorway ── */

// A marigold is a ruffled ball, not a dot: a ring of petal tufts around a deeper heart
const PETALS = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2
  return [r1(Math.cos(a) * 5.2), r1(Math.sin(a) * 5.2)]
})
const marigold = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle r="9.6" fill="#8F4106"/>` +
  PETALS.map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="4.6" fill="url(#mari)"/>`).join('') +
  '<circle r="4.4" fill="#F59A1C"/>' +
  PETALS.filter((_, i) => i % 2 === 0)
    .map(([dx, dy]) => `<circle cx="${r1(dx * 0.45)}" cy="${r1(dy * 0.45)}" r="2.2" fill="#FFC650"/>`)
    .join('') +
  '<circle r="1.6" cx="-.6" cy="-.6" fill="#B85A08"/></g>'

const flowers = Array.from({ length: 27 }, (_, i) => {
  const x = r1(10 + i * 22.3)
  const t = (x - 300) / 300
  return { x, y: r1(14 + 46 * (1 - t * t)) }
})
const mangoLeaves = flowers
  .filter((_, i) => i % 2 === 1)
  .map((f, i) => {
    const tilt = r1((jitter(i, 7) - 0.5) * 14)
    const len = r1(34 + jitter(i, 3) * 12)
    return (
      `<g transform="translate(${f.x} ${r1(f.y + 4)}) rotate(${tilt})">` +
      `<path d="M0 0 C9 ${r1(len * 0.35)} 7 ${r1(len * 0.8)} 0 ${len} C-7 ${r1(len * 0.8)} -9 ${r1(len * 0.35)} 0 0 Z" fill="url(#leaf)"/>` +
      `<path d="M0 2 V${r1(len - 3)}" stroke="#86AE5A" stroke-width=".8" opacity=".7"/></g>`
    )
  })
  .join('')

const TORAN_ART = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -2 600 132"><defs>${DEFS}</defs>` +
    '<path d="M0 14 Q300 106 600 14" fill="none" stroke="#3A2A1C" stroke-width="2"/>' +
    mangoLeaves +
    [10, 590].flatMap((x) => Array.from({ length: 5 }, (_, i) => marigold(x, 24 + i * 16, 0.9))).join('') +
    flowers.map((f) => marigold(f.x, f.y)).join('') +
    '</svg>',
)}`

/* ── Clay diya ── */

const DIYA_ART = svgUrl(
  '0 0 80 52',
  '<ellipse cx="38" cy="47" rx="30" ry="4" fill="rgba(0,0,0,.5)"/>' +
    '<path d="M8 26 C12 46 64 46 68 26 C58 31 18 31 8 26 Z" fill="url(#clay)"/>' +
    '<path d="M60 24 L77 15 L66 30 Z" fill="#7A3A1C"/>' +
    '<ellipse cx="38" cy="26" rx="30" ry="5.5" fill="#4A1F0E"/>' +
    '<ellipse cx="38" cy="25.5" rx="24" ry="3.6" fill="#B07A2A" opacity=".6"/>' +
    '<path d="M70 17 L75 12" stroke="#2B160A" stroke-width="1.6" stroke-linecap="round"/>',
)
// Flame box: diya x 66–84, y -20–14 → wick at 50% / 97% of the box
const FLAME_ART = svgUrl(
  '66 -20 18 34',
  '<path d="M75 13 C82 4 79 -8 75 -18 C71 -8 68 4 75 13 Z" fill="url(#flame)"/>' +
    '<path d="M75 12 C78 6 77 -1 75 -6 C73 -1 72 6 75 12 Z" fill="#FFFBEA" opacity=".9"/>',
)

/** A clay diya with a living flame */
function Diya({ delay, flip }: { delay: number; flip?: boolean }) {
  return (
    <div
      className="relative"
      style={{ width: 'calc(var(--H) * 0.135)', aspectRatio: '80 / 52', transform: flip ? 'scaleX(-1)' : undefined }}
    >
      {/* the light it throws on the wall and floor */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-[78%] top-[18%] -translate-x-1/2 -translate-y-1/2"
        style={{ width: 'calc(var(--H) * 0.9)', height: 'calc(var(--H) * 0.9)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay, duration: 1.4, ease: EASE }}
      >
        <span
          className="sh-glow-inner absolute inset-0 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(201,167,77,0.26) 0%, rgba(232,199,102,0.10) 34%, transparent 66%)' }}
        />
      </motion.div>
      <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: DIYA_ART, backgroundSize: '100% 100%' }} />
      {/* the flame: catches with a little spring, then flickers on its own GPU layer */}
      <motion.span
        aria-hidden="true"
        className="absolute"
        style={{ left: '82.5%', top: '-38.5%', width: '22.5%', height: '65.4%', transformOrigin: '50% 97%' }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay, type: 'spring', stiffness: 220, damping: 14 }}
      >
        <span
          className="sh-flame absolute inset-0"
          style={{ backgroundImage: FLAME_ART, backgroundSize: '100% 100%', transformOrigin: '50% 97%' }}
        />
      </motion.span>
    </div>
  )
}

/* ───────────────────────────── Scene ───────────────────────────── */

export default function LuxuryLoader() {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('arrive')
  const [origin, setOrigin] = useState('50% 50%')
  const phaseRef = useRef<Phase>('arrive')
  const openingRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const go = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const remember = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      /* private mode — it will simply play again next load */
    }
  }

  const finish = useCallback(() => {
    document.body.style.overflow = ''
    go('done')
  }, [go])

  const enter = useCallback(() => {
    if (phaseRef.current === 'enter' || phaseRef.current === 'done') return
    // Walk in through the centre of the doorway
    const b = openingRef.current?.getBoundingClientRect()
    if (b) setOrigin(`${b.left + b.width / 2}px ${b.top + b.height * 0.55}px`)
    remember()
    signalDone()
    go('enter')
  }, [go])

  const open = useCallback(() => {
    if (phaseRef.current !== 'arrive') return
    remember()
    go('open')
    timers.current.push(window.setTimeout(enter, OPEN_HOLD_MS))
  }, [enter, go])

  // One tap moves the welcome on: closed doors open, open doors let you in
  const advance = useCallback(() => {
    if (phaseRef.current === 'arrive') open()
    else if (phaseRef.current === 'open') enter()
  }, [enter, open])

  const skip = useCallback(() => {
    remember()
    signalDone()
    finish()
  }, [finish])

  useEffect(() => {
    // Already welcomed this session: the inline script hid the overlay before first
    // paint, so just release the page.
    if (document.documentElement.dataset.welcome === 'seen') {
      const t = setTimeout(() => {
        signalDone()
        go('done')
      }, 0)
      return () => clearTimeout(t)
    }

    document.body.style.overflow = 'hidden'
    const list = timers.current
    if (reduceMotion) {
      remember()
      list.push(window.setTimeout(skip, 1400))
    } else {
      list.push(window.setTimeout(open, AUTO_OPEN_MS))
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip()
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      list.forEach(clearTimeout)
      timers.current = []
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [advance, go, open, reduceMotion, skip])

  if (phase === 'done') return null

  const opened = phase === 'open' || phase === 'enter'
  const entering = phase === 'enter'
  const at = (delay: number, duration = 0.9, ease: Bezier = EASE): Transition =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease }

  // Reduced motion: a still, open doorway that fades away
  if (reduceMotion) {
    return (
      <motion.div
        className="sh-welcome fixed inset-0 z-[9999] flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #FFF6E0 0%, #F3DFA8 45%, #C9A74D 100%)' }}
        role="status"
        aria-label="Welcome to Shri Hari Jewellers"
        initial={{ opacity: 1 }}
        animate={{ opacity: [1, 1, 0] }}
        transition={{ duration: 1.4, times: [0, 0.7, 1] }}
      >
        <div className="text-center">
          <p className="text-[56px] font-bold leading-[1.4] text-[#231B36]">પધારો</p>
          <p className="mt-2 font-label text-[11px] font-semibold uppercase tracking-[0.36em] text-[#5B4419]">
            Welcome to Shree Hari Jewellers
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="sh-welcome fixed inset-0 z-[9999] select-none overflow-hidden"
      style={{
        // --H (one unit for the whole set) and --sh-vh are defined in globals.css, with a
        // fallback for browsers that do not know the svh unit
        background: '#FFFFFF',
        cursor: opened ? 'default' : 'pointer',
        pointerEvents: entering ? 'none' : 'auto',
      }}
      role="status"
      aria-label="Welcome to Shri Hari Jewellers"
      onClick={advance}
      initial={false}
      // Once we are through the doorway we stand in its light, which then gives way to the site
      animate={entering ? { opacity: [1, 1, 0] } : { opacity: 1 }}
      transition={entering ? { duration: WALK_S + 0.4, times: [0, 0.68, 1], ease: 'easeOut' } : { duration: 0 }}
      onAnimationComplete={() => entering && finish()}
    >
      {/* Everything that is "the street at dusk" — scaled as one when we walk in */}
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: origin, willChange: entering ? 'transform' : 'auto' }}
        initial={false}
        animate={entering ? { scale: 6 } : { scale: 1 }}
        transition={entering ? { duration: WALK_S, ease: WALK_IN } : { duration: 0 }}
      >
        {/* Wall: plaster in the dark, a vignette, and the faint warmth of the doorway */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 70% at 50% 58%, #F7F5FA 0%, #FBFAFD 45%, #FFFFFF 80%), #FFFFFF',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(128,105,191,0.55) 0 1px, transparent 1px 64px), repeating-linear-gradient(90deg, rgba(128,105,191,0.4) 0 1px, transparent 1px 128px)',
            maskImage: 'radial-gradient(ellipse 55% 60% at 50% 60%, black, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse 55% 60% at 50% 60%, black, transparent 75%)',
          }}
        />

        {/* Light pouring out of the open doorway onto the wall */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 42% 55% at 50% 56%, rgba(232,199,102,0.30) 0%, rgba(201,167,77,0.10) 40%, transparent 70%)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: opened ? 1 : 0 }}
          transition={at(opened ? 0.5 : 0, 1.6)}
        />

        {/* The shop front */}
        <div className="absolute inset-0 flex items-end justify-center" style={{ paddingBottom: 'calc((var(--sh-vh) - var(--H)) / 2)' }}>
          <div className="relative flex flex-col items-center" style={{ width: 'calc(var(--H) * 0.66)' }}>
            <div className="relative flex w-full flex-col items-center">
              {/* Carved signboard */}
              <div
                className="relative z-20 flex w-full flex-col items-center justify-center"
                style={{
                  height: 'calc(var(--H) * 0.14)',
                  background: 'linear-gradient(180deg, #3E2830 0%, #2C1B21 55%, #21141A 100%)',
                  boxShadow: '0 10px 24px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,214,160,0.12)',
                  borderTop: '1px solid rgba(214,178,92,0.55)',
                  borderBottom: '1px solid rgba(214,178,92,0.55)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-[4%] bottom-[7px] h-[7px]"
                  style={{
                    backgroundImage: 'radial-gradient(circle at center, #E2BE62 0 2.2px, #6B4A16 2.6px, transparent 3px)',
                    backgroundSize: '15px 7px',
                    backgroundRepeat: 'repeat-x',
                    backgroundPosition: 'center',
                  }}
                />
                <span className="overflow-hidden px-2" style={{ paddingTop: '0.2em', paddingBottom: '0.1em' }}>
                  <motion.span
                    className="block font-bold leading-[1.35]"
                    style={{
                      fontSize: 'calc(var(--H) * 0.05)',
                      backgroundImage: 'linear-gradient(100deg, #B98C2E 0%, #E9CD7E 35%, #FFF1C2 50%, #E9CD7E 65%, #B98C2E 100%)',
                      backgroundSize: '240% 100%',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                    }}
                    initial={{ y: '110%', backgroundPosition: '100% 0%' }}
                    animate={{ y: '0%', backgroundPosition: '0% 0%' }}
                    transition={{ y: at(0.7, 1), backgroundPosition: at(1.5, 1.6, [0.45, 0, 0.25, 1]) }}
                  >
                    શ્રી હરિ જ્વેલર્સ
                  </motion.span>
                </span>
                <motion.span
                  className="mb-[10px] font-label font-semibold uppercase text-[#C9A74D]"
                  style={{ fontSize: 'max(8px, calc(var(--H) * 0.0125))', letterSpacing: '0.38em' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.85 }}
                  transition={at(1.2, 1)}
                >
                  Padrawala · Est. 2001
                </motion.span>
              </div>

              {/* Door frame + doorway */}
              <div
                className="relative w-[88%]"
                style={{
                  height: 'calc(var(--H) * 0.80)',
                  padding: 'calc(var(--H) * 0.026)',
                  paddingTop: 'calc(var(--H) * 0.018)',
                  background: 'linear-gradient(90deg, #1E1217 0%, #34212A 12%, #2A1A21 50%, #34212A 88%, #1E1217 100%)',
                  boxShadow: 'inset 0 0 0 1px rgba(214,178,92,0.32), 0 30px 60px rgba(35,27,54,0.28)',
                }}
              >
                {/* Toran hangs from the signboard over the doors */}
                <motion.div
                  className="sh-toran pointer-events-none absolute -top-[2px] left-[-3%] z-30 w-[106%]"
                  initial={{ y: -14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={at(0.9, 1.1)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- decorative inline SVG art, not a photo */}
                  <img src={TORAN_ART} alt="" className="block h-auto w-full" draggable={false} />
                </motion.div>

                <div
                  ref={openingRef}
                  className="relative h-full w-full overflow-hidden"
                  style={{ perspective: 'calc(var(--H) * 1.6)', boxShadow: 'inset 0 0 0 1px rgba(214,178,92,0.4)' }}
                >
                  {/* What waits inside: warm light and the welcome */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center text-center"
                    style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 50%, #FFF8E8 0%, #F8E6B4 36%, #DDBA66 70%, #93692A 100%)' }}
                  >
                    {/* Depth inside the shop: light falling from above, a floor meeting the wall */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'repeating-linear-gradient(100deg, rgba(255,255,255,0) 0 22px, rgba(255,252,240,0.28) 22px 30px, rgba(255,255,255,0) 30px 58px)',
                        maskImage: 'linear-gradient(180deg, black 0%, rgba(0,0,0,0.4) 45%, transparent 70%)',
                        WebkitMaskImage: 'linear-gradient(180deg, black 0%, rgba(0,0,0,0.4) 45%, transparent 70%)',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[24%]"
                      style={{
                        background: 'linear-gradient(180deg, rgba(140,100,32,0.28) 0%, rgba(120,82,24,0.12) 40%, rgba(255,240,200,0.1) 100%)',
                        borderTop: '1px solid rgba(140,100,32,0.35)',
                      }}
                    />
                    <motion.div
                      className="relative flex flex-col items-center px-3"
                      initial={{ opacity: 0, y: 18, scale: 0.96 }}
                      animate={
                        entering
                          ? { opacity: 0, y: 0, scale: 1 }
                          : opened
                            ? { opacity: 1, y: 0, scale: 1 }
                            : { opacity: 0, y: 18, scale: 0.96 }
                      }
                      transition={entering ? { duration: 0.3 } : at(opened ? 0.95 : 0, 1.1)}
                    >
                      <span
                        className="block font-bold leading-[1.45] text-[#231B36]"
                        style={{ fontSize: 'calc(var(--H) * 0.085)' }}
                      >
                        પધારો
                      </span>
                      <span aria-hidden="true" className="my-2 block h-px w-12 bg-[#8A6420]/60" />
                      <span
                        className="block font-label font-semibold uppercase text-[#4A3714]"
                        style={{ fontSize: 'max(9px, calc(var(--H) * 0.0145))', letterSpacing: '0.3em' }}
                      >
                        Welcome, come in
                      </span>
                    </motion.div>
                  </div>

                  {/* Line of light between the closed leaves */}
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-1/2 z-30 w-[3px] -translate-x-1/2"
                    style={{ willChange: 'opacity' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: opened ? 0 : 1 }}
                    transition={at(opened ? 0.35 : 1.3, opened ? 0.4 : 1.2)}
                  >
                    <span
                      className="sh-seam-inner absolute inset-0"
                      style={{
                        background: 'linear-gradient(180deg, transparent 0%, #FFE2A0 12%, #FFF3CF 50%, #FFE2A0 88%, transparent 100%)',
                        boxShadow: '0 0 14px 3px rgba(255,200,110,0.55), 0 0 40px 8px rgba(255,180,80,0.25)',
                      }}
                    />
                  </motion.span>

                  {/* The two leaves */}
                  {(['left', 'right'] as const).map((side) => (
                    <motion.div
                      key={side}
                      className="absolute inset-y-0 z-20 w-1/2"
                      style={{
                        [side]: 0,
                        transformOrigin: side === 'left' ? 'left center' : 'right center',
                        boxShadow: '0 0 30px rgba(0,0,0,0.5)',
                        willChange: 'transform',
                      }}
                      initial={{ rotateY: 0 }}
                      // Shop doors open inward, coming to rest against the inner walls
                      animate={{ rotateY: opened ? (side === 'left' ? 84 : -84) : 0 }}
                      transition={opened ? { delay: 0.45, duration: 1.7, ease: SWING } : { duration: 0 }}
                    >
                      <div className="absolute inset-0" style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}>
                        <DoorLeaf knock={opened} />
                      </div>
                      {/* diya light warming the lower half of the doors */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `radial-gradient(ellipse 90% 45% at ${side === 'left' ? '0%' : '100%'} 100%, rgba(255,170,80,0.22), transparent 70%)`,
                        }}
                      />
                      {/* the leaf darkens as it turns away from the street */}
                      <motion.div
                        aria-hidden="true"
                        className="absolute inset-0 bg-black"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: opened ? 0.45 : 0 }}
                        transition={opened ? { delay: 0.45, duration: 1.7, ease: SWING } : { duration: 0 }}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Stone threshold */}
              <div
                className="relative z-10 w-full"
                style={{
                  height: 'calc(var(--H) * 0.035)',
                  background: 'linear-gradient(180deg, #EFEBF5 0%, #DDD6E8 45%, #C9C0D8 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 14px 30px rgba(35,27,54,0.18)',
                }}
              />
              {/* The shop front rises out of the white page as the diyas catch. A fading
                  veil (opacity only, cheap for the GPU) instead of a brightness filter. */}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 z-50 bg-[#FFFFFF]"
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 0 }}
                transition={at(0.15, 1.8)}
              />
            </div>

            {/* Light spilling over the threshold and onto the street */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2"
              style={{
                width: 'calc(var(--H) * 1.4)',
                height: 'calc(var(--H) * 0.22)',
                clipPath: 'polygon(36% 0, 64% 0, 100% 100%, 0 100%)',
                background: 'linear-gradient(180deg, rgba(232,199,102,0.34), rgba(201,167,77,0.06) 70%, transparent)',
                transformOrigin: 'top center',
              }}
              initial={{ opacity: 0, scaleX: 0.2 }}
              animate={opened ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.2 }}
              transition={at(opened ? 0.6 : 0, 1.5)}
            />

            {/* Diyas either side of the step */}
            <div
              className="pointer-events-none absolute left-1/2 z-30 flex w-[118%] -translate-x-1/2 justify-between"
              style={{ bottom: 'calc(var(--H) * 0.012)' }}
            >
              <Diya delay={0.25} />
              <Diya delay={0.5} flip />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Invitation */}
      <motion.p
        className="pointer-events-none absolute inset-x-0 text-center font-label text-[10px] font-semibold uppercase tracking-[0.34em] text-[#8A6D25] sm:text-[11px]"
        style={{ bottom: 'max(14px, calc((var(--sh-vh) - var(--H)) / 2 - 34px))' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 0 : 1 }}
        transition={{ delay: opened ? 0 : 1.8, duration: opened ? 0.3 : 0.8 }}
      >
        <span className="sh-hint">Tap the doors to enter</span>
      </motion.p>

      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          skip()
        }}
        className="absolute right-4 top-4 min-h-[44px] px-4 font-label text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6B6577] transition-colors hover:text-[#231B36] focus-visible:text-[#231B36] sm:right-6 sm:top-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: entering ? 0 : 1 }}
        transition={{ delay: entering ? 0 : 1, duration: 0.4 }}
      >
        Skip
      </motion.button>
    </motion.div>
  )
}
