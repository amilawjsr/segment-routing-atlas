import React, { memo, useMemo } from 'react';
import { LINKS, NODES, linkId, nextHop, nodeById, type Metric } from '../net/topology';
import { adjLabel, nodeLabel, type Header, type Kind } from '../net/sim';
import type { Head } from './usePlayhead';
import type { Trace } from '../net/sim';

export interface Scene {
  trace?: Trace;
  paths?: { nodes: number[]; kind: Kind | 'bad' | 'ink' | 'bind'; dashed?: boolean }[];
  /** Arrows showing each router's own choice of next hop. */
  tree?: { dest: number; metric?: Metric; cut?: string };
  cut?: string;
  load?: Record<string, number>;
  cost?: Metric;
  badge?: Record<number, { text: string; tone: Kind | 'bad' | 'ink' }>;
  sids?: boolean;
  adjSids?: string[];
  flood?: { from: number; text: string };
  areas?: { nodes: number[]; tone: Kind | 'bind' | 'mark'; label: string; lx: number; ly: number }[];
  dim?: number[];
  notes?: { x: number; y: number; text: string; tone?: string; to?: [number, number] }[];
}

const COL: Record<string, string> = { node: 'var(--node)', adj: 'var(--adj)', svc: 'var(--svc)', bad: 'var(--bad)', ink: 'var(--ink)', bind: 'var(--bind)', mark: 'var(--mark)' };
const BG: Record<string, string> = { node: 'var(--node-bg)', adj: 'var(--adj-bg)', svc: 'var(--svc-bg)', bad: 'var(--bad-bg)', ink: 'var(--panel)', bind: 'var(--bind-bg)', mark: 'var(--mark)' };
const R = 31;

export const Pill: React.FC<{ x: number; y: number; text: string; tone?: string; size?: number; on?: boolean; mono?: boolean; done?: boolean }> = ({ x, y, text, tone = 'ink', size = 15, on, mono, done }) => {
  const w = text.length * size * (mono ? 0.62 : 0.55) + size * 1.1;
  const h = size * 1.6;
  return (
    <g transform={`translate(${x} ${y})`} opacity={done ? 0.4 : 1}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.28} fill={on ? 'var(--mark)' : BG[tone]} stroke={on ? 'var(--ink)' : COL[tone]} strokeWidth="1.8" />
      <text className={mono ? 'mono' : undefined} textAnchor="middle" dy=".35em" fontSize={size} fontWeight="600" fill={on ? 'var(--mark-ink)' : COL[tone]}>{text}</text>
      {done && <line x1={-w / 2 + 4} x2={w / 2 - 4} stroke={COL[tone]} strokeWidth="2" />}
    </g>
  );
};

/** The parcel, with its instruction tags stacked above it. Top tag = active. */
export const Parcel: React.FC<{ header: Header; full?: boolean; flip?: boolean }> = ({ header, full, flip }) => {
  const all = header.tags;
  // A long list would run off the map, so show the active part, a count, and the last stop.
  const from = Math.max(0, all.findIndex((t) => t.active));
  const rest = all.length - from - 4;
  const tags = all.length <= 5 ? all : rest <= 0 ? all.slice(from) : [...all.slice(from, from + 3), { key: 'more', kind: 'node' as const, text: `+${rest} more`, short: `+${rest} more`, seg: '', active: false }, all[all.length - 1]];
  const S = 17;
  return (
    <g>
      <rect x="-23" y="-13" width="46" height="32" rx="6" fill="var(--shadow)" />
      <rect x="-23" y="-16" width="46" height="32" rx="6" fill="var(--panel)" stroke="var(--ink)" strokeWidth="2.6" />
      <path d="M-22-12 0 4 22-12" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" />
      {tags.map((t, i) => (
        <Pill key={t.key} x={0} y={flip ? 34 + i * (S * 1.6 + 3) : -34 - (tags.length - 1 - i) * (S * 1.6 + 3)} text={full ? t.text : t.short} tone={t.kind} size={S} on={t.active} done={t.done} mono={full} />
      ))}
    </g>
  );
};

const Site: React.FC<{ x: number; label: string }> = ({ x, label }) => (
  <g transform={`translate(${x} 300)`}>
    <path d="M-23 26V-8L0-26 23-8V26z" fill="var(--panel)" stroke="var(--ink-3)" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M-10-2h8v8h-8zM4-2h8v8H4zM-5 26V13H7v13" fill="none" stroke="var(--ink-3)" strokeWidth="2.2" />
    <text textAnchor="middle" y="50" fontSize="17" fontWeight="600" fill="var(--ink-2)">{label}</text>
  </g>
);

