import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AtlasContext, type Item } from './ui/context';
import { Icon } from './ui/bits';
import { Drawer } from './ui/Drawer';
import { Search } from './ui/Search';
import { Story } from './views/Story';
import { Lab } from './views/Lab';
import { Standards } from './views/Standards';
import { Industry } from './views/Industry';
import { Papers } from './views/Papers';
import { Glossary } from './views/Glossary';

const VIEWS = ['story', 'lab', 'standards', 'industry', 'papers', 'glossary'] as const;
type View = (typeof VIEWS)[number];
const NAME: Record<View, string> = { story: 'Story', lab: 'Lab', standards: 'Standards', industry: 'Industry', papers: 'Papers', glossary: 'Glossary' };
/** Links to the previous version of the site keep working. */
const OLD: Record<string, string> = {
  start: 'story/1', atlas: 'story/1', evolution: 'story/2', 'first-principles': 'story/2', packets: 'lab', 'packet-lab': 'lab', silicon: 'lab', 'asic-die': 'lab',
  splits: 'industry', 'industry-splits': 'industry', 'mobile-5g': 'story/23', 'optical-dc': 'story/24',
};
const read = (): { view: View; arg?: string } => {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [v, arg] = (OLD[raw] ?? raw).split('/');
  return (VIEWS as readonly string[]).includes(v) ? { view: v as View, arg } : { view: 'story', arg: '1' };
};
const store = (k: string, v?: string): string | null => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };

export const App: React.FC = () => {
  const [route, setRoute] = useState(read);
  const [stack, setStack] = useState<Item[]>([]);
  const [find, setFind] = useState(false);
  const [still, setStill] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [dark, setDark] = useState(() => { const s = store('sr-atlas-theme-3'); return s ? s === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; });

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);
  useEffect(() => { document.title = route.view === 'story' ? 'Segment Routing Atlas' : `${NAME[route.view]} | Segment Routing Atlas`; }, [route.view]);
  useEffect(() => {
    const h = () => { setRoute((old) => { const n = read(); if (n.view !== old.view) setStack([]); return n; }); };
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const c = () => setStill(m.matches);
    window.addEventListener('hashchange', h); m.addEventListener('change', c);
    return () => { window.removeEventListener('hashchange', h); m.removeEventListener('change', c); };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).tagName === 'INPUT';
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setFind(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const open = useCallback((i: Item) => setStack((s) => (JSON.stringify(s[s.length - 1]) === JSON.stringify(i) ? s : [...s, i])), []);
  const go = useCallback((h: string) => { window.location.hash = `#/${h}`; }, []);
  const close = useCallback(() => setStack([]), []);
  const ctx = useMemo(() => ({ open, go, still }), [open, go, still]);
  const { view, arg } = route;
  const tabs = (cls: string) => (
    <nav className={`tabs ${cls}`} aria-label="Sections">
      {VIEWS.map((v) => <a key={v} href={`#/${v}`} aria-current={v === view ? 'page' : undefined}><Icon n={v} />{NAME[v]}</a>)}
    </nav>
  );
  return (
    <AtlasContext.Provider value={ctx}>
      <div className="shell">
        <header className="top">
          <div className="brand">
            <svg viewBox="0 0 34 34" width="32" height="32" aria-hidden="true"><path d="M7 25 15 9l6 14 7-14" fill="none" stroke="var(--ink)" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" /><circle cx="7" cy="25" r="4.4" fill="var(--node)" /><circle cx="15" cy="9" r="4.4" fill="var(--mark)" stroke="var(--ink)" strokeWidth="1.6" /><circle cx="28" cy="9" r="4.4" fill="var(--svc)" /></svg>
            <span>Segment Routing Atlas</span>
          </div>
          {tabs('')}
          <div className="top-tools">
            <button type="button" className="btn" onClick={() => setFind(true)} aria-label="Search"><Icon n="find" /><span className="find-lbl">Search</span></button>
            <button type="button" className="btn icon" onClick={() => setDark((d) => { store('sr-atlas-theme-3', d ? 'light' : 'dark'); return !d; })} aria-label={dark ? 'Use light colours' : 'Use dark colours'}><Icon n={dark ? 'sun' : 'moon'} /></button>
          </div>
        </header>
        <main style={{ minHeight: 0 }}>
          {view === 'story' && <Story step={Number(arg ?? 1) - 1 || 0} />}
          {view === 'lab' && <Lab />}
          {view === 'standards' && <Standards focus={arg} />}
          {view === 'industry' && <Industry />}
          {view === 'papers' && <Papers />}
          {view === 'glossary' && <Glossary />}
        </main>
        {tabs('foot')}
      </div>
      {stack.length > 0 && <Drawer item={stack[stack.length - 1]} canBack={stack.length > 1} onBack={() => setStack((s) => s.slice(0, -1))} onClose={close} />}
      {find && <Search onClose={() => setFind(false)} />}
    </AtlasContext.Provider>
  );
};
