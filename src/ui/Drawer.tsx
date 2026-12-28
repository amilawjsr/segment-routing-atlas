import React, { useEffect, useRef } from 'react';
import { useAtlas, type Item } from './context';
import { Icon, Rfcs } from './bits';
import { NetMap } from './NetMap';
import { LINKS, NODES, linkBetween, nextHop, pathCost, shortestPath, tiLfa } from '../net/topology';
import { adjLabel, endSid, endXSid, locator, nodeLabel, segName } from '../net/sim';
import { BECAME, doc, STATUS, usedBy, when, type Doc } from '../data/standards';
import { term } from '../data/glossary';

const Fig: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="fig"><svg viewBox="-10 0 1020 600" role="img" aria-label="Diagram">{children}</svg></div>;

const NodePanel: React.FC<{ id: number }> = ({ id }) => {
  const links = LINKS.filter((l) => l.a === id || l.b === id);
  return (
    <>
      <div><h2>Router {id}</h2><p>{id === 1 || id === 8 ? 'An edge router. It adds or removes the segment list.' : 'A core router. It knows how to reach the other routers, and nothing about individual flows.'}</p></div>
      <Fig><NetMap zoom={1} still here={id} scene={{ paths: NODES.filter((n) => n.id !== id).map((n) => ({ nodes: shortestPath(id, n.id), kind: 'node' as const })) }} /></Fig>
      <div><h3>Its own segments</h3>
        <dl className="facts"><dt>Label</dt><dd className="mono">{nodeLabel(id)}</dd><dt>SRv6 locator</dt><dd className="mono">{locator(id)}</dd><dt>SRv6 End SID</dt><dd className="mono">{endSid(id)}</dd>
          {links.map((l) => { const o = l.a === id ? l.b : l.a; return <React.Fragment key={l.id}><dt>Link to {o}</dt><dd className="mono">{adjLabel(id, o)}<br />{endXSid(id, o)}</dd></React.Fragment>; })}</dl></div>
      <div><h3>Everything it needs to remember</h3>
        <table className="tbl"><thead><tr><th>To</th><th>Label</th><th>Send to</th><th>Cost</th></tr></thead><tbody>
          {NODES.filter((n) => n.id !== id).map((n) => <tr key={n.id}><td>{n.id}</td><td className="mono">{nodeLabel(n.id)}</td><td>{nextHop(id, n.id)}</td><td>{pathCost(shortestPath(id, n.id))}</td></tr>)}
        </tbody></table></div>
    </>
  );
};

const LinkPanel: React.FC<{ id: string }> = ({ id }) => {
  const [a, b] = id.split('-').map(Number);
  const l = linkBetween(a, b);
  if (!l) return null;
  const main = shortestPath(1, 8);
  const i = main.findIndex((n, k) => linkBetween(n, main[k + 1] ?? -1)?.id === id);
  const r = i >= 0 ? tiLfa(id, main[i], 8) : null;
  return (
    <>
      <h2>Link {a}–{b}</h2>
      <dl className="facts"><dt>Cost</dt><dd>{l.igp}</dd><dt>Delay</dt><dd>{l.delay} ms</dd><dt>Adjacency label</dt><dd className="mono">{adjLabel(a, b)} at router {a}<br />{adjLabel(b, a)} at router {b}</dd></dl>
      <h3>If it failed</h3>
      {r ? (
        <>
          <p>Traffic from 1 to 8 uses this link. Router {r.plr} would {r.segs.length ? <>push <b className="mono">{r.segs.map((s) => (s.t === 'node' ? nodeLabel(s.n) : adjLabel(s.a, s.b))).join(', ')}</b> ({r.segs.map(segName).join(', ')})</> : <>simply switch to router {r.firstHop}, with no extra segment</>}.</p>
          <Fig><NetMap zoom={1} still scene={{ cut: id, paths: [{ nodes: r.postPath, kind: 'bad' }] }} /></Fig>
        </>
      ) : <p>The normal route from 1 to 8 does not use it, so that traffic would not notice. Traffic steered over it by a link segment would need a repair.</p>}
    </>
  );
};

