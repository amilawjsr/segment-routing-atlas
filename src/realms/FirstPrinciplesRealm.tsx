import React, { useMemo, useState } from 'react';
import { PacketFlowCanvas, type FlowLink } from '../components/canvas/PacketFlowCanvas';
import { IconLinkCut, IconTiLfa } from '../components/icons/TelcoIcons';

type Era = 'ip' | 'rsvp' | 'sr';

interface FirstPrinciplesRealmProps {
  isPaused: boolean;
  theme: 'paper' | 'blueprint';
}

const NODES = [
  { id: 'PE1', x: 100, y: 155, role: 'Ingress' },
  { id: 'P1', x: 300, y: 78, role: 'Core' },
  { id: 'P2', x: 300, y: 232, role: 'Core' },
  { id: 'P3', x: 540, y: 78, role: 'Core' },
  { id: 'P4', x: 540, y: 232, role: 'Core' },
  { id: 'PE2', x: 740, y: 155, role: 'Egress' },
];

const ERA_META: Record<Era, { title: string; color: string; rfc: string; coreLabel: (flows: number) => string; failover: string; pathNote: string }> = {
  ip: {
    title: 'Pure IP (SPF)',
    color: '#3B4252',
    rfc: 'RFC 2328 / 1195',
    coreLabel: () => '0 TE State',
    failover: '200–1000ms IGP',
    pathNote: 'Shortest path only · No traffic engineering',
  },
  rsvp: {
    title: 'MPLS LDP / RSVP-TE',
    color: '#B46218',
    rfc: 'RFC 3209 / 5036',
    coreLabel: (f) => `${f * (f - 1)} LSPs`,
    failover: '50ms FRR (Tunnels)',
    pathNote: 'O(N²) mid-point soft state per tunnel',
  },
  sr: {
    title: 'Segment Routing',
    color: '#1B5E9E',
    rfc: 'RFC 8402 / 9855',
    coreLabel: () => '0 Flow State',
    failover: '<50ms TI-LFA',
    pathNote: 'State moved into packet · Loop-free repair SID',
  },
};

const LINKS = [
  { id: 'pe1-p1', a: 0, b: 1, cuttable: true },
  { id: 'pe1-p2', a: 0, b: 2, cuttable: false },
  { id: 'p1-p3', a: 1, b: 3, cuttable: true },
  { id: 'p2-p4', a: 2, b: 4, cuttable: false },
  { id: 'p1-p2', a: 1, b: 2, cuttable: false },
  { id: 'p3-p4', a: 3, b: 4, cuttable: false },
  { id: 'p3-pe2', a: 3, b: 5, cuttable: false },
  { id: 'p4-pe2', a: 4, b: 5, cuttable: false },
];

