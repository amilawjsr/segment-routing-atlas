import React, { useEffect, useState } from 'react';
import { overhead, type Encoding } from '../net/sim';
import { useAtlas } from './context';
import { Pill } from './NetMap';

const Pad: React.FC<{ children: React.ReactNode; foot?: React.ReactNode }> = ({ children, foot }) => (
  <div className="stage"><div className="stage-map">{children}</div>{foot && <div className="now-bar">{foot}</div>}</div>
);

/* ---- full mesh of tunnels ---- */
export const MeshScene: React.FC = () => {
  const [n, setN] = useState(8);
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * 210, Math.sin(a) * 210]; });
  return (
    <Pad foot={(
      <>
        <label className="slide" htmlFor="mesh-n"><b>{n} routers</b><input id="mesh-n" type="range" min={3} max={30} value={n} onChange={(e) => setN(+e.target.value)} /></label>
        <div className="chips" style={{ gap: 30 }}>
          <div><b style={{ fontSize: 30, color: 'var(--bad)' }}>{n * (n - 1)}</b><br />one-way tunnels to signal and refresh</div>
          <div><b style={{ fontSize: 30, color: 'var(--node)' }}>{n}</b><br />node SIDs with segment routing</div>
        </div>
      </>
    )}>
      <svg viewBox="-300 -245 600 490" role="img" aria-label={`${n} routers need ${n * (n - 1)} tunnels`}>
        {pts.flatMap((a, i) => pts.slice(i + 1).map((b, j) => <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--bad)" strokeWidth={n > 16 ? 1 : 1.8} opacity={n > 16 ? 0.4 : 0.6} />))}
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={n > 18 ? 11 : 17} fill="var(--router)" stroke="var(--router-edge)" strokeWidth="3" />)}
      </svg>
    </Pad>
  );
};

/* ---- header size ---- */
export const ENCODINGS: { id: Encoding; name: string; sub: string }[] = [
  { id: 'mpls', name: 'SR-MPLS', sub: '4 bytes per label' },
  { id: 'next', name: 'uSID', sub: 'NEXT-CSID, 16-bit IDs' },
  { id: 'replace', name: 'G-SRv6 style', sub: 'REPLACE-CSID, 32-bit IDs' },
  { id: 'srh', name: 'Classic SRv6', sub: 'full 16-byte SIDs' },
];
const split = (e: Encoding, n: number): [number, string][] => {
  const t = overhead(e, n);
  if (e === 'mpls') return [[t - 4, 'var(--node)'], [4, 'var(--svc)']];
  return t > 40 ? [[40, 'var(--ink-3)'], [8, 'var(--bind)'], [t - 48, 'var(--node)']] : [[40, 'var(--ink-3)']];
};
export const BytesChart: React.FC = () => {
  const [n, setN] = useState(4);
  const max = overhead('srh', 12);
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <label className="slide" htmlFor="bytes-n"><b>{n} {n === 1 ? 'stop' : 'stops'}, plus the VPN</b><input id="bytes-n" type="range" min={1} max={12} value={n} onChange={(e) => setN(+e.target.value)} /></label>
      <div>
        {ENCODINGS.map((e) => (
          <div className="bar-row" key={e.id}>
            <span><b>{e.name}</b><small>{e.sub}</small></span>
            <div className="bar" role="img" aria-label={`${overhead(e.id, n)} bytes`}>
              {split(e.id, n).map(([w, c], i) => <i key={i} style={{ width: `${(w / max) * 84}%`, background: c, transition: 'width .35s' }} />)}
              <b>{overhead(e.id, n)} B</b>
            </div>
          </div>
        ))}
      </div>
      <div className="key">
        {([['var(--ink-3)', 'outer IPv6 header'], ['var(--bind)', 'routing header, fixed part'], ['var(--node)', 'path instructions'], ['var(--svc)', 'VPN label']] as const).map(([c, t]) => <span key={t} style={{ display: 'inline-flex', gap: 7, alignItems: 'center' }}><i style={{ background: c, borderColor: c }} />{t}</span>)}
      </div>
      <p style={{ fontSize: 15, color: 'var(--ink-3)' }}>Bytes added per packet. SRv6 rows use reduced encapsulation, with a 32-bit block for uSID and 48-bit for REPLACE. The IPv6 rows include the whole outer header; MPLS needs none.</p>
    </div>
  );
};
export const BytesScene: React.FC = () => <div className="stage" style={{ alignItems: 'safe center', overflow: 'auto' }}><div style={{ padding: 'clamp(16px,4vw,56px)', maxWidth: 940, width: '100%' }}><BytesChart /></div></div>;

