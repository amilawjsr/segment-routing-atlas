import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconLinkCut, IconTiLfa } from '../components/icons/TelcoIcons';

type Era = 'ip' | 'rsvp' | 'sr';

interface FirstPrinciplesRealmProps {
  isPaused: boolean;
}

const ERA_INFO: Record<Era, {
  label: string;
  sub: string;
  color: string;
  rfc: string;
  recovery: string;
  recoveryNote: string;
}> = {
  ip: {
    label: '1. Pure IP',
    sub: 'Shortest path only',
    color: '#3B4252',
    rfc: 'OSPF / IS-IS',
    recovery: '640 ms',
    recoveryNote: 'Wait for every router to recalculate — packets drop briefly.',
  },
  rsvp: {
    label: '2. Legacy MPLS',
    sub: 'RSVP-TE tunnels',
    color: '#B46218',
    rfc: 'RFC 3209',
    recovery: '49 ms',
    recoveryNote: 'Fast, but core routers drown in N×(N−1) tunnel entries.',
  },
  sr: {
    label: '3. Segment Routing',
    sub: 'Stateless + TI-LFA',
    color: '#1B5E9E',
    rfc: 'RFC 8402 · 9855',
    recovery: '38 ms',
    recoveryNote: 'Zero core tunnel state — instant backup stamp around any cut.',
  },
};

