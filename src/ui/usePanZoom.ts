import { useCallback, useEffect, useRef, useState } from 'react';

export type Box = [number, number, number, number]; // x, y, w, h

/** viewBox camera: drag to pan, wheel or pinch to zoom, and animated moves. */
export function usePanZoom(home: Box, still: boolean, limits: { min: number; max: number } = { min: 0.9, max: 7 }) {
  const [box, setBox] = useState<Box>(home);
  const ref = useRef<SVGSVGElement | null>(null);
  const cur = useRef<Box>(home);
  const raf = useRef(0);
  const moved = useRef(false);
  const [hx, hy, hw, hh] = home;

  const put = useCallback((b: Box) => { cur.current = b; setBox(b); }, []);
  const flyTo = useCallback((to: Box, ms = 700) => {
    cancelAnimationFrame(raf.current);
    if (still || ms <= 0) { put(to); return; }
    const from = cur.current;
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / ms);
      const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      put(from.map((v, i) => v + (to[i] - v) * e) as Box);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [put, still]);

  const clamp = useCallback((b: Box): Box => {
    const w = Math.min(hw / limits.min, Math.max(hw / limits.max, b[2]));
    const h = (w * hh) / hw;
    const x = Math.min(hx + hw - w * 0.3, Math.max(hx - w * 0.7, b[0]));
    const y = Math.min(hy + hh - h * 0.3, Math.max(hy - h * 0.7, b[1]));
    return [x, y, w, h];
  }, [hx, hy, hw, hh, limits.min, limits.max]);

  const toWorld = useCallback((cx: number, cy: number): [number, number] => {
    const m = ref.current?.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return [p.x, p.y];
  }, []);

  const zoomAt = useCallback((f: number, wx: number, wy: number) => {
    const [x, y, w] = cur.current;
    const nw = Math.min(hw / limits.min, Math.max(hw / limits.max, w / f));
    const k = nw / w;
    put(clamp([wx - (wx - x) * k, wy - (wy - y) * k, nw, 0]));
  }, [clamp, put, hw, limits.min, limits.max]);

  const zoomBy = useCallback((f: number) => {
    const [x, y, w, h] = cur.current;
    const nw = Math.min(hw / limits.min, Math.max(hw / limits.max, w / f));
    const nh = (nw * hh) / hw;
    flyTo(clamp([x + (w - nw) / 2, y + (h - nh) / 2, nw, nh]), 260);
  }, [clamp, flyTo, hh, hw, limits.min, limits.max]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const pts = new Map<number, [number, number]>();
    let pinch = 0;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(raf.current);
      const [wx, wy] = toWorld(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), wx, wy);
    };
    const down = (e: PointerEvent) => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved.current = false; pinch = 0; };
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const now: [number, number] = [e.clientX, e.clientY];
      if (!moved.current && Math.hypot(now[0] - p[0], now[1] - p[1]) < 5) return;
      moved.current = true;
      cancelAnimationFrame(raf.current);
      pts.set(e.pointerId, now);
      if (pts.size === 1) {
        const a = toWorld(...p); const b = toWorld(...now);
        const [x, y, w, h] = cur.current;
        put(clamp([x - (b[0] - a[0]), y - (b[1] - a[1]), w, h]));
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) zoomAt(d / pinch, ...toWorld((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
        pinch = d;
      }
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); pinch = 0; };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      cancelAnimationFrame(raf.current);
    };
  }, [clamp, put, toWorld, zoomAt]);

  /** True when the last press was a drag, so a click handler should ignore it. */
  const dragged = useCallback(() => moved.current, []);
  return { ref, box, viewBox: box.join(' '), zoom: hw / box[2], flyTo, zoomBy, home: () => flyTo(home), dragged };
}