const DocLinks: React.FC<{ h: string; list: Doc[] }> = ({ h, list }) => {
  const { open } = useAtlas();
  if (!list.length) return null;
  return <div><h3>{h}</h3>{list.map((d) => <button type="button" className="lnk" key={d.id} onClick={() => open({ type: 'rfc', id: d.id })}><b>{d.label}</b><span>{d.short}</span></button>)}</div>;
};

const DocPanel: React.FC<{ id: string }> = ({ id }) => {
  const d = doc(id);
  const { go } = useAtlas();
  if (!d) return <><h2>RFC {id}</h2><a href={`https://www.rfc-editor.org/rfc/rfc${id}.html`} target="_blank" rel="noreferrer">Read it at the RFC Editor</a></>;
  const g = (ids: string[]) => ids.map(doc).filter((x): x is Doc => !!x);
  const up = g(d.updates);
  return (
    <>
      <div><span className={`pill ${STATUS[d.status].cls}`}>{STATUS[d.status].name}</span><h2 style={{ marginTop: 10 }}>{d.label}</h2><p>{d.title}</p></div>
      <p style={{ fontSize: 19, color: 'var(--ink)' }}>{d.plain}</p>
      <dl className="facts"><dt>{d.rev ? 'Latest version' : 'Published'}</dt><dd>{when(d.date)}</dd><dt>Group</dt><dd>{d.wg}</dd>{d.rev && <><dt>Draft</dt><dd className="mono" style={{ overflowWrap: 'anywhere' }}>{d.rev}</dd></>}</dl>
      <div className="chips"><a className="btn" href={d.url} target="_blank" rel="noreferrer">Read the source</a><button type="button" className="btn" onClick={() => go(`standards/${d.id}`)}>Show on the map</button></div>
      <DocLinks h="Its idea lives on in" list={g(BECAME[d.id] ? [BECAME[d.id]] : [])} />
      <DocLinks h="Grew out of" list={g(Object.keys(BECAME).filter((k) => BECAME[k] === d.id))} />
      <DocLinks h="Officially updates" list={up} />
      <DocLinks h="Builds on" list={g(d.refs).filter((x) => !up.includes(x))} />
      <DocLinks h="Used by" list={usedBy(d.id)} />
    </>
  );
};

const TermPanel: React.FC<{ id: string }> = ({ id }) => {
  const t = term(id);
  if (!t) return null;
  return <><h2>{t.word}</h2>{t.scene && <Fig><NetMap zoom={1} still scene={t.scene} /></Fig>}<p style={{ fontSize: 19, color: 'var(--ink)' }}>{t.text}</p>{t.rfc && <Rfcs ids={[t.rfc]} />}</>;
};

export const Drawer: React.FC<{ item: Item; canBack: boolean; onBack: () => void; onClose: () => void }> = ({ item, canBack, onBack, onClose }) => {
  const ref = useRef<HTMLElement>(null);
  const key = JSON.stringify(item);
  useEffect(() => { ref.current?.querySelector('.drawer-body')?.scrollTo(0, 0); }, [key]);
  useEffect(() => { const from = document.activeElement as HTMLElement | null; ref.current?.focus(); return () => from?.focus?.(); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <aside className="drawer" ref={ref} tabIndex={-1} aria-label="Details">
      <div className="drawer-bar">{canBack && <button type="button" className="btn" onClick={onBack}><Icon n="back" />Back</button>}<button type="button" className="btn icon" style={{ marginLeft: 'auto' }} aria-label="Close details" onClick={onClose}><Icon n="close" /></button></div>
      <div className="drawer-body">
        {item.type === 'node' && <NodePanel id={item.id} />}
        {item.type === 'link' && <LinkPanel id={item.id} />}
        {item.type === 'rfc' && <DocPanel id={item.id} />}
        {item.type === 'term' && <TermPanel id={item.id} />}
        {item.type === 'field' && <><h2>{item.title}</h2><p className="mono" style={{ fontSize: 20, color: 'var(--ink)', overflowWrap: 'anywhere' }}>{item.value}</p><p style={{ fontSize: 19 }}>{item.text}</p>{item.rfc && <Rfcs ids={[item.rfc]} />}</>}
      </div>
    </aside>
  );
};
