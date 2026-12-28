import React from 'react';
import { BytesChart } from '../ui/scenes';
import { Rfcs, T } from '../ui/bits';
import { Pill } from '../ui/NetMap';
import { AS_OF } from '../data/standards';
import { EVIDENCE, VENDORS } from '../data/evidence';

const Svg: React.FC<{ children: React.ReactNode; label: string }> = ({ children, label }) => <div className="fig"><svg viewBox="0 0 420 210" role="img" aria-label={label}>{children}</svg></div>;
const Cell: React.FC<{ x: number; y: number; t: string; c?: string; on?: boolean; w?: number }> = ({ x, y, t, c = 'node', on, w = 62 }) => (
  <g transform={`translate(${x} ${y})`}><rect width={w} height="36" rx="6" fill={on ? 'var(--mark)' : t === '0' || c === 'block' ? 'var(--sunk)' : `var(--${c}-bg)`} stroke={on ? 'var(--ink)' : 'var(--line)'} strokeWidth="2" /><text className="mono" x={w / 2} y="24" textAnchor="middle" fontSize="16" fontWeight="600" fill={on ? 'var(--mark-ink)' : t === '0' || c === 'block' ? 'var(--ink-3)' : `var(--${c})`}>{t}</text></g>
);
const Lbl: React.FC<{ x: number; y: number; t: string; a?: 'start' | 'middle' | 'end' }> = ({ x, y, t, a = 'start' }) => <text x={x} y={y} fontSize="16" fontWeight="600" fill="var(--ink-2)" textAnchor={a}>{t}</text>;
const Arrow: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;
const Dot: React.FC<{ x: number; y: number; on?: boolean }> = ({ x, y, on }) => <circle cx={x} cy={y} r="15" fill={on ? 'var(--mark)' : 'var(--router)'} stroke="var(--router-edge)" strokeWidth="2.5" />;

const shift = <Svg label="Shift: the address slides left">
  <Lbl x={14} y={30} t="address before" />{['block', '5', '8', 'e004', '0', '0'].map((t, i) => <Cell key={i} x={14 + i * 66} y={42} t={t} c={i ? 'node' : 'block'} on={i === 1} />)}
  <Arrow d="M180 92 114 128M128 112l-14 16 21 1M246 92 180 128M194 112l-14 16 21 1" />
  <Lbl x={14} y={204} t="address after: slid left by one" />{['block', '8', 'e004', '0', '0', '0'].map((t, i) => <Cell key={i} x={14 + i * 66} y={142} t={t} c={i ? 'node' : 'block'} on={i === 1 || i === 2} />)}
</Svg>;
const replace = <Svg label="Replace: the next ID is copied in from a list">
  <Lbl x={14} y={30} t="address" />{['block', '5', '0', 'index 0'].map((t, i) => <Cell key={i} x={14 + i * 100} y={42} w={94} t={t} c={i === 3 ? 'bind' : i ? 'node' : 'block'} on={i === 1} />)}
  <Lbl x={14} y={204} t="packed list in the routing header" />{['0', '0', '0', '8:e004'].map((t, i) => <Cell key={i} x={14 + i * 100} y={142} w={94} t={t} on={i === 3} />)}
  <Arrow d="M350 138C340 104 230 118 172 86M192 82l-20 4 11 17" />
</Svg>;
const wrap = <Svg label="Encapsulation: a new outer header around an untouched packet">
  <Lbl x={210} y={34} t="new outer packet, original untouched" a="middle" /><rect x="30" y="52" width="360" height="104" rx="12" fill="var(--node-bg)" stroke="var(--node)" strokeWidth="3" /><Lbl x={46} y={110} t="IPv6 + SRH" /><rect x="170" y="70" width="200" height="68" rx="8" fill="var(--panel)" stroke="var(--ink)" strokeWidth="2.5" /><Lbl x={270} y={110} t="original packet" a="middle" />
