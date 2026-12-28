import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtlas } from '../ui/context';
import { Icon, Rfcs, T } from '../ui/bits';
import { HOME, ZoomButtons } from '../ui/Stage';
import { NetMap, type Scene } from '../ui/NetMap';
import { HeaderView } from '../ui/HeaderView';
import { BitsView } from '../ui/BitsView';
import { ENCODINGS } from '../ui/scenes';
import { usePanZoom } from '../ui/usePanZoom';
import { usePlayhead } from '../ui/usePlayhead';
import { NODES, nextHop, pathCost, pathLinks, shortestPath, tiLfa, type Seg } from '../net/topology';
import { locator, nodeLabel, segName, simulate, simulateRepair, type Encoding, type Hop, type Tag } from '../net/sim';

const LEVELS = ['Network', 'Router', 'Packet', 'Bits'];
const PRESETS: { name: string; sub: string; segs: Seg[] }[] = [
  { name: 'Just the destination', sub: 'One segment, normal shortest path', segs: [] },
  { name: 'Scenic route', sub: 'Turn at router 5', segs: [{ t: 'node', n: 5 }] },
  { name: 'Force one link', sub: 'Router 4, then its link to 5', segs: [{ t: 'node', n: 4 }, { t: 'adj', a: 4, b: 5 }] },
  { name: 'Grand tour', sub: 'Seven stops, long enough to need a second container', segs: [6, 3, 4, 5, 2, 7].map((n) => ({ t: 'node', n })) },
];

const TagStack: React.FC<{ tags: Tag[]; empty: string }> = ({ tags, empty }) => (
  <div className="vstack">{tags.length ? tags.map((t) => <span key={t.key} className={`cell ${t.kind}${t.active ? ' on' : ''}`} style={t.done ? { opacity: 0.45, textDecoration: 'line-through' } : undefined}>{t.text}</span>) : <span style={{ color: 'var(--ink-3)' }}>{empty}</span>}</div>
);

const RouterView: React.FC<{ hop: Hop; enc: Encoding }> = ({ hop, enc }) => {
  const others = NODES.filter((n) => n.id !== hop.node && !hop.table.some((r) => r.key === String(nodeLabel(n.id)) || r.key === locator(n.id))).slice(0, 4);
  return (
    <>
      <h2 style={{ fontSize: 30 }}>Inside router {hop.node}</h2>
      <p style={{ marginTop: 6, fontSize: 18, color: 'var(--ink-2)', maxWidth: '66ch' }}>{hop.op.plain}</p>
      <div className="pipe">
        <section><h3>1. Read the front</h3><p style={{ fontSize: 15.5, color: 'var(--ink-2)' }}>Only the marked instruction matters here.</p><TagStack tags={hop.arrive.tags} empty="Plain customer packet, no instructions yet" /></section>
        <section><h3>2. Look it up</h3>
          <table><tbody>
            {hop.table.map((r, i) => <tr className="hit" key={i}><td className="mono">{r.key}</td><td>{r.value}</td></tr>)}
            {others.map((n) => <tr key={n.id}><td className="mono">{enc === 'mpls' ? nodeLabel(n.id) : locator(n.id)}</td><td>send to {nextHop(hop.node, n.id)}</td></tr>)}
          </tbody></table></section>
        <section><h3>3. Act and send</h3><p><b>{hop.op.code}</b></p><TagStack tags={hop.leave.tags} empty="Customer packet, unwrapped" /><p style={{ fontSize: 15.5, color: 'var(--ink-2)' }}>{hop.next ? `Out of the link to router ${hop.next}.` : 'Out to Site B.'}</p></section>
      </div>
      <p style={{ marginTop: 22, maxWidth: '66ch', color: 'var(--ink-2)' }}>{hop.op.detail}</p>
      <div style={{ marginTop: 12 }}><Rfcs ids={hop.op.rfc} /></div>
    </>
  );
};