/** Shown inside a router once you zoom in far enough to read it. */
const Inside: React.FC<{ id: number }> = memo(({ id }) => (
  <g fontSize="4.1" fill="var(--ink)">
    <text textAnchor="middle" y="-20.5" fontSize="6" fontWeight="700">Router {id}</text>
    <text x="-23" y="-13.5" fontWeight="600" fill="var(--node)">Node SID {nodeLabel(id)}</text>
    <text x="-24" y="-7.5" fontWeight="600">to</text><text x="-14" y="-7.5" fontWeight="600">next</text><text x="4" y="-7.5" fontWeight="600" fill="var(--adj)">my links</text>
    <line x1="-25" x2="25" y1="-5.8" y2="-5.8" stroke="var(--line)" strokeWidth=".5" />
    {NODES.filter((n) => n.id !== id).slice(0, 7).map((n, i) => (
      <g key={n.id} transform={`translate(0 ${-1.2 + i * 4.4})`} className="mono"><text x="-24">{n.id}</text><text x="-14">{nextHop(id, n.id)}</text></g>
    ))}
    {LINKS.filter((l) => l.a === id || l.b === id).map((l, i) => {
      const o = l.a === id ? l.b : l.a;
      return <text key={l.id} x="4" y={-1.2 + i * 4.4} className="mono">{adjLabel(id, o)} →{o}</text>;
    })}
  </g>
));
Inside.displayName = 'Inside';

interface Props {
  scene: Scene; head?: Head; zoom: number; still?: boolean; full?: boolean; here?: number; /** Leave out the two sites, for small thumbnails. */ bare?: boolean;
  onNode?: (n: number) => void; onLink?: (l: string) => void;
}