</Svg>;
const insert = <Svg label="Insertion: a header pushed into the middle of someone else's packet">
  <Lbl x={210} y={34} t="original packet, split open" a="middle" /><rect x="30" y="84" width="110" height="68" rx="8" fill="var(--panel)" stroke="var(--ink)" strokeWidth="2.5" /><Lbl x={85} y={124} t="IPv6" a="middle" /><rect x="280" y="84" width="110" height="68" rx="8" fill="var(--panel)" stroke="var(--ink)" strokeWidth="2.5" /><Lbl x={335} y={124} t="data" a="middle" /><rect x="160" y="68" width="100" height="100" rx="8" fill="var(--bad-bg)" stroke="var(--bad)" strokeWidth="3" strokeDasharray="7 5" /><Lbl x={210} y={124} t="SRH" a="middle" />
</Svg>;
const srhList = <Svg label="Segment Routing Header: full addresses, ready to copy">
  <Lbl x={14} y={30} t="header carries full addresses" />{['5f00:0:5:1::', '5f00:0:7:1::', '5f00:0:8:e004::'].map((t, i) => <Cell key={t} x={14} y={42 + i * 42} w={392} t={t} on={i === 0} />)}<Lbl x={14} y={196} t="copy one into the destination, done" />
</Svg>;
const crh = <Svg label="Compact routing header: short numbers looked up in a local table">
  <Lbl x={14} y={30} t="header carries small numbers" />{['7', '3', '9'].map((t, i) => <Cell key={t} x={14 + i * 70} y={42} t={t} on={i === 0} />)}
  <Arrow d="M45 84v34M37 108l8 10 8-10" /><Lbl x={14} y={150} t="each router maps them to addresses" /><rect x="14" y="162" width="392" height="36" rx="6" fill="var(--mark)" stroke="var(--ink)" strokeWidth="2" /><text className="mono" x="30" y="186" fontSize="16" fontWeight="600" fill="var(--mark-ink)">7 = 2001:db8::5, how to get there</text>
</Svg>;
const v6plane = <Svg label="One IPv6 plane from host to edge">
  <line x1="40" x2="380" y1="100" y2="100" stroke="var(--svc)" strokeWidth="14" strokeLinecap="round" />{[40, 125, 210, 295, 380].map((x) => <Dot key={x} x={x} y={100} />)}<Lbl x={40} y={148} t="host" a="middle" /><Lbl x={210} y={148} t="IPv6 everywhere" a="middle" /><Lbl x={380} y={148} t="edge" a="middle" />
</Svg>;
const mna = <Svg label="MPLS label stack with action entries">
  {[['forwarding label', 'node'], ['action marker', 'bind'], ['action + data', 'bind'], ['service label', 'svc']].map(([t, c], i) => <g key={t}><rect x="90" y={18 + i * 44} width="240" height="38" rx="7" fill={`var(--${c}-bg)`} stroke={`var(--${c})`} strokeWidth="2.5" /><text x="210" y={43 + i * 44} textAnchor="middle" fontSize="17" fontWeight="600" fill={`var(--${c})`}>{t}</text></g>)}
</Svg>;
const algo = <Svg label="Routers compute two topologies themselves">
  {[[40, 105], [150, 45], [150, 165], [270, 45], [270, 165], [380, 105]].map((_, i, a) => <g key={i}>{i === 0 && <><polyline points={[0, 1, 3, 5].map((k) => a[k].join()).join(' ')} fill="none" stroke="var(--node)" strokeWidth="9" /><polyline points={[0, 2, 4, 5].map((k) => a[k].join()).join(' ')} fill="none" stroke="var(--svc)" strokeWidth="9" /></>}</g>)}
  {[[40, 105], [150, 45], [150, 165], [270, 45], [270, 165], [380, 105]].map(([x, y]) => <Dot key={`${x}${y}`} x={x} y={y} on />)}<Lbl x={210} y={110} t="all routers compute" a="middle" />
