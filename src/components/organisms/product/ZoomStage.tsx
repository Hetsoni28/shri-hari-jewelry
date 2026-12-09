'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// The photo inside the full-screen viewer, zoomable by hand.
//
// Touch: pinch to zoom, double-tap to zoom in on that spot (or back out), drag
// to look around while zoomed, swipe sideways at normal size for the next photo.
// Mouse: click to zoom in on that spot (or back out), wheel to zoom, drag to pan.
//
// The transform is written straight to the element (no React render per finger
// move), with touch-action: none so the browser doesn't zoom the whole page.
// ─────────────────────────────────────────────────────────────────────────────

const MAX = 4;
const TAP_ZOOM = 2.5;

type Pt = { x: number; y: number };

export default function ZoomStage({
  children,
  onSwipe,
  resetKey,
}: {
  children: React.ReactNode;
  /** called with 1 (next) or -1 (previous) when swiped at normal size */
  onSwipe?: (dir: 1 | -1) => void;
  /** change it (e.g. the photo index) to go back to normal size */
  resetKey?: unknown;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const view = useRef({ s: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, Pt>());
  const gesture = useRef<{
    start: Pt;
    startView: { s: number; x: number; y: number };
    pinchDist?: number;
    pinchMid?: Pt;
    moved: boolean;
    t: number;
    multi: boolean;
  } | null>(null);
  const lastTap = useRef<{ t: number; p: Pt } | null>(null);
  const [zoomed, setZoomed] = useState(false);

  /** point relative to the stage centre */
  const local = (clientX: number, clientY: number): Pt => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
  };

  const apply = useCallback((s: number, x: number, y: number, animate = false) => {
    const stage = stageRef.current;
    const layer = layerRef.current;
    if (!stage || !layer) return;
    s = Math.min(MAX, Math.max(1, s));
    // Pan only as far as the photo itself reaches: it is letterboxed inside the
    // stage (object-contain + padding), so measure the shown photo, not the stage.
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    let w = W;
    let h = H;
    const img = layer.querySelector('img');
    if (img?.naturalWidth) {
      const cs = getComputedStyle(img);
      const cw = W - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ch = H - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const ratio = img.naturalWidth / img.naturalHeight;
      w = Math.min(cw, ch * ratio);
      h = w / ratio;
    }
    const mx = Math.max(0, (w * s - W) / 2);
    const my = Math.max(0, (h * s - H) / 2);
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
    view.current = { s, x, y };
    layer.style.transition = animate ? 'transform 0.35s cubic-bezier(0.22,1,0.36,1)' : 'none';
    layer.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    setZoomed(s > 1.01);
  }, []);

  /** zoom to scale s, keeping the point c (stage-centre coords) where it is */
  const zoomAt = useCallback(
    (s: number, c: Pt, animate = false) => {
      const v = view.current;
      const k = Math.min(MAX, Math.max(1, s)) / v.s;
      apply(v.s * k, c.x - (c.x - v.x) * k, c.y - (c.y - v.y) * k, animate);
    },
    [apply],
  );

  const toggleAt = (c: Pt) => {
    if (view.current.s > 1.01) apply(1, 0, 0, true);
    else zoomAt(TAP_ZOOM, c, true);
  };

  useEffect(() => {
    apply(1, 0, 0);
  }, [resetKey, apply]);

  // Wheel zoom (desktop). Needs a non-passive listener to stop the page scrolling.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(view.current.s * Math.exp(-e.deltaY * 0.0015), local(e.clientX, e.clientY));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const begin = () => {
    const pts = [...pointers.current.values()];
    const prev = gesture.current;
    gesture.current = {
      start: pts[0],
      startView: { ...view.current },
      moved: prev?.moved ?? false,
      t: prev?.t ?? performance.now(),
      multi: (prev?.multi ?? false) || pts.length > 1,
    };
    if (pts.length > 1) {
      gesture.current.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      gesture.current.pinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, local(e.clientX, e.clientY));
    if (pointers.current.size === 1) gesture.current = null;
    begin();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, local(e.clientX, e.clientY));
    const g = gesture.current;
    const pts = [...pointers.current.values()];

    if (pts.length > 1 && g.pinchDist && g.pinchMid) {
      // pinch: scale by finger spread around the starting midpoint, and follow the midpoint
      g.moved = true;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const sv = g.startView;
      const s = Math.min(MAX, Math.max(1, sv.s * (dist / g.pinchDist)));
      const k = s / sv.s;
      apply(s, mid.x - (g.pinchMid.x - sv.x) * k, mid.y - (g.pinchMid.y - sv.y) * k);
      return;
    }

    const dx = pts[0].x - g.start.x;
    const dy = pts[0].y - g.start.y;
    if (Math.hypot(dx, dy) > 6) g.moved = true;
    // one finger / mouse drag: pan while zoomed (at normal size the swipe is read on release)
    if (view.current.s > 1.01) apply(view.current.s, g.startView.x + dx, g.startView.y + dy);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const p = pointers.current.get(e.pointerId);
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g || !p) return;

    if (pointers.current.size > 0) {
      // one finger lifted from a pinch: carry on panning with the other
      begin();
      return;
    }
    gesture.current = null;

    if (g.multi) return;
    const dx = p.x - g.start.x;
    const dy = p.y - g.start.y;

    // swipe at normal size → next / previous photo
    if (g.moved && view.current.s <= 1.01 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      onSwipe?.(dx < 0 ? 1 : -1);
      return;
    }
    if (g.moved || performance.now() - g.t > 350) return;

    if (e.pointerType === 'mouse') {
      toggleAt(p);
      return;
    }
    // touch: double-tap toggles, single tap does nothing
    const now = performance.now();
    const lt = lastTap.current;
    if (lt && now - lt.t < 320 && Math.hypot(p.x - lt.p.x, p.y - lt.p.y) < 40) {
      lastTap.current = null;
      toggleAt(p);
    } else {
      lastTap.current = { t: now, p };
    }
  };

  const onPointerCancel = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) gesture.current = null;
  };

  return (
    <div
      ref={stageRef}
      className={`relative h-full w-full select-none overflow-hidden ${zoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onDragStart={(e) => e.preventDefault()}
    >
      <div ref={layerRef} className="absolute inset-0 origin-center will-change-transform">
        {children}
      </div>
      {zoomed && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => apply(1, 0, 0, true)}
          className="absolute bottom-4 right-4 z-10 bg-white/95 px-3 py-1.5 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1726] shadow-sm"
        >
          Reset zoom
        </button>
      )}
    </div>
  );
}
