import { useCallback, useEffect, useState } from 'react';

export type Phase = 'in' | 'out' | 'move';
export interface Head { i: number; phase: Phase }
const HOLD: Record<Phase, number> = { in: 900, out: 1700, move: 980 };

/** Walks a packet through a trace: arrive, act, travel. */
export function usePlayhead(n: number, key: string, autoplay: boolean, pace = 1) {
  const [head, setHead] = useState<Head>({ i: 0, phase: 'out' });
  const [playing, setPlaying] = useState(autoplay);
  useEffect(() => { setHead({ i: 0, phase: 'out' }); setPlaying(autoplay); }, [key, autoplay]);
  useEffect(() => {
    if (!playing || n < 1) return undefined;
    const last = head.i >= n - 1;
    const id = window.setTimeout(() => {
      setHead((h) => {
        if (h.phase === 'in') return { ...h, phase: 'out' };
        if (h.phase === 'out') return h.i >= n - 1 ? { i: 0, phase: 'in' } : { ...h, phase: 'move' };
        return { i: Math.min(n - 1, h.i + 1), phase: 'in' };
      });
    }, (last && head.phase === 'out' ? 2300 : HOLD[head.phase]) * (head.phase === 'move' ? 1 : pace));
    return () => window.clearTimeout(id);
  }, [head, playing, n, pace]);
  const step = useCallback((d: number) => {
    setPlaying(false);
    setHead((h) => ({ i: Math.max(0, Math.min(n - 1, (h.phase === 'move' && d < 0 ? h.i + 1 : h.i) + d)), phase: 'out' }));
  }, [n]);
  const goTo = useCallback((i: number) => { setPlaying(false); setHead({ i, phase: 'out' }); }, []);
  return { head, playing, setPlaying, step, goTo };
}