export const FirstPrinciplesRealm: React.FC<FirstPrinciplesRealmProps> = ({ isPaused }) => {
  const [era, setEra] = useState<Era>('sr');
  const [nodes, setNodes] = useState(6);
  const [isCut, setIsCut] = useState(false);

  const info = ERA_INFO[era];
  const rsvpEntries = nodes * (nodes - 1);
  const activeColor = isCut && era === 'sr' ? '#C93B22' : info.color;

  // Path coordinates for responsive 600x280 SVG
  const pathNormal = 'M 75 140 L 200 72 L 400 72 L 525 140';
  const pathDetour = 'M 75 140 L 200 72 L 200 208 L 400 208 L 525 140';
  const activePath = isCut && era !== 'ip' ? pathDetour : isCut ? 'M 75 140 L 200 72 L 75 140' : pathNormal;

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#B46218' } as React.CSSProperties}>
        <div className="chapter-kicker">02 · Why It Replaced Legacy MPLS</div>
        <h1 className="chapter-title">No bloated core. Instant healing.</h1>
        <p className="chapter-lead">
          Add tunnels to see why RSVP-TE breaks as networks grow — then cut the main fiber to watch Segment Routing reroute automatically.
        </p>
      </section>

      {/* Big 3-Era Selector */}
      <div className="choice-grid choice-grid--3">
        {(['ip', 'rsvp', 'sr'] as Era[]).map((k) => (
          <button
            key={k}
            type="button"
            className="choice-btn"
            aria-pressed={era === k}
            style={{ '--btn-accent': ERA_INFO[k].color } as React.CSSProperties}
            onClick={() => setEra(k)}
          >
            <span className="choice-btn__title">{ERA_INFO[k].label}</span>
            <span className="choice-btn__sub">{ERA_INFO[k].sub}</span>
          </button>
        ))}
      </div>

      {/* Main Interactive Cut-a-Fiber Stage */}
      <section className="plate">
        <div className="action-row" style={{ justifyContent: 'space-between' }}>
          <div className="action-row">
            <button
              type="button"
              className="action-btn"
              onClick={() => setNodes((n) => Math.max(4, n - 2))}
            >
              − Routers
            </button>
            <button
              type="button"
              className="action-btn action-btn--primary"
              onClick={() => setNodes((n) => Math.min(24, n + 2))}
            >
              + Add Routers ({nodes})
            </button>
          </div>

          <button
            type="button"
            className={`action-btn ${isCut ? 'action-btn--active-danger' : 'action-btn--danger'}`}
            onClick={() => setIsCut((c) => !c)}
          >
            <IconLinkCut size={18} />
            <span>{isCut ? 'Heal Main Fiber' : 'Cut Main Fiber'}</span>
          </button>
        </div>

        <div className="svg-frame">
          <svg viewBox="0 0 600 300" role="img" aria-label="Network failover topology comparing IP, RSVP-TE, and Segment Routing TI-LFA">
            {/* Background Fiber Mesh */}
            <g stroke="currentColor" strokeOpacity="0.16" strokeWidth="6" strokeLinecap="round" fill="none">
              <line x1={75} y1={140} x2={200} y2={72} />
              <line x1={75} y1={140} x2={200} y2={208} />
              <line x1={200} y1={72} x2={200} y2={208} />
              <line x1={200} y1={208} x2={400} y2={208} />
              <line x1={400} y1={72} x2={400} y2={208} />
              <line x1={400} y1={72} x2={525} y2={140} />
              <line x1={400} y1={208} x2={525} y2={140} />
            </g>

            {/* Top Fiber Link (Cuttable!) */}
            <g style={{ cursor: 'pointer' }} onClick={() => setIsCut((c) => !c)}>
              <line
                x1={200}
                y1={72}
                x2={400}
                y2={72}
                stroke={isCut ? '#C93B22' : 'currentColor'}
                strokeOpacity={isCut ? 0.9 : 0.22}
                strokeWidth="6"
                strokeDasharray={isCut ? '10 10' : undefined}
              />
              {isCut && (
                <motion.g
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transform="translate(300, 72)"
                >
                  <circle r="22" fill="#C93B22" />
                  <path d="M-8 -8L8 8M8 -8L-8 8" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
                </motion.g>
              )}
              {!isCut && (
                <g transform="translate(300, 44)">
                  <rect x="-42" y="-13" width="84" height="26" rx="13" fill="var(--surface-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
                  <text y="5" textAnchor="middle" fontSize="12" fontWeight="600" fontFamily="IBM Plex Mono, monospace" fill="currentColor">
                    MAIN
                  </text>
                </g>
              )}
            </g>

            {/* Active Animated Path */}
            <motion.path
              d={activePath}
              fill="none"
              stroke={activeColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="14 12"
              animate={isPaused ? undefined : { strokeDashoffset: [0, -52] }}
              transition={{ repeat: Infinity, duration: era === 'sr' ? 1.1 : 1.8, ease: 'linear' }}
            />

            {/* Router Nodes */}
            {[
              { id: 'PE1', x: 75, y: 140, core: false },
              { id: 'P1', x: 200, y: 72, core: true },
              { id: 'P2', x: 200, y: 208, core: true },
              { id: 'P3', x: 400, y: 72, core: true },
              { id: 'P4', x: 400, y: 208, core: true },
              { id: 'PE2', x: 525, y: 140, core: false },
            ].map((n) => {
              const showBloat = n.core && era === 'rsvp';
              return (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r="26"
                    fill="var(--surface-elevated)"
                    stroke={showBloat ? '#B46218' : activeColor}
                    strokeWidth="3"
                  />
                  <text
                    x={n.x}
                    y={n.y + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="currentColor"
                  >
                    {n.id}
                  </text>
                  {n.core && (
                    <g transform={`translate(${n.x}, ${n.y + (n.y < 140 ? -42 : 42)})`}>
                      <rect
                        x="-42"
                        y="-13"
                        width="84"
                        height="26"
                        rx="13"
                        fill={showBloat ? '#B46218' : '#0E7668'}
                        fillOpacity={showBloat ? 0.2 : 0.14}
                      />
                      <text
                        y="5"
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                        fill={showBloat ? '#B46218' : '#0E7668'}
                      >
                        {showBloat ? `${rsvpEntries} LSP` : '0 flow'}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${era}-${isCut ? 'cut' : 'ok'}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="callout-bar"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <IconTiLfa size={22} />
              <span>
                {isCut ? info.recoveryNote : `Main fiber healthy · Core state: ${era === 'rsvp' ? `${rsvpEntries} tunnel entries` : '0 per-flow entries'}.`}
              </span>
            </div>
            <span className="tag" style={{ background: activeColor, color: '#FFFFFF' }}>
              {isCut ? info.recovery : info.rfc}
            </span>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Big Scaling Comparison Bars */}
      <section className="plate">
        <div className="plate-head">
          <h2 className="plate-title">Core Memory Needed ({nodes} Edge Routers)</h2>
          <span className="tag tag--neutral">N × (N − 1)</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="bar-row">
            <span>RSVP-TE</span>
            <div className="bar-track">
              <motion.div
                className="bar-fill"
                style={{ background: '#B46218' }}
                animate={{ width: `${Math.min(100, (rsvpEntries / 552) * 100)}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 22 }}
              />
            </div>
            <span className="mono" style={{ textAlign: 'right' }}>{rsvpEntries}</span>
          </div>

          <div className="bar-row">
            <span>SR-MPLS</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: '4%', background: '#1B5E9E' }} />
            </div>
            <span className="mono" style={{ textAlign: 'right', color: 'var(--status-rfc)' }}>0</span>
          </div>

          <div className="bar-row">
            <span>SRv6 uSID</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: '4%', background: '#C93B22' }} />
            </div>
            <span className="mono" style={{ textAlign: 'right', color: 'var(--status-rfc)' }}>0</span>
          </div>
        </div>
      </section>
    </div>
  );
};
