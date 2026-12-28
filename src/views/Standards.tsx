import React, { useEffect, useMemo, useState } from 'react';
import { useAtlas } from '../ui/context';
import { Icon } from '../ui/bits';
import { ZoomButtons } from '../ui/Stage';
import { usePanZoom, type Box } from '../ui/usePanZoom';
import { AS_OF, BECAME, doc, DOCS, ERAS, LANES, STATUS, usedBy, when, type Doc, type Status } from '../data/standards';

const CW = 196; const DW = 372; const CH = 56; const GAP = 9; const ROWS = 3; const LEFT = 420; const TOP = 70; const YGAP = 26;
const YEARS = Array.from({ length: 11 }, (_, i) => 2016 + i);
const STY: Record<Status, { fill: string; stroke: string; ink: string; dash?: string }> = {
  std: { fill: 'var(--svc-bg)', stroke: 'var(--svc)', ink: 'var(--ink)' }, info: { fill: 'var(--node-bg)', stroke: 'var(--node)', ink: 'var(--ink)' }, exp: { fill: 'var(--bind-bg)', stroke: 'var(--bind)', ink: 'var(--ink)' },
  queue: { fill: 'var(--adj-bg)', stroke: 'var(--adj)', ink: 'var(--ink)' }, draft: { fill: 'var(--panel)', stroke: 'var(--adj)', ink: 'var(--ink)', dash: '7 5' }, ended: { fill: 'var(--panel)', stroke: 'var(--bad)', ink: 'var(--ink-2)', dash: '3 5' }, merged: { fill: 'var(--panel)', stroke: 'var(--ink-3)', ink: 'var(--ink-2)', dash: '3 5' },
};

const related = (id: string): Set<string> => {
  const d = doc(id);
  return new Set([id, ...(d?.updates ?? []), ...(d?.refs ?? []), ...usedBy(id).map((x) => x.id), ...(BECAME[id] ? [BECAME[id]] : []), ...Object.keys(BECAME).filter((k) => BECAME[k] === id)]);
};
const live = (d: Doc) => d.status === 'draft' || d.status === 'queue';
const width = (id: string) => { const d = doc(id); return d && live(d) ? DW : CW; };
const rowsIn = (c: string) => (c === 'next' ? 5 : ROWS);

function layout() {
  const buckets = new Map<string, Doc[]>();
  // Live drafts get their own column after the last year.
  const col = (d: Doc) => (live(d) ? 'next' : d.date.slice(0, 4));
  DOCS.forEach((d) => { const k = `${d.lane}|${col(d)}`; buckets.set(k, [...(buckets.get(k) ?? []), d]); });
  const cols = [...YEARS.map(String), 'next'];
  const x: Record<string, number> = {}; const w: Record<string, number> = {};
  let cx = LEFT;
  for (const c of cols) {
    const n = Math.max(1, ...LANES.map((l) => Math.ceil((buckets.get(`${l.id}|${c}`)?.length ?? 0) / rowsIn(c))));
    x[c] = cx; w[c] = n * ((c === 'next' ? DW : CW) + GAP) + YGAP; cx += w[c];
  }
  const laneY: Record<string, number> = {}; const laneH: Record<string, number> = {};
  let cy = TOP;
  for (const l of LANES) {
    const rows = Math.max(1, ...cols.map((c) => Math.min(rowsIn(c), buckets.get(`${l.id}|${c}`)?.length ?? 0)));
    laneY[l.id] = cy; laneH[l.id] = rows * (CH + GAP) + 17; cy += laneH[l.id];
  }
  const pos: Record<string, [number, number]> = {};
  buckets.forEach((list, k) => {
    const [l, c] = k.split('|');
    list.sort((a, b) => a.date.localeCompare(b.date)).forEach((d, i) => { pos[d.id] = [x[c] + YGAP / 2 + Math.floor(i / rowsIn(c)) * (CW + GAP), laneY[l] + 13 + (i % rowsIn(c)) * (CH + GAP)]; });
  });
  return { pos, x, w, laneY, laneH, W: cx, H: cy, cols };
}
const L = layout();
const FULL: Box = [0, 0, L.W + 190, L.H + 20]; // the margin keeps the zoom buttons off the last column

const curve = (a: string, b: string): string => {
  const [ax, ay] = L.pos[a]; const [bx, by] = L.pos[b];
  const right = ax >= bx + CW;
  const x1 = right ? ax : ax + CW / 2; const y1 = right ? ay + CH / 2 : ay > by ? ay : ay + CH;
  const x2 = right ? bx + CW : bx + CW / 2; const y2 = right ? by + CH / 2 : ay > by ? by + CH : by;
  const d = right ? Math.max(40, (x1 - x2) * 0.45) : 0;
  return right ? `M${x1} ${y1}C${x1 - d} ${y1} ${x2 + d} ${y2} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`;
};

