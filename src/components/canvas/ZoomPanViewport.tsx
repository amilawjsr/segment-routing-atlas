import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { IconResetView, IconZoomIn, IconZoomOut } from '../icons/TelcoIcons';

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

export interface ZoomPanHandle {
  fit: (animate?: boolean) => void;
  flyTo: (worldX: number, worldY: number, targetScale?: number, animate?: boolean) => void;
  zoomBy: (factor: number) => void;
}

interface ZoomPanViewportProps {
  worldWidth: number;
  worldHeight: number;
  minScale?: number;
  maxScale?: number;
  className?: string;
  children: React.ReactNode;
  ref?: React.Ref<ZoomPanHandle>;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const ZoomPanViewport: React.FC<ZoomPanViewportProps> = ({
  worldWidth,
  worldHeight,
  minScale = 0.2,
  maxScale = 2.4,
  className = '',
  children,
  ref,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<CameraState>({ x: 0, y: 0, scale: 1 });
  const rafRef = useRef<number | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number; midX: number; midY: number; camX: number; camY: number } | null>(null);
  const [cam, setCam] = useState<CameraState>({ x: 0, y: 0, scale: 1 });

  const applyCam = useCallback((next: CameraState) => {
    camRef.current = next;
    setCam(next);
  }, []);

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const animateTo = useCallback(
    (target: CameraState, durationMs = 420) => {
      stopAnim();
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || durationMs <= 0) {
        applyCam(target);
        return;
      }
      const start = { ...camRef.current };
      const t0 = performance.now();
      const step = (now: number) => {
        const raw = clamp((now - t0) / durationMs, 0, 1);
        const eased = 1 - Math.pow(1 - raw, 3);
        applyCam({
          x: start.x + (target.x - start.x) * eased,
          y: start.y + (target.y - start.y) * eased,
          scale: start.scale + (target.scale - start.scale) * eased,
        });
        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
        }
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [applyCam, stopAnim]
  );

  const computeFit = useCallback((): CameraState => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0, scale: 0.8 };
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    const padX = cw < 640 ? 28 : 80;
    const padY = cw < 640 ? 112 : 120;
    const usableW = Math.max(120, cw - padX);
    const usableH = Math.max(120, ch - padY);
    const scale = clamp(Math.min(usableW / worldWidth, usableH / worldHeight), minScale, 1.15);
    const x = (cw - worldWidth * scale) / 2;
    const y = (ch - worldHeight * scale) / 2 + (cw < 640 ? 12 : 4);
    return { x, y, scale };
  }, [minScale, worldHeight, worldWidth]);

  const fit = useCallback(
    (animate = true) => {
      const target = computeFit();
      animateTo(target, animate ? 380 : 0);
    },
    [animateTo, computeFit]
  );

  const flyTo = useCallback(
    (worldX: number, worldY: number, targetScale?: number, animate = true) => {
      const el = containerRef.current;
      if (!el) return;
      const s = clamp(targetScale ?? camRef.current.scale, minScale, maxScale);
      const tx = el.clientWidth / 2 - worldX * s;
      const ty = el.clientHeight / 2 - worldY * s;
      animateTo({ x: tx, y: ty, scale: s }, animate ? 460 : 0);
    },
    [animateTo, maxScale, minScale]
  );

  const zoomAt = useCallback(
    (clientX: number, clientY: number, factor: number, animate = false) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const curr = camRef.current;
      const nextScale = clamp(curr.scale * factor, minScale, maxScale);
      const worldX = (px - curr.x) / curr.scale;
      const worldY = (py - curr.y) / curr.scale;
      const target = {
        scale: nextScale,
        x: px - worldX * nextScale,
        y: py - worldY * nextScale,
      };
      if (animate) {
        animateTo(target, 220);
      } else {
        stopAnim();
        applyCam(target);
      }
    },
    [animateTo, applyCam, maxScale, minScale, stopAnim]
  );

  const zoomBy = useCallback(
    (factor: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, factor, true);
    },
    [zoomAt]
  );

  useImperativeHandle(ref, () => ({ fit, flyTo, zoomBy }), [fit, flyTo, zoomBy]);

  useEffect(() => {
    const initial = computeFit();
    applyCam(initial);
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      // Gently refit on orientation / resize if user hasn't zoomed far in
      if (Math.abs(camRef.current.scale - initial.scale) < 0.08) {
        applyCam(computeFit());
      }
    });
    ro.observe(el);

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      zoomAt(e.clientX, e.clientY, factor, false);
    };
    el.addEventListener('wheel', handleNativeWheel, { passive: false });

    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', handleNativeWheel);
      stopAnim();
    };
  }, [applyCam, computeFit, stopAnim, zoomAt]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow clicking buttons/links inside world without starting drag
    const target = e.target as HTMLElement;
    if (target.closest('button, a, [data-interactive="true"]')) return;
    stopAnim();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        scale: camRef.current.scale,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
        camX: camRef.current.x,
        camY: camRef.current.y,
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      applyCam({
        ...camRef.current,
        x: camRef.current.x + dx,
        y: camRef.current.y + dy,
      });
    } else if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const start = pinchStartRef.current;
      const nextScale = clamp(start.scale * (dist / start.dist), minScale, maxScale);
      const rect = e.currentTarget.getBoundingClientRect();
      const sMidX = start.midX - rect.left;
      const sMidY = start.midY - rect.top;
      const wx = (sMidX - start.camX) / start.scale;
      const wy = (sMidY - start.camY) / start.scale;
      applyCam({
        scale: nextScale,
        x: (midX - rect.left) - wx * nextScale,
        y: (midY - rect.top) - wy * nextScale,
      });
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`zp-viewport ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('button, a')) fit(true);
      }}
      role="region"
      aria-label="Zoomable spatial atlas canvas"
    >
      <div
        className="zp-world"
        style={{
          width: worldWidth,
          height: worldHeight,
          transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`,
        }}
      >
        {children}
      </div>

      <div className="zp-controls" aria-label="Viewport zoom controls">
        <button type="button" className="zp-ctrl-btn" onClick={() => zoomBy(1.22)} aria-label="Zoom in">
          <IconZoomIn size={17} />
        </button>
        <button type="button" className="zp-ctrl-btn" onClick={() => fit(true)} aria-label="Fit entire map">
          <IconResetView size={17} />
        </button>
        <button type="button" className="zp-ctrl-btn" onClick={() => zoomBy(0.82)} aria-label="Zoom out">
          <IconZoomOut size={17} />
        </button>
      </div>
    </div>
  );
};