/* ---- AI fabric ---- */
export const ClosScene: React.FC = () => {
  const { still } = useAtlas();
  const [down, setDown] = useState<number[]>([]);
  const [t, setT] = useState(0);
  useEffect(() => { if (still) return undefined; const id = window.setInterval(() => setT((x) => x + 1), 1100); return () => window.clearInterval(id); }, [still]);
  const S = [150, 383, 617, 850]; const L = [150, 383, 617, 850];
  const up = S.map((_, i) => i).filter((i) => !down.includes(i));
  const src = 0; const dst = 3;
  const stage = t % 5;
  const at = (sp: number): [number, number] => ([[L[src], 520], [L[src], 370], [S[sp], 140], [L[dst], 370], [L[dst], 520]] as [number, number][])[stage];
  return (
    <Pad foot={<p style={{ minHeight: 52 }}><b>{up.length ? `${up.length} of 4 paths in use.` : 'No path left.'}</b> {down.length ? 'The network card simply stops writing the dead spine into its packets. No switch had to recompute for this flow.' : 'Each packet carries its own list: spine, then leaf, then GPU. Click a spine to break it.'}</p>}>
      <svg viewBox="0 20 1000 590" role="group" aria-label="Two-tier AI fabric">
        {S.map((sx, i) => L.map((lx, j) => { const hot = !down.includes(i) && (j === src || j === dst); return <line key={`${i}${j}`} x1={sx} y1="140" x2={lx} y2="370" stroke={hot ? 'var(--node)' : 'var(--road)'} strokeWidth={hot ? 7 : 4} opacity={down.includes(i) ? 0.25 : 1} />; }))}
        {L.map((x) => <line key={x} x1={x} y1="370" x2={x} y2="520" stroke="var(--road)" strokeWidth="10" />)}
        {S.map((x, i) => (
          <g key={i} transform={`translate(${x} 140)`} role="button" tabIndex={0} aria-label={`Spine ${i + 1}, ${down.includes(i) ? 'broken' : 'working'}`} style={{ cursor: 'pointer' }}
            onClick={() => setDown((d) => (d.includes(i) ? d.filter((y) => y !== i) : [...d, i]))} onKeyDown={(e) => { if (e.key === 'Enter') setDown((d) => (d.includes(i) ? d.filter((y) => y !== i) : [...d, i])); }}>
            <rect x="-72" y="-28" width="144" height="56" rx="12" fill={down.includes(i) ? 'var(--bad-bg)' : 'var(--router)'} stroke={down.includes(i) ? 'var(--bad)' : 'var(--router-edge)'} strokeWidth="3" />
            <text textAnchor="middle" dy=".35em" fontSize="21" fontWeight="650" fill={down.includes(i) ? 'var(--bad)' : 'var(--ink)'}>{down.includes(i) ? 'broken' : `Spine ${i + 1}`}</text>
          </g>
        ))}
        {L.map((x, i) => (
          <g key={i}>
            <rect x={x - 66} y="343" width="132" height="54" rx="12" fill="var(--router)" stroke="var(--router-edge)" strokeWidth="3" /><text x={x} y="377" textAnchor="middle" fontSize="20" fontWeight="650" fill="var(--ink)">Leaf {i + 1}</text>
            <rect x={x - 62} y="492" width="124" height="62" rx="8" fill={i === src || i === dst ? 'var(--ink)' : 'var(--sunk)'} stroke="var(--ink)" strokeWidth="2.5" />
            <text x={x} y="530" textAnchor="middle" fontSize="20" fontWeight="650" fill={i === src || i === dst ? 'var(--ground)' : 'var(--ink-2)'}>GPU {i + 1}</text>
          </g>
        ))}
        {up.map((sp, k) => {
          const [x, y] = at(sp); const spread = stage === 2 ? 0 : (k - (up.length - 1) / 2) * 27;
          return <g key={sp} className={`pkt${stage === 0 || still ? ' jump' : ''}`} style={{ transform: `translate(${x + spread}px, ${y - 46}px)` }}><rect x="-12" y="-12" width="24" height="24" rx="5" fill="var(--mark)" stroke="var(--ink)" strokeWidth="2.4" /><text textAnchor="middle" dy=".36em" fontSize="16" fontWeight="700" fill="var(--mark-ink)">{sp + 1}</text></g>;
        })}
        <Pill x={L[src] + 10} y={588} text="writes the path" tone="node" size={19} />
        <Pill x={L[dst] - 10} y={588} text="puts packets in order" tone="svc" size={19} />
      </svg>
    </Pad>
  );
};