export const FirstPrinciplesRealm: React.FC<FirstPrinciplesRealmProps> = ({ isPaused, theme }) => {
  const [era, setEra] = useState<Era>('sr');
  const [flows, setFlows] = useState(4);
  const [cutLink, setCutLink] = useState<string | null>(null);

  const meta = ERA_META[era];
  const coreStateEntries = era === 'rsvp' ? flows * (flows - 1) : 0;

  const canvasLinks: FlowLink[] = useMemo(() => {
    const activeSet = new Set<string>();
    if (!cutLink) {
      activeSet.add('pe1-p1');
      activeSet.add('p1-p3');
      activeSet.add('p3-pe2');
    } else if (cutLink === 'pe1-p1') {
      activeSet.add('pe1-p2');
      activeSet.add('p2-p4');
      activeSet.add('p4-pe2');
    } else if (cutLink === 'p1-p3') {
      activeSet.add('pe1-p1');
      activeSet.add('p1-p2');
      activeSet.add('p2-p4');
      activeSet.add('p4-pe2');
    }

    return LINKS.filter((l) => l.id !== cutLink && activeSet.has(l.id)).map((l) => {
      const n1 = NODES[l.a];
      const n2 = NODES[l.b];
      return {
        id: l.id,
        x1: n1.x,
        y1: n1.y,
        x2: n2.x,
        y2: n2.y,
        color: cutLink && era === 'sr' ? '#C93B22' : meta.color,
        packetCount: 2,
      };
    });
  }, [cutLink, era, meta.color]);

  const strokeDefault = theme === 'blueprint' ? 'rgba(237,234,226,0.22)' : 'rgba(21,24,30,0.2)';

  return (
    <div className="realm-scroll">
      <div className="realm-head">
        <div>
          <div className="realm-head__kicker">01 · Origins &amp; Fast Reroute</div>
          <h1 className="realm-head__title">Why Segment Routing Happened</h1>
          <div className="realm-head__sub">{meta.pathNote}</div>
        </div>

        <div className="seg-group" role="group" aria-label="Transport Era">
          {(['ip', 'rsvp', 'sr'] as Era[]).map((k) => (
            <button
              key={k}
              type="button"
              className="seg-btn"
              aria-pressed={era === k}
              onClick={() => setEra(k)}
              style={era === k ? { color: ERA_META[k].color } : undefined}
            >
              {ERA_META[k].title.split(' ')[0] === 'MPLS' ? 'RSVP-TE' : ERA_META[k].title.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="metric-row">
        <div className="metric-chip">
          <span className="metric-chip__label">Active Flows (N)</span>
          <span className="metric-chip__value">{flows} Nodes</span>
        </div>
        <div className="metric-chip">
          <span className="metric-chip__label">Core P-Router State</span>
          <span
            className="metric-chip__value"
            style={{ color: era === 'rsvp' ? 'var(--proto-mpls-legacy)' : 'var(--status-rfc)' }}
          >
            {meta.coreLabel(flows)}
          </span>
        </div>
        <div className="metric-chip">
          <span className="metric-chip__label">Failure Recovery</span>
          <span className="metric-chip__value">{cutLink ? (era === 'sr' ? '38ms TI-LFA' : era === 'rsvp' ? '49ms FRR' : '640ms SPF') : meta.failover}</span>
        </div>
        <div className="metric-chip">
          <span className="metric-chip__label">Standard</span>
          <span className="metric-chip__value">{meta.rfc}</span>
        </div>
      </div>

      {/* Interactive Topology */}
      <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              className="rail-btn"
              onClick={() => setFlows((f) => Math.max(2, f - 2))}
            >
              − Flow
            </button>
            <button
              type="button"
              className="rail-btn rail-btn--accent"
              onClick={() => setFlows((f) => Math.min(20, f + 2))}
            >
              + Add Flows
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              className="rail-btn"
              style={cutLink === 'p1-p3' ? { borderColor: '#C93B22', color: '#C93B22' } : undefined}
              onClick={() => setCutLink((c) => (c === 'p1-p3' ? null : 'p1-p3'))}
            >
              <IconLinkCut size={15} />
              <span>{cutLink === 'p1-p3' ? 'Heal P1–P3' : 'Cut P1–P3'}</span>
            </button>
            <button
              type="button"
              className="rail-btn"
              style={cutLink === 'pe1-p1' ? { borderColor: '#C93B22', color: '#C93B22' } : undefined}
              onClick={() => setCutLink((c) => (c === 'pe1-p1' ? null : 'pe1-p1'))}
            >
              <IconLinkCut size={15} />
              <span>{cutLink === 'pe1-p1' ? 'Heal PE1–P1' : 'Cut PE1–P1'}</span>
            </button>
          </div>
        </div>

        <div className="diagram-scroll scroll-region" tabIndex={0} role="region" aria-label="Interactive transport topology">
          <div style={{ position: 'relative', width: 840, height: 310, marginInline: 'auto' }}>
            <svg width={840} height={310} style={{ position: 'absolute', inset: 0 }}>
              {LINKS.map((l) => {
                const a = NODES[l.a];
                const b = NODES[l.b];
                const isCut = cutLink === l.id;
                return (
                  <g
                    key={l.id}
                    style={{ cursor: l.cuttable ? 'pointer' : 'default' }}
                    onClick={() => {
                      if (l.cuttable) setCutLink((c) => (c === l.id ? null : l.id));
                    }}
                  >
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={isCut ? '#C93B22' : strokeDefault}
                      strokeWidth={isCut ? 2 : 3}
                      strokeDasharray={isCut ? '6 6' : undefined}
                    />
                    {isCut && (
                      <g transform={`translate(${(a.x + b.x) / 2}, ${(a.y + b.y) / 2})`}>
                        <circle r={13} fill="#C93B22" />
                        <path d="M-5 -5L5 5M5 -5L-5 5" stroke="#FDFCF9" strokeWidth="2.2" strokeLinecap="round" />
                      </g>
                    )}
                    {l.cuttable && !isCut && (
                      <rect
                        x={(a.x + b.x) / 2 - 22}
                        y={(a.y + b.y) / 2 - 10}
                        width={44}
                        height={20}
                        rx={10}
                        fill={theme === 'blueprint' ? '#1A1F28' : '#FDFCF9'}
                        stroke={strokeDefault}
                      />
                    )}
                    {l.cuttable && !isCut && (
                      <text
                        x={(a.x + b.x) / 2}
                        y={(a.y + b.y) / 2 + 3.5}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="IBM Plex Mono, monospace"
                        fill={theme === 'blueprint' ? '#B1B7C2' : '#4D5360'}
                      >
                        CUT
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            <PacketFlowCanvas
              width={840}
              height={310}
              links={canvasLinks}
              lens={era === 'sr' ? 'usid' : era === 'rsvp' ? 'legacy' : 'sr-mpls'}
              isPaused={isPaused}
              theme={theme}
            />

            {/* Router Nodes with live core state bloat visualization */}
            {NODES.map((n) => {
              const isCore = n.role === 'Core';
              const showBloat = isCore && era === 'rsvp';
              return (
                <div
                  key={n.id}
                  style={{
                    position: 'absolute',
                    left: n.x,
                    top: n.y,
                    transform: 'translate(-50%, -50%)',
                    width: 84,
                    padding: '0.45rem 0.35rem',
                    borderRadius: 10,
                    background: theme === 'blueprint' ? '#1A1F28' : '#FDFCF9',
                    border: `1.5px solid ${showBloat ? '#B46218' : meta.color}`,
                    boxShadow: 'var(--shadow-card)',
                    textAlign: 'center',
                  }}
                >
                  <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 600 }}>{n.id}</div>
                  <div className="mono" style={{ fontSize: '0.58rem', color: 'var(--ink-tertiary)' }}>{n.role}</div>
                  {isCore && (
                    <div
                      className="mono"
                      style={{
                        marginTop: '0.2rem',
                        fontSize: '0.58rem',
                        padding: '0.1rem 0.25rem',
                        borderRadius: 4,
                        background: showBloat ? 'rgba(180,98,24,0.18)' : 'rgba(14,118,104,0.12)',
                        color: showBloat ? '#B46218' : 'var(--status-rfc)',
                      }}
                    >
                      {showBloat ? `${coreStateEntries} entries` : '0 state'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* TI-LFA visual repair formula when link cut */}
        {cutLink && (
          <div
            className="plate plate--silicon plate--tight"
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#E86A50' }}>
              <IconTiLfa size={18} />
              <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 600 }}>
                {era === 'sr'
                  ? `TI-LFA Repair SID List: [P-2, P-4, PE-2] · 100% Topology Coverage · 0 Micro-loops`
                  : era === 'rsvp'
                  ? 'RSVP Bypass Tunnel Active · Pre-signaled O(N) backup state required'
                  : 'Re-running global SPF · Packet blackhole during convergence'}
              </span>
            </div>
            <span className="tag tag--rfc">RFC 9855</span>
          </div>
        )}
      </div>

      {/* Side-by-side N² Scaling Bar Comparison */}
      <div className="split-grid split-grid--2">
        <div className="plate">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: 'var(--text-sm)' }}>Core Signaling State Scaling</strong>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-tertiary)' }}>N = {flows}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div className="bar-row">
              <span>RSVP-TE</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${Math.min(100, (flows * (flows - 1)) / 3.8)}%`, background: 'var(--proto-mpls-legacy)' }} />
              </div>
              <span>{flows * (flows - 1)}</span>
            </div>
            <div className="bar-row">
              <span>SR-MPLS</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '4%', background: 'var(--proto-srmpls)' }} />
              </div>
              <span>0</span>
            </div>
            <div className="bar-row">
              <span>SRv6 uSID</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '4%', background: 'var(--proto-usid)' }} />
              </div>
              <span>0</span>
            </div>
          </div>
        </div>

        <div className="plate">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: 'var(--text-sm)' }}>First-Principles Shift</strong>
            <span className="tag tag--neutral">LDP-Free</span>
          </div>
          <div className="metric-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="metric-chip">
              <span className="metric-chip__label">Before (Hop-by-Hop)</span>
              <span className="metric-chip__value" style={{ fontSize: '0.78rem' }}>LDP + RSVP + IGP</span>
            </div>
            <div className="metric-chip">
              <span className="metric-chip__label">After (Source Route)</span>
              <span className="metric-chip__value" style={{ fontSize: '0.78rem', color: 'var(--proto-usid)' }}>IGP / BGP Only</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