export const NetMap: React.FC<Props> = ({ scene, head, zoom, still, full, here, bare, onNode, onLink }) => {
  const { trace, paths, tree, cut, load, cost, badge, sids, adjSids, flood, areas, dim, notes } = scene;
  const hot = useMemo(() => {
    const m: Record<string, string> = {};
    paths?.forEach((p) => p.nodes.slice(1).forEach((n, i) => { m[linkId(p.nodes[i], n)] = p.kind; }));
    return m;
  }, [paths]);

  const hop = trace && head ? trace.hops[Math.min(head.i, trace.hops.length - 1)] : undefined;
  const at = hop && head ? (head.phase === 'move' && hop.next ? hop.next : hop.node) : undefined;
  const pos = at ? nodeById(at) : undefined;
  const activeNode = here ?? (head?.phase !== 'move' ? hop?.node : undefined);
  const shown = hop && head ? (head.phase === 'in' ? hop.arrive : hop.leave) : undefined;

  return (
    <g>
      {!bare && <>
      <line x1="30" y1="300" x2="130" y2="300" stroke="var(--road)" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round" />
      <line x1="870" y1="300" x2="970" y2="300" stroke="var(--road)" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round" />
      <Site x={30} label="Site A" /><Site x={970} label="Site B" />
      </>}

      {areas?.map((a) => (
        <g key={a.label}>
          {a.nodes.map((n) => <circle key={n} cx={nodeById(n).x} cy={nodeById(n).y} r="56" fill={BG[a.tone]} stroke={COL[a.tone]} strokeWidth="2.5" strokeDasharray="7 6" />)}
          <text x={a.lx} y={a.ly} textAnchor="middle" fontSize="18" fontWeight="650" fill={a.tone === 'mark' ? 'var(--ink)' : COL[a.tone]}>{a.label}</text>
        </g>
      ))}

      {LINKS.map((l) => {
        const a = nodeById(l.a); const b = nodeById(l.b);
        const k = hot[l.id];
        const v = load?.[l.id];
        const isCut = cut === l.id;
        const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
        const w = v !== undefined ? 8 + v * 20 : 12;
        return (
          <g key={l.id} onClick={() => onLink?.(l.id)} style={{ cursor: onLink ? 'pointer' : undefined }} role={onLink ? 'button' : undefined} tabIndex={onLink ? 0 : undefined}
            aria-label={`Link ${l.a} to ${l.b}`} onKeyDown={(e) => { if (e.key === 'Enter') onLink?.(l.id); }}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth="38" />
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={v !== undefined ? (v > 0.8 ? 'var(--bad)' : v > 0 ? 'var(--svc)' : 'var(--road)') : k ? COL[k] : 'var(--road)'} strokeWidth={w} strokeLinecap="round" opacity={isCut ? 0.25 : 1} style={{ transition: 'stroke-width .6s, stroke .4s' }} />
            {!k && v === undefined && !isCut && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--road-in)" strokeWidth="5" />}
            {isCut && <g transform={`translate(${mx} ${my})`} stroke="var(--bad)" strokeWidth="7" strokeLinecap="round"><path d="M-15-15 15 15M15-15-15 15" /></g>}
          </g>
        );
      })}

      {tree && NODES.filter((n) => n.id !== tree.dest).map((n) => {
        const nh = nextHop(n.id, tree.dest, tree.metric, tree.cut);
        if (!nh) return null;
        const t = nodeById(nh);
        const d = Math.hypot(t.x - n.x, t.y - n.y);
        const ux = (t.x - n.x) / d; const uy = (t.y - n.y) / d;
        const x = n.x + ux * 56; const y = n.y + uy * 56;
        return <path key={n.id} d="M-15-13 13 0-15 13-8 0z" fill="var(--node)" stroke="var(--stage)" strokeWidth="3" paintOrder="stroke" transform={`translate(${x} ${y}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`} />;
      })}

      {paths?.map((p, i) => <polyline key={i} points={p.nodes.map((n) => `${nodeById(n).x},${nodeById(n).y}`).join(' ')} fill="none" stroke="var(--panel)" strokeWidth="4.5" className={still ? undefined : 'flow'} opacity=".9" />)}
      {cost && LINKS.filter((l) => l.id !== cut).map((l) => {
        const a = nodeById(l.a); const b = nodeById(l.b); const w = cost === 'delay' ? 58 : 38;
        return <g key={l.id} transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2})`} pointerEvents="none"><rect x={-w / 2} y="-15" width={w} height="30" rx="8" fill="var(--panel)" stroke="var(--line)" strokeWidth="1.5" /><text textAnchor="middle" dy=".36em" fontSize="19" fontWeight="600" fill="var(--ink)">{l[cost]}{cost === 'delay' ? ' ms' : ''}</text></g>;
      })}
      {flood && <circle className="flood" cx={nodeById(flood.from).x} cy={nodeById(flood.from).y} r="34" fill="none" stroke="var(--node)" strokeWidth="7" />}

      {adjSids?.map((s) => {
        const [a, b] = s.split('>').map(Number);
        const A = nodeById(a); const B = nodeById(b);
        const vertical = A.x === B.x;
        return <Pill key={s} x={A.x + (B.x - A.x) * 0.33 + (vertical ? 74 : 0)} y={A.y + (B.y - A.y) * 0.33 - (vertical ? 0 : 24)} text={`${adjLabel(a, b)} →${b}`} tone="adj" size={16} mono />;
      })}

      {NODES.map((n) => {
        const on = activeNode === n.id;
        const b = badge?.[n.id];
        const low = n.y > 300;
        const inside = zoom > 2.3;
        return (
          <g key={n.id} transform={`translate(${n.x} ${n.y})`} opacity={dim?.includes(n.id) ? 0.35 : 1} onClick={() => onNode?.(n.id)} style={{ cursor: onNode ? 'pointer' : undefined }}
            role={onNode ? 'button' : undefined} tabIndex={onNode ? 0 : undefined} aria-label={`Router ${n.id}`} onKeyDown={(e) => { if (e.key === 'Enter') onNode?.(n.id); }}>
            {on && <circle r={R + 10} fill="var(--mark)" />}
            <circle cy="4" r={R} fill="var(--shadow)" />
            <circle r={R} fill={n.role === 'edge' && !inside ? 'var(--ink)' : 'var(--router)'} stroke="var(--router-edge)" strokeWidth={inside ? 1.2 : 3} />
            {inside ? <Inside id={n.id} /> : <text textAnchor="middle" dy=".35em" fontSize="27" fontWeight="700" fill={n.role === 'edge' ? 'var(--ground)' : 'var(--ink)'}>{n.id}</text>}
            {sids && !b && <Pill x={0} y={low ? 54 : -54} text={String(nodeLabel(n.id))} tone="node" size={17} mono />}
            {b && <Pill x={0} y={low ? 56 : -56} text={b.text} tone={b.tone} size={17} />}
          </g>
        );
      })}

      {notes?.map((n, i) => (
        <g key={i}>
          {n.to && <line x1={n.x} y1={n.y + 8} x2={n.to[0]} y2={n.to[1]} stroke="var(--ink-3)" strokeWidth="2" />}
          {n.text.split('\n').map((t, j) => <text key={j} x={n.x} y={n.y + j * 23} textAnchor="middle" fontSize="19" fontWeight="600" fill={n.tone ? COL[n.tone] : 'var(--ink)'} stroke="var(--stage)" strokeWidth="6" paintOrder="stroke">{t}</text>)}
        </g>
      ))}

      {pos && shown && (
        <g className={`pkt${still || (head?.i === 0 && head.phase !== 'move') ? ' jump' : ''}`} style={{ transform: `translate(${pos.x}px, ${pos.y - 52}px)` }}>
          <Parcel header={shown} full={full} />
        </g>
      )}
    </g>
  );
};
