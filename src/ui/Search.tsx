import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DOCS } from '../data/standards';
import { TERMS } from '../data/glossary';
import { PAPERS } from '../data/papers';
import { STEPS } from '../views/story-data';
import { useAtlas } from './context';

interface Hit { kind: string; name: string; hay: string; run: () => void }
export const Search: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { open, go } = useAtlas();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const all = useMemo<Hit[]>(() => [
    ...TERMS.map((t) => ({ kind: 'Term', name: t.word, hay: `${t.word} ${t.text}`, run: () => open({ type: 'term', id: t.id }) })),
    ...STEPS.map((s, i) => ({ kind: 'Story', name: s.title, hay: `${s.title} ${s.ch}`, run: () => go(`story/${i + 1}`) })),
    ...DOCS.map((d) => ({ kind: d.rev ? 'Draft' : 'RFC', name: d.rev ? d.short : `${d.id} ${d.short}`, hay: `${d.label} ${d.short} ${d.title} ${d.plain}`, run: () => open({ type: 'rfc', id: d.id }) })),
    ...PAPERS.map((p) => ({ kind: 'Paper', name: p.title, hay: `${p.title} ${p.authors} ${p.q}`, run: () => go('papers') })),
  ], [open, go]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? all.filter((h) => words.every((w) => h.hay.toLowerCase().includes(w))).sort((a, b) => Number(b.name.toLowerCase().includes(words[0])) - Number(a.name.toLowerCase().includes(words[0]))).slice(0, 30) : all.slice(0, 8);
  useEffect(() => { input.current?.focus(); }, []);
  const choose = (h?: Hit) => { if (h) { onClose(); h.run(); } };
  return (
    <div className="find" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <div>
        <input id="find-q" ref={input} value={q} aria-label="Search terms, RFCs, papers and story steps" placeholder="Search a term, RFC number or paper" onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') choose(hits[0]); }} />
        <ul>{hits.map((h, i) => <li key={i}><button type="button" onClick={() => choose(h)}><small>{h.kind}</small><span>{h.name}</span></button></li>)}{!hits.length && <li style={{ padding: 16 }}>Nothing matches "{q}". Try an RFC number, such as 9800.</li>}</ul>
      </div>
    </div>
  );
};