export const Standards: React.FC<{ focus?: string }> = ({ focus }) => {
  const { open, still, go } = useAtlas();
  const pz = usePanZoom(FULL, still, { min: 0.85, max: 9 });
  const [year, setYear] = useState(2026);
  const [playing, setPlaying] = useState(false);
  const [hide, setHide] = useState<Status[]>([]);
  const sel = focus && doc(focus) ? focus : undefined;
  const { flyTo } = pz;

  useEffect(() => {
    if (!sel) return;
    setYear(2026);
    const [x, y] = L.pos[sel];
    const ratio = FULL[3] / FULL[2];
    if (window.innerWidth < 821) { const w = 620; flyTo([x + CW / 2 - w / 2, y + CH / 2 - (w * ratio) / 2, w, w * ratio]); return; }
    // Frame the document and everything it connects to, leaving room for the details panel.
    const pts = [...related(sel)].filter((i) => L.pos[i]);
    const x0 = Math.min(...pts.map((i) => L.pos[i][0])) - 60; const x1 = Math.max(...pts.map((i) => L.pos[i][0] + width(i))) + 60;
    const y0 = Math.min(...pts.map((i) => L.pos[i][1])) - 90; const y1 = Math.max(...pts.map((i) => L.pos[i][1] + CH)) + 60;
    const w = Math.max(1500, (x1 - x0) / 0.66, (y1 - y0) / ratio); const h = w * ratio;
    flyTo([Math.min(x0, (x0 + x1) / 2 - w * 0.33), (y0 + y1) / 2 - h / 2, w, h]);
  }, [sel, flyTo]);
  useEffect(() => {
    // The whole map is unreadable on a phone, so start on the most recent years.
    if (!focus && window.innerWidth < 821) flyTo([L.x['2024'], 390, 1150, (1150 * FULL[3]) / FULL[2]], 0);
  }, [focus, flyTo]);
  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setTimeout(() => { if (year >= 2026) setPlaying(false); else setYear((y) => y + 1); }, 2600);
    return () => window.clearTimeout(id);
  }, [playing, year]);

  const vis = useMemo(() => new Set(DOCS.filter((d) => !hide.includes(d.status) && (live(d) ? year >= 2026 : +d.date.slice(0, 4) <= year)).map((d) => d.id)), [year, hide]);
  const near = useMemo(() => (sel ? related(sel) : null), [sel]);
  const era = ERAS.filter((e) => e.year <= year).pop() ?? ERAS[0];
  const scale = pz.zoom;
  const pick = (id: string) => { go(`standards/${id}`); open({ type: 'rfc', id }); };
  const links = useMemo(() => DOCS.flatMap((d) => [...new Set([...d.updates, ...d.refs])].filter((r) => L.pos[r]).map((r) => ({ a: d.id, b: r, up: d.updates.includes(r) }))), []);
  const count = [...vis].filter((i) => ['std', 'info', 'exp'].includes(doc(i)?.status ?? '')).length;

  return (
    <div className="std-view">
      <div className="std-top">
        <h1>How the standards grew</h1>
        <div className="key">
          {(Object.keys(STATUS) as Status[]).map((s) => <button type="button" key={s} title={STATUS[s].name} aria-pressed={!hide.includes(s)} onClick={() => setHide((h) => (h.includes(s) ? h.filter((x) => x !== s) : [...h, s]))}><i style={{ background: STY[s].fill, borderColor: STY[s].stroke, borderStyle: STY[s].dash ? 'dashed' : 'solid' }} />{STATUS[s].key}</button>)}
        </div>
      </div>
      <div className="std-map">
        <svg ref={pz.ref} viewBox={pz.viewBox} role="group" aria-label="Map of segment routing standards by year and topic" onClick={(e) => { if (e.target === e.currentTarget && !pz.dragged() && sel) go('standards'); }}>
          <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="context-stroke" /></marker></defs>
          {LANES.map((l, i) => (
            <g key={l.id}>
              <rect x="0" y={L.laneY[l.id]} width={L.W} height={L.laneH[l.id]} fill={i % 2 ? 'transparent' : 'var(--sunk)'} />
              <text x="18" y={L.laneY[l.id] + 48} fontSize={scale < 1.25 ? 42 : 27} fontWeight="700" fill="var(--ink)">{l.name}</text>
              {scale > 1.4 && <text x="18" y={L.laneY[l.id] + 76} fontSize="18" fill="var(--ink-2)">{l.q}</text>}
            </g>
          ))}
          {L.cols.map((c) => (
            <g key={c} opacity={c !== 'next' && +c > year ? 0.3 : 1}>
              <line x1={L.x[c]} x2={L.x[c]} y1="0" y2={L.H} stroke="var(--line)" strokeWidth="2" />
              <text x={L.x[c] + 14} y="46" fontSize="38" fontWeight="700" fill={c === 'next' ? 'var(--adj)' : 'var(--ink)'}>{c === 'next' ? 'Not yet an RFC' : c}</text>
            </g>
          ))}
          {links.filter((l) => vis.has(l.a) && vis.has(l.b) && (sel ? l.a === sel || l.b === sel : l.up)).map((l) => (
            <path key={`${l.a}-${l.b}`} d={curve(l.a, l.b)} fill="none" stroke={!sel ? 'var(--ink-3)' : l.a === sel ? 'var(--node)' : 'var(--adj)'} strokeWidth={l.up ? 5 : 3} strokeDasharray={l.up ? undefined : '9 6'} markerEnd="url(#arr)" />
          ))}
          {Object.entries(BECAME).filter(([a, b]) => vis.has(a) && vis.has(b) && (!sel || sel === a || sel === b)).map(([a, b]) => <path key={a} d={curve(b, a)} fill="none" stroke="var(--bind)" strokeWidth="5" markerStart="url(#arr)" />)}
          {DOCS.map((d) => {
            const [x, y] = L.pos[d.id]; const s = STY[d.status];
            const on = vis.has(d.id);
            const op = !on ? 0 : near && !near.has(d.id) ? 0.2 : 1;
            const rfc = d.label.startsWith('RFC');
            const w = width(d.id); const far = scale < 1.25;
            return (
              <g key={d.id} className="doc" transform={`translate(${x} ${y})`} opacity={op} style={{ transition: 'opacity .5s', pointerEvents: on ? undefined : 'none' }} role="button" tabIndex={on ? 0 : -1} aria-label={`${d.label}: ${d.short}, ${when(d.date)}`}
                onClick={(e) => { e.stopPropagation(); if (!pz.dragged()) pick(d.id); }} onKeyDown={(e) => { if (e.key === 'Enter') pick(d.id); }}>
                <rect width={w} height={CH} rx="9" fill={sel === d.id ? 'var(--mark)' : s.fill} stroke={sel === d.id ? 'var(--ink)' : s.stroke} strokeWidth="2.5" strokeDasharray={s.dash} />
                {far ? <text x={w / 2} y="39" textAnchor="middle" fontSize={rfc ? 34 : live(d) ? 30 : 26} fontWeight="700" fill={sel === d.id ? 'var(--mark-ink)' : s.ink}>{rfc ? d.id : d.short}</text> : (
                  <>
                    <text x="12" y="23" fontSize={rfc ? 17 : 15.5} fontWeight="700" fill={sel === d.id ? 'var(--mark-ink)' : s.ink}>{rfc ? d.label : d.short}</text>
                    <text x="12" y="43" fontSize="14.5" fill={sel === d.id ? 'var(--mark-ink)' : 'var(--ink-2)'}>{rfc ? d.short : `${d.wg}, ${when(d.date)}`}</text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
        {sel && <button type="button" className="btn std-clear" onClick={() => { go('standards'); pz.home(); }}>Clear selection</button>}
        <ZoomButtons onIn={() => pz.zoomBy(1.7)} onOut={() => pz.zoomBy(1 / 1.7)} onFit={pz.home} />
      </div>
      <div className="std-foot">
        <button type="button" className="btn solid" onClick={() => { if (playing) { setPlaying(false); return; } if (sel) { go('standards'); } pz.home(); setYear(2016); setPlaying(true); }}><Icon n={playing ? 'pause' : 'play'} />{playing ? 'Pause' : 'Play history'}</button>
        <div><input id="std-year" type="range" min={2016} max={2026} value={year} aria-label="Year" onChange={(e) => { setPlaying(false); setYear(+e.target.value); }} /><div className="years" aria-hidden="true"><span>2016</span><span>2021</span><span>2026</span></div></div>
        <p>{sel ? <><b>{doc(sel)?.label}.</b> <span className="tag-node">Blue arrows</span> lead to what it builds on. <span className="tag-adj">Orange arrows</span> come from documents that use it. <span className="tag-bind">Violet</span> links an early proposal to the RFC it became.</> : <><b>{year}: {era.head}.</b> {era.text} <span style={{ color: 'var(--ink-3)' }}>{count} RFCs shown. IETF records as of {AS_OF}.</span></>}</p>
      </div>
    </div>
  );
};