</Svg>;
const ctl = <Svg label="A controller computes and tells only the headend">
  <Pill x={70} y={40} text="controller" tone="ink" size={17} on /><Arrow d="M60 60 44 112M40 98l4 15 11-10" />
  <line x1="40" x2="380" y1="135" y2="135" stroke="var(--road)" strokeWidth="9" />{[40, 125, 210, 295, 380].map((x, i) => <Dot key={x} x={x} y={135} on={!i} />)}<Lbl x={230} y={184} t="only the first router is told" a="middle" />
</Svg>;

const Vs: React.FC<{ title: string; a: [string, React.ReactNode, React.ReactNode]; b: [string, React.ReactNode, React.ReactNode]; verdict: string; why: string; rfc: string[] }> = ({ title, a, b, verdict, why, rfc }) => (
  <article><h3 style={{ marginBottom: 12, fontSize: 24 }}>{title}</h3>
    <div className="vs">{[a, b].map(([n, f, t]) => <div key={n}><h3>{n}</h3>{f}<p>{t}</p></div>)}<div className="verdict">{verdict} <span>{why}</span></div></div>
    <div style={{ marginTop: 12 }}><Rfcs ids={rfc} /></div>
  </article>
);

export const Industry: React.FC = () => (
  <div className="page"><div className="wrap">
    <h1>Where the industry stands</h1>
    <p className="lede">The architecture is settled. What people still argue about is how to write the instructions down, and who should compute the path. As of {AS_OF}.</p>

    <section className="sect" style={{ marginTop: 40 }}>
      <div className="three">
        <div style={{ '--c': 'var(--svc)' } as React.CSSProperties}><h3>Settled</h3><p>The architecture, SR-MPLS, the SRv6 header and instructions, compression, and fast reroute are all published RFCs.</p><div style={{ marginTop: 12 }}><Rfcs ids={['8402', '8660', '8986', '9800', '9855']} /></div></div>
        <div style={{ '--c': 'var(--adj)' } as React.CSSProperties}><h3>Moving</h3><p>Security and circuit-style paths are approved and close to publication. Guidance on addressing, migration and AI clusters is still being written.</p><div style={{ marginTop: 12 }}><Rfcs ids={['sec', 'cs', 'addr', 'dep', 'ai']} /></div></div>
        <div style={{ '--c': 'var(--bad)' } as React.CSSProperties}><h3>Still contested</h3><p>Two compression styles exist side by side, and MPLS is gaining its own programmable actions instead of giving way.</p><div style={{ marginTop: 12 }}><Rfcs ids={['9800', '9994', 'psd']} /></div></div>
      </div>
    </section>

    <section className="sect"><h2>Same path, four sizes</h2><p>Header size decides how much a link wastes and whether older chips can read deep enough. Drag to compare.</p><div className="sect-body"><BytesChart /></div></section>

    <section className="sect"><h2>Five disagreements, drawn</h2>
      <div className="sect-body debates">
        <Vs title="How should SRv6 be compressed?" rfc={['9800', 'usid', 'gsrv6']}
          a={['Shift (NEXT-CSID, uSID)', shift, <>IDs sit in the address and slide left. A short path needs no routing header at all.</>]}
          b={['Replace (REPLACE-CSID, G-SRv6)', replace, <>IDs sit packed in the routing header. The router copies in one at a time and tracks its place with an index.</>]}
          verdict="Both were standardised in one RFC." why="Two proposals merged into RFC 9800 as two flavours. The chart below shows who built which." />
        <Vs title="May a router add a header mid-path?" rfc={['ins', '8754', '8986']}
          a={['Wrap the packet', wrap, <>The original stays untouched inside a new IPv6 packet. It costs 40 more bytes and fits the IPv6 rules.</>]}
          b={['Insert into the packet', insert, <>Saves the outer header, but changes a packet the router did not create. If something breaks, the sender gets confusing errors.</>]}
          verdict="Wrapping is the standard." why="The draft that described insertion expired in 2021 without becoming an RFC." />
        <Vs title="Full addresses, or short numbers?" rfc={['8754', '9631', 'srm6']}
          a={['Segment Routing Header', srhList, <>Entries are complete addresses. Routers need no extra table, but the header is long.</>]}
          b={['Compact Routing Header', crh, <>Entries are short numbers. The header is small, but every router needs a table to translate them.</>]}
          verdict="The Segment Routing Header is the standard." why="The compact header was published as an experiment in RFC 9631. Compression then closed much of the size gap." />
        <Vs title="Move to IPv6, or modernise MPLS?" rfc={['iw', '9789', '9994']}
          a={['SRv6 end to end', v6plane, <>One protocol from host to edge, plain IPv6 routers in between, and route summaries across domains.</>]}
          b={['SR-MPLS plus network actions', mna, <>Keep the installed label hardware and smaller headers. Add actions inside the label stack.</>]}
          verdict="Both continue." why="A working group draft defines how to join SRv6 and MPLS domains, because many networks will run both for years." />
        <Vs title="Who computes the path?" rfc={['9350', '9256', '8664']}
          a={['The routers (Flex-Algo)', algo, <>Every router computes each topology. One segment is enough, and nothing central can fail.</>]}
          b={['A controller (SR Policy)', ctl, <>One server sees demand and bandwidth across domains and places each path precisely.</>]}
          verdict="Use both." why="Flexible algorithms suit simple, network-wide goals. Controllers suit bandwidth planning and paths across domains." />
      </div>
    </section>

    <section className="sect"><h2>Who built which compression style</h2><p>Reported by the makers themselves in the RFC 9800 draft, between January 2023 and February 2024, so products may have moved on. Three makers of the replace style also joined a 2024 lab test of the shift style.</p>
      <div className="sect-body evid"><table className="tbl grid"><thead><tr><th>Maker</th><th>Shift (uSID)</th><th>Replace (G-SRv6)</th><th>In the 2024 shift test</th></tr></thead>
        {VENDORS.map((v) => <tbody key={v.group}><tr><th colSpan={4} scope="rowgroup">{v.group}</th></tr>{v.rows.map((r) => <tr key={r.n}><td><b>{r.n}</b></td><td>{r.shift && <span className={`pill ${r.shift === 'yes' ? 'info' : ''}`}>{r.shift === 'yes' ? 'Yes' : 'In development'}</span>}</td><td>{r.replace && <span className="pill exp">Yes</span>}</td><td>{r.test && <span className="pill std">Took part</span>}</td></tr>)}</tbody>)}
      </table></div>
      <p style={{ marginTop: 14 }}><a href="https://datatracker.ietf.org/doc/html/draft-ietf-spring-srv6-srh-compression-22#section-10" target="_blank" rel="noreferrer">Implementation reports, section 10</a>. Empty means not reported, not unsupported.</p></section>

    <section className="sect"><h2>Who says they run it</h2><p>Public statements only. Most come from the operators or their vendors, not from independent tests, so the last column matters.</p>
      <div className="sect-body evid"><table className="tbl"><thead><tr><th>Who</th><th>What they report</th><th>Type of source</th><th>Source</th></tr></thead><tbody>
        {EVIDENCE.map((e) => <tr key={e.who}><td><b>{e.who}</b></td><td>{e.what}</td><td><span className={`pill ${e.cls}`}>{e.kind}</span></td><td><a href={e.url} target="_blank" rel="noreferrer">{e.src}</a></td></tr>)}
      </tbody></table></div>
    </section>

    <section className="sect"><h2>The risk to plan for</h2><p>A segment list is a set of orders, so outsiders must not be able to send one. Operators filter SID destinations at every edge of the <T k="sr-domain">SR domain</T>. The security document is approved and waiting for its RFC number.</p><div style={{ marginTop: 14 }}><Rfcs ids={['sec', '9602', '8754']} /></div></section>
  </div></div>
);