export const Lab: React.FC = () => {
  const { open, still } = useAtlas();
  const [mode, setMode] = useState<'build' | 'break'>('build');
  const [enc, setEnc] = useState<Encoding>('mpls');
  const [segs, setSegs] = useState<Seg[]>(PRESETS[1].segs);
  const [cut, setCut] = useState('2-4');
  const [showPq, setShowPq] = useState(true);
  const [level, setLevel] = useState(0);
  const pz = usePanZoom(HOME, still);

  const full = useMemo<Seg[]>(() => [...segs, { t: 'node', n: 8 }], [segs]);
  const main = shortestPath(1, 8);
  const used = pathLinks(main).includes(cut);
  const [ca, cb] = cut.split('-').map(Number);
  const src = used ? 1 : ca; const dest = used ? 8 : cb;
  const plr = used ? main[pathLinks(main).indexOf(cut)] : ca;
  const repair = useMemo(() => tiLfa(cut, plr, dest), [cut, plr, dest]);

  const trace = useMemo(() => (mode === 'build' ? simulate(enc, 1, 8, full) : simulateRepair(src, dest, cut, plr)), [mode, enc, full, src, dest, cut, plr]);
  const id = `${mode}${enc}${JSON.stringify(segs)}${cut}`;
  const { head, playing, setPlaying, step, goTo } = usePlayhead(trace.hops.length, id, !still && level === 0, 1);
  const hop = trace.hops[Math.min(head.i, trace.hops.length - 1)];
  const shown = head.phase === 'in' ? hop.arrive : hop.leave;

  const scene: Scene = mode === 'build'
    ? { trace, cost: 'igp', paths: [{ nodes: trace.path, kind: 'node' }] }
    : {
      trace, cost: 'igp', cut, paths: [{ nodes: trace.path, kind: 'bad' }],
      areas: showPq && repair ? [
        { nodes: repair.extP.filter((n) => !repair.q.includes(n)), tone: 'node', label: 'P-space', lx: -500, ly: 0 },
        { nodes: repair.q.filter((n) => !repair.extP.includes(n)), tone: 'svc', label: 'Q-space', lx: -500, ly: 0 },
        { nodes: repair.q.filter((n) => repair.extP.includes(n)), tone: 'mark', label: 'both', lx: -500, ly: 0 },
      ] : undefined,
    };

  const addNode = (n: number) => {
    if (n === 1 || n === 8) { open({ type: 'node', id: n }); return; }
    setSegs((s) => { const l = s[s.length - 1]; return s.length >= 6 || (l?.t === 'node' && l.n === n) ? s : [...s, { t: 'node', n }]; });
  };
  const addLink = (l: string) => {
    if (mode === 'break') { setCut(l); return; }
    const [a, b] = l.split('-').map(Number);
    setSegs((s) => {
      const last = s[s.length - 1];
      const end = !last ? 1 : last.t === 'node' ? last.n : last.b;
      const [x, y] = end === a ? [a, b] : end === b ? [b, a] : pathCost(shortestPath(end, a)) < pathCost(shortestPath(end, b)) ? [a, b] : [b, a];
      const add: Seg[] = end === x ? [{ t: 'adj', a: x, b: y }] : [{ t: 'node', n: x }, { t: 'adj', a: x, b: y }];
      return s.length + add.length > 6 ? s : [...s, ...add];
    });
  };

  return (
    <div className="lab">
      <div className="lab-side">
        <h1>Lab</h1>
        <div className="seg"><button type="button" aria-pressed={mode === 'build'} onClick={() => setMode('build')}>Build a path</button><button type="button" aria-pressed={mode === 'break'} onClick={() => { setMode('break'); setLevel(0); }}>Break a link</button></div>
        {mode === 'build' ? (
          <>
            <div>
              <h2>Route from 1 to 8</h2>
              <p>Click routers and links on the map to add stops.</p>
              <div className="chips" style={{ margin: '12px 0' }}>
                {segs.map((s, i) => <button type="button" key={i} className={`cell ${s.t}`} aria-label={`Remove ${segName(s)}`} onClick={() => setSegs(segs.filter((_, k) => k !== i))}>{segName(s)} ×</button>)}
                <span className="cell node">Node 8</span><span className="cell svc">VPN</span>
              </div>
              <div className="opts">{PRESETS.map((p) => <button type="button" key={p.name} aria-pressed={JSON.stringify(p.segs) === JSON.stringify(segs)} onClick={() => setSegs(p.segs)}><b>{p.name}</b><small>{p.sub}</small></button>)}</div>
            </div>
            <div><h2>Written as</h2>
              <div className="opts enc">{ENCODINGS.map((e) => <button type="button" key={e.id} aria-pressed={enc === e.id} onClick={() => setEnc(e.id)}><b>{e.name}</b><small>{simulate(e.id, 1, 8, full).hops[0].leave.bytes} bytes added</small></button>)}</div>
            </div>
            <dl className="facts"><dt>Path</dt><dd>{trace.path.join(' → ')}</dd><dt>Cost</dt><dd>{pathCost(trace.path)} (shortest is {pathCost(main)})</dd></dl>
          </>
        ) : (
          <>
            <div><h2>Click any link to cut it</h2><p>Router {plr} is next to the break, so it makes the repair. Traffic shown: {src} to {dest}.</p></div>
            <dl className="facts"><dt>Cut</dt><dd>{cut.replace('-', '–')}</dd><dt>Sent to</dt><dd>router {repair?.firstHop}</dd><dt>Repair</dt><dd>{repair?.segs.length ? repair.segs.map((s) => segName(s)).join(', ') : 'no extra segment needed'}</dd><dt>New path</dt><dd>{trace.path.join(' → ')}</dd></dl>
            <label style={{ display: 'flex', gap: 10, minHeight: 44, alignItems: 'center' }} htmlFor="pq"><input id="pq" type="checkbox" checked={showPq} onChange={(e) => setShowPq(e.target.checked)} style={{ width: 22, height: 22 }} />Show how the target is found</label>
            {showPq && <div style={{ display: 'grid', gap: 8 }}><p><b className="tag-node">Blue</b>: router {repair?.firstHop} can reach it without the broken link.</p><p><b className="tag-svc">Green</b>: it can reach router {dest} without the broken link.</p><p><b style={{ background: 'var(--mark)', color: 'var(--mark-ink)', padding: '0 5px', borderRadius: 4 }}>Yellow</b>: both are true. Aim for one of these.</p></div>}
            <p><T k="ti-lfa">What is TI-LFA?</T></p>
          </>
        )}
      </div>
      <div className="stage">
        <div className="stage-map">
          {mode === 'build' && <div className="levels"><div className="seg" role="group" aria-label="Zoom level">{LEVELS.map((l, i) => <button type="button" key={l} aria-pressed={level === i} onClick={() => { setLevel(i); if (i) setPlaying(false); }}>{l}</button>)}</div></div>}
          <svg ref={pz.ref} viewBox={pz.viewBox} role="group" aria-label="Network map" style={{ visibility: level ? 'hidden' : 'visible' }}>
            <NetMap scene={scene} head={head} zoom={pz.zoom} still={still} full={enc !== 'srh' && enc !== 'replace'} onNode={(n) => { if (!pz.dragged()) { if (mode === 'build') addNode(n); else open({ type: 'node', id: n }); } }} onLink={(l) => { if (!pz.dragged()) addLink(l); }} />
          </svg>
          {level === 0 && <ZoomButtons onIn={() => pz.zoomBy(1.6)} onOut={() => pz.zoomBy(1 / 1.6)} onFit={pz.home} />}
          <AnimatePresence mode="wait">
            {level > 0 && (
              <motion.div key={level} className="deep" initial={still ? false : { opacity: 0, scale: 0.86 }} animate={{ opacity: 1, scale: 1 }} exit={still ? undefined : { opacity: 0, scale: 1.12 }} transition={{ duration: 0.24 }}>
                {level === 1 && <RouterView hop={hop} enc={enc} />}
                {level === 2 && <><h2 style={{ fontSize: 30, marginBottom: 14 }}>The packet {hop.next ? `leaving router ${hop.node}` : 'at the exit'}</h2><HeaderView h={hop.leave} big /><p style={{ marginTop: 14, color: 'var(--ink-2)' }}>{hop.leave.bytes} bytes added. Click any field.</p></>}
                {level === 3 && <><h2 style={{ fontSize: 30, marginBottom: 18 }}>Bit by bit, {hop.next ? `leaving router ${hop.node}` : 'at the exit'}</h2><BitsView h={hop.leave} /></>}
              </motion.div>
            )}
          </AnimatePresence>
          {level > 0 && <button type="button" className="mini" onClick={() => setLevel(0)} aria-label="Back to the network"><svg viewBox="0 60 1000 480"><NetMap scene={{ paths: [{ nodes: trace.path, kind: 'node' }] }} zoom={1} still here={hop.node} /></svg></button>}
        </div>
        <div className="now-bar">
          <div className="op">
            <div className="at">{hop.node}</div><div><b>{hop.op.code}</b><span>{hop.op.plain}</span></div>
            <div className="transport">
              <button type="button" className="btn icon" aria-label="Previous router" disabled={head.i === 0} onClick={() => step(-1)}><Icon n="back" /></button>
              <button type="button" className="btn icon" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}><Icon n={playing ? 'pause' : 'play'} /></button>
              <button type="button" className="btn icon" aria-label="Next router" disabled={head.i >= trace.hops.length - 1} onClick={() => step(1)}><Icon n="next" /></button>
            </div>
          </div>
          <div className="seg" role="group" aria-label="Routers on the path" style={{ justifySelf: 'start' }}>{trace.hops.map((h, i) => <button type="button" key={i} aria-pressed={head.i === i} aria-label={`Router ${h.node}`} onClick={() => goTo(i)}>{h.node}</button>)}</div>
          {level < 2 && <HeaderView h={shown} />}
        </div>
      </div>
    </div>
  );
};