/* ---- mobile ---- */
export const MobileScene: React.FC = () => {
  const { still } = useAtlas();
  const [direct, setDirect] = useState(false);
  const route = direct ? '190,330 360,330 530,470' : '190,330 360,330 560,200 800,200 560,206 360,336 530,470';
  const box = (x: number, y: number, t: string, s: string, ink?: boolean) => (
    <g transform={`translate(${x} ${y})`}><rect x="-76" y="-36" width="152" height="72" rx="12" fill={ink ? 'var(--ink)' : 'var(--router)'} stroke="var(--router-edge)" strokeWidth="3" /><text textAnchor="middle" y="-3" fontSize="19" fontWeight="650" fill={ink ? 'var(--ground)' : 'var(--ink)'}>{t}</text><text textAnchor="middle" y="20" fontSize="16" fill={ink ? 'var(--ground)' : 'var(--ink-2)'}>{s}</text></g>
  );
  return (
    <Pad foot={<div className="op"><div className="seg"><button type="button" aria-pressed={!direct} onClick={() => setDirect(false)}>Central gateway</button><button type="button" aria-pressed={direct} onClick={() => setDirect(true)}>Direct route</button></div><span>{direct ? 'The router knows which session belongs to which radio, so it sends traffic straight to the nearby server.' : 'Traffic goes in a GTP-U tunnel to the central gateway and comes all the way back.'}</span></div>}>
      <svg viewBox="0 70 1000 510" role="img" aria-label="Mobile user plane, two routes">
        {[[60, 330, 190, 330], [190, 330, 360, 330], [360, 330, 560, 200], [560, 200, 800, 200], [360, 330, 530, 470]].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="var(--road)" strokeWidth="13" strokeLinecap="round" strokeDasharray={i ? undefined : '2 17'} />)}
        <polyline points={route} fill="none" stroke={direct ? 'var(--svc)' : 'var(--bad)'} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" /><polyline points={route} fill="none" stroke="var(--panel)" strokeWidth="4" className={still ? undefined : 'flow'} />
        <g transform="translate(60 330)"><rect x="-22" y="-38" width="44" height="76" rx="9" fill="var(--panel)" stroke="var(--ink)" strokeWidth="3.5" /><path d="M-7 28H7" stroke="var(--ink)" strokeWidth="3" /><text textAnchor="middle" y="66" fontSize="19" fontWeight="600" fill="var(--ink-2)">Phone</text></g>
        {box(190, 330, 'Radio site', 'gNodeB')}{box(390, 330, 'Router', direct ? 'knows sessions' : 'forwards only', direct)}{box(590, 200, 'Core router', 'transit')}{box(840, 200, 'Gateway', 'central UPF')}{box(560, 480, 'Nearby server', 'edge site')}
      </svg>
    </Pad>
  );
};

/* ---- packet over optical ---- */
export const LayersScene: React.FC = () => {
  const { still } = useAtlas();
  const [opt, setOpt] = useState(true);
  const X = [140, 380, 620, 860]; const T = 190; const B = 430;
  const route = opt ? `${X[0]},${T} ${X[0]},${B} ${X[3]},${B} ${X[3]},${T}` : X.map((x) => `${x},${T}`).join(' ');
  return (
    <Pad foot={<div className="op"><div className="seg"><button type="button" aria-pressed={!opt} onClick={() => setOpt(false)}>Hop by hop</button><button type="button" aria-pressed={opt} onClick={() => setOpt(true)}>Optical shortcut</button></div><span>{opt ? 'One segment drops the packet onto a wavelength that skips the routers in between.' : 'Each router on the way receives, looks up and sends the packet again.'}</span></div>}>
      <svg viewBox="0 60 1000 500" role="img" aria-label="Packet layer over optical layer">
        <path d="M70 240h860l40-100H110z" fill="var(--node-bg)" /><path d="M70 480h860l40-100H110z" fill="var(--bind-bg)" />
        <text x="118" y="128" fontSize="20" fontWeight="650" fill="var(--node)">Packet layer: routers</text><text x="118" y="516" fontSize="20" fontWeight="650" fill="var(--bind)">Optical layer: fibre and switches</text>
        <line x1={X[0]} x2={X[3]} y1={T} y2={T} stroke="var(--road)" strokeWidth="11" /><line x1={X[0]} x2={X[3]} y1={B} y2={B} stroke="var(--road)" strokeWidth="11" />
        {X.map((x) => <line key={x} x1={x} x2={x} y1={T} y2={B} stroke="var(--ink-3)" strokeWidth="2" strokeDasharray="5 8" />)}
        <polyline points={route} fill="none" stroke={opt ? 'var(--bind)' : 'var(--node)'} strokeWidth="9" strokeLinejoin="round" /><polyline points={route} fill="none" stroke="var(--panel)" strokeWidth="4" className={still ? undefined : 'flow'} />
        {X.map((x, i) => <g key={x}><circle cx={x} cy={T} r="30" fill="var(--router)" stroke="var(--router-edge)" strokeWidth="3" /><text x={x} y={T + 8} textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--ink)">{'ABCD'[i]}</text><path d={`M${x} ${B - 24}l24 24-24 24-24-24z`} fill="var(--router)" stroke="var(--router-edge)" strokeWidth="3" /></g>)}
      </svg>
    </Pad>
  );
};
