import React, { useEffect, useRef } from 'react';
import { STEPS } from './story-data';
import { useAtlas } from '../ui/context';
import { Icon, Rfcs } from '../ui/bits';
import { Stage } from '../ui/Stage';
import { BytesScene, ClosScene, LayersScene, MeshScene, MobileScene } from '../ui/scenes';

const CUSTOM = { mesh: MeshScene, bytes: BytesScene, clos: ClosScene, mobile: MobileScene, layers: LayersScene };
const CHAPTERS = STEPS.reduce<{ name: string; start: number; n: number }[]>((a, s, i) => {
  const last = a[a.length - 1];
  if (last?.name === s.ch) last.n += 1; else a.push({ name: s.ch, start: i, n: 1 });
  return a;
}, []);

export const Story: React.FC<{ step: number }> = ({ step }) => {
  const { go } = useAtlas();
  const i = Math.max(0, Math.min(STEPS.length - 1, step));
  const s = STEPS[i];
  const tell = useRef<HTMLDivElement>(null);
  useEffect(() => { tell.current?.scrollTo(0, 0); }, [i]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, .drawer, .find')) return;
      if (e.key === 'ArrowRight' && i < STEPS.length - 1) go(`story/${i + 2}`);
      if (e.key === 'ArrowLeft' && i > 0) go(`story/${i}`);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [i, go]);
  const C = s.custom && CUSTOM[s.custom];
  return (
    <div className={`story${s.header ? ' has-hdr' : ''}`}>
      <div className="tell" ref={tell}>
        <div className="where">{s.ch}, {i + 1} of {STEPS.length}</div>
        <h1>{s.title}</h1>
        {s.body}
        {s.so && <p className="so">{s.so}</p>}
        {s.rfc && <Rfcs ids={s.rfc} />}
      </div>
      {C ? <C /> : <Stage key="stage" id={String(i)} scene={s.scene ?? {}} header={s.header} full={s.full} focus={s.focus} />}
      <nav className="rail" aria-label="Story steps">
        <button type="button" className="btn" disabled={i === 0} onClick={() => go(`story/${i}`)}><Icon n="back" /><span className="lbl">Back</span></button>
        <ul className="rail-ch">
          {CHAPTERS.map((c) => (
            <li key={c.name} style={{ '--n': c.n } as React.CSSProperties}>
              <button type="button" aria-current={c.name === s.ch || undefined} aria-label={c.name} onClick={() => go(`story/${c.start + 1}`)}>
                <span className="nm">{c.name}</span>
                <span className="pips">{Array.from({ length: c.n }, (_, k) => <i key={k} className={c.start + k === i ? 'now' : c.start + k < i ? 'seen' : ''} />)}</span>
              </button>
            </li>
          ))}
        </ul>
        {i < STEPS.length - 1
          ? <button type="button" className="btn solid" onClick={() => go(`story/${i + 2}`)}>Next<Icon n="next" /></button>
          : <button type="button" className="btn solid" onClick={() => go('lab')}>Lab<Icon n="next" /></button>}
      </nav>
    </div>
  );
};
