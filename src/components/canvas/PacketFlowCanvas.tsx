import React, { useEffect, useRef } from 'react';
import { type ProtocolLens } from '../../data/realms';

export interface FlowLink {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx?: number;
  cy?: number;
  color: string;
  dashed?: boolean;
  label?: string;
  packetCount?: number;
}

interface PacketFlowCanvasProps {
  width: number;
  height: number;
  links: FlowLink[];
  lens: ProtocolLens;
  isPaused: boolean;
  theme: 'paper' | 'blueprint';
}

function quadPoint(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number,
  t: number
) {
  const mt = 1 - t;
  const x = mt * mt * p0x + 2 * mt * t * cx + t * t * p1x;
  const y = mt * mt * p0y + 2 * mt * t * cy + t * t * p1y;
  const dx = 2 * mt * (cx - p0x) + 2 * t * (p1x - cx);
  const dy = 2 * mt * (cy - p0y) + 2 * t * (p1y - cy);
  const angle = Math.atan2(dy, dx);
  return { x, y, angle };
}

/**
 * Renders architectural fiber/IP links and structured micro-packet chips
 * (MPLS label stacks, SRv6 128b+SRH bars, compact uSID micro-blocks) —
 * explicitly avoiding generic neon particles.
 */
export const PacketFlowCanvas: React.FC<PacketFlowCanvasProps> = ({
  width,
  height,
  links,
  lens,
  isPaused,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let last = performance.now();

    const drawMicroPacket = (x: number, y: number, angle: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      const inkBg = theme === 'blueprint' ? '#1A1F28' : '#FDFCF9';

      if (lens === 'legacy' || lens === 'sr-mpls') {
        // Stacked 20-bit MPLS shim chips
        ctx.fillStyle = inkBg;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-10, -6, 20, 12, 2.5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.fillRect(-7.5, -3.5, 4.5, 7);
        ctx.fillRect(-1.5, -3.5, 4.5, 7);
        ctx.globalAlpha = 0.45;
        ctx.fillRect(4.5, -3.5, 3, 7);
        ctx.globalAlpha = 1;
      } else if (lens === 'srv6') {
        // Long IPv6 + SRH packet bar
        ctx.fillStyle = inkBg;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-14, -5.5, 28, 11, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.fillRect(-11.5, -3, 7, 6);
        ctx.fillRect(-3, -3, 4.5, 6);
        ctx.fillRect(3, -3, 4.5, 6);
        ctx.fillRect(9, -3, 2.5, 6);
      } else {
        // Compact uSID micro-program capsule (0B SRH)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(-11, -5.5, 22, 11, 3);
        ctx.fill();

        ctx.fillStyle = '#FDFCF9';
        ctx.fillRect(-7.5, -2.5, 3, 5);
        ctx.fillRect(-3, -2.5, 3, 5);
        ctx.fillRect(1.5, -2.5, 3, 5);
        ctx.fillRect(6, -2.5, 2, 5);
      }

      ctx.restore();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!isPaused && !prefersReduced) {
        timeRef.current += dt;
      }
      const tGlobal = timeRef.current;

      ctx.clearRect(0, 0, width, height);

      const lineBase = theme === 'blueprint' ? 'rgba(237,234,226,0.16)' : 'rgba(21,24,30,0.14)';
      const labelBg = theme === 'blueprint' ? 'rgba(24,29,38,0.92)' : 'rgba(245,243,238,0.94)';
      const labelInk = theme === 'blueprint' ? '#B1B7C2' : '#4D5360';

      for (let i = 0; i < links.length; i++) {
        const l = links[i];
        const mx = l.cx ?? (l.x1 + l.x2) / 2;
        const my = l.cy ?? (l.y1 + l.y2) / 2;

        // Hairline drafting track
        ctx.save();
        ctx.strokeStyle = lineBase;
        ctx.lineWidth = 2;
        if (l.dashed) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.quadraticCurveTo(mx, my, l.x2, l.y2);
        ctx.stroke();

        // Colored technical overlay trace
        ctx.strokeStyle = l.color;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.quadraticCurveTo(mx, my, l.x2, l.y2);
        ctx.stroke();
        ctx.restore();

        // Moving structured micro-packets
        const count = l.packetCount ?? 2;
        const speed = 0.14 + (i % 3) * 0.025;
        for (let p = 0; p < count; p++) {
          const prog = (tGlobal * speed + p / count + i * 0.13) % 1;
          const pt = quadPoint(l.x1, l.y1, mx, my, l.x2, l.y2, prog);
          drawMicroPacket(pt.x, pt.y, pt.angle, l.color);
        }

        // Tiny architectural edge label
        if (l.label) {
          const mid = quadPoint(l.x1, l.y1, mx, my, l.x2, l.y2, 0.5);
          ctx.save();
          ctx.font = '500 10px "IBM Plex Mono", monospace';
          const tw = ctx.measureText(l.label).width;
          const pad = 6;
          ctx.fillStyle = labelBg;
          ctx.beginPath();
          ctx.roundRect(mid.x - tw / 2 - pad, mid.y - 8, tw + pad * 2, 16, 4);
          ctx.fill();
          ctx.fillStyle = labelInk;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(l.label, mid.x, mid.y);
          ctx.restore();
        }
      }

      if (!isPaused && !prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [height, isPaused, lens, links, theme, width]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
};
