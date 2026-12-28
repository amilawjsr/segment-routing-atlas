import React, { useState } from 'react';
import { motion } from 'motion/react';

interface MobileCoreRealmProps {
  isPaused: boolean;
}

type SliceMode = 'urllc' | 'embb' | 'mmtc';

const SLICES: Record<SliceMode, { label: string; use: string; latency: string; color: string; algo: string; lane: string }> = {
  urllc: { label: 'uRLLC', use: 'Robotics & cars', latency: '< 4 ms', color: '#C93B22', algo: 'Flex-Algo 128 · Min Delay', lane: 'Direct Local MEC Breakout' },
  embb: { label: 'eMBB', use: '4K / XR streaming', latency: '18 ms', color: '#1B5E9E', algo: 'Flex-Algo 129 · Max BW', lane: 'High-Bandwidth Core UPF' },
  mmtc: { label: 'mMTC', use: 'Millions of IoT', latency: '45 ms', color: '#0E7668', algo: 'Algo 0 · Best Effort', lane: 'Shared Cloud UPF' },
};

export const MobileCoreRealm: React.FC<MobileCoreRealmProps> = ({ isPaused }) => {
  const [mup, setMup] = useState(true);
  const [slice, setSlice] = useState<SliceMode>('urllc');

  const meta = SLICES[slice];
  const lineColor = mup ? meta.color : '#B46218';
  const showDirectMec = mup && slice === 'urllc';

  const activePath = showDirectMec
    ? 'M 65 140 L 185 140 L 320 140 L 445 78 L 535 78'
    : 'M 65 140 L 185 140 L 320 140 L 445 198 L 535 198';

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#0E7668' } as React.CSSProperties}>
        <div className="chapter-kicker">07 · 5G Mobile Core &amp; Slicing</div>
        <h1 className="chapter-title">Simpler 5G. Dedicated lanes.</h1>
        <p className="chapter-lead">
          Classic 5G wraps user traffic inside bulky GTP-U tunnels back to a central core. SRv6 MUP packs the mobile ID right into the IPv6 address — enabling instant local breakout and hard slices.
        </p>
      </section>

      {/* Mode Toggle */}
      <div className="choice-grid choice-grid--2">
        <button
          type="button"
          className="choice-btn"
          aria-pressed={!mup}
          style={{ '--btn-accent': '#B46218' } as React.CSSProperties}
          onClick={() => setMup(false)}
        >
          <span className="choice-btn__title">Legacy 5G GTP-U</span>
          <span className="choice-btn__sub">Stateful UDP tunnels back to core UPF</span>
        </button>

        <button
          type="button"
          className="choice-btn"
          aria-pressed={mup}
          style={{ '--btn-accent': '#0E7668' } as React.CSSProperties}
          onClick={() => setMup(true)}
        >
          <span className="choice-btn__title">SRv6 MUP (RFC 9433)</span>
          <span className="choice-btn__sub">Stateless TEID + QFI inside IPv6 SID</span>
        </button>
      </div>

      {/* 3 Slice Selector Cards */}
      <div className="choice-grid choice-grid--3">
        {(['urllc', 'embb', 'mmtc'] as SliceMode[]).map((k) => {
          const s = SLICES[k];
          return (
            <button
              key={k}
              type="button"
              className="choice-btn"
              aria-pressed={slice === k}
              style={{ '--btn-accent': s.color } as React.CSSProperties}
              onClick={() => setSlice(k)}
            >
              <span className="choice-btn__title" style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>{s.label}</span>
                <span className="mono" style={{ color: s.color }}>{s.latency}</span>
              </span>
              <span className="choice-btn__sub">{s.use}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive Animated 5G Path */}
      <section className="plate">
        <div className="plate-head">
          <h2 className="plate-title">{mup ? meta.lane : 'All traffic backhauled to Core UPF'}</h2>
          <span className="tag" style={{ background: lineColor, color: '#FFFFFF' }}>
            {mup ? meta.algo : 'TS 29.281 GTP-U'}
          </span>
        </div>

        <div className="svg-frame">
          <svg viewBox="0 0 600 260" role="img" aria-label="5G mobile packet flow from phone through cell tower to edge or core UPF">
            {/* Passive fiber lines */}
            <g stroke="currentColor" strokeOpacity="0.16" strokeWidth="6" strokeLinecap="round">
              <line x1={65} y1={140} x2={320} y2={140} />
              <line x1={320} y1={140} x2={445} y2={78} />
              <line x1={445} y1={78} x2={535} y2={78} />
              <line x1={320} y1={140} x2={445} y2={198} />
              <line x1={445} y1={198} x2={535} y2={198} />
            </g>

            {/* Animated active flow */}
            <motion.path
              d={activePath}
              fill="none"
              stroke={lineColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="14 10"
              animate={isPaused ? undefined : { strokeDashoffset: [0, -48] }}
              transition={{ repeat: Infinity, duration: slice === 'urllc' && mup ? 0.9 : 1.7, ease: 'linear' }}
            />

            {[
              { x: 65, y: 140, title: 'Phone', sub: 'UE' },
              { x: 185, y: 140, title: 'Tower', sub: 'gNodeB' },
              { x: 320, y: 140, title: mup ? 'MUP PE' : 'CSR', sub: mup ? 'SID Swap' : 'GTP-U' },
              { x: 535, y: 78, title: 'MEC', sub: 'Local Edge', hi: showDirectMec },
              { x: 535, y: 198, title: 'UPF', sub: 'Core DC', hi: !showDirectMec },
            ].map((n) => (
              <g key={n.title}>
                <rect
                  x={n.x - 42}
                  y={n.y - 26}
                  width={84}
                  height={52}
                  rx={12}
                  fill="var(--surface-elevated)"
                  stroke={n.hi === false ? 'var(--border-hairline)' : lineColor}
                  strokeWidth={n.hi === false ? 1.5 : 3}
                />
                <text x={n.x} y={n.y - 2} textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="Archivo, sans-serif" fill="currentColor">
                  {n.title}
                </text>
                <text x={n.x} y={n.y + 16} textAnchor="middle" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fill="currentColor" opacity="0.72">
                  {n.sub}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Enlarged Header Transformation */}
        <div className="plate plate--silicon" style={{ padding: '1rem' }}>
          <div className="mono" style={{ fontSize: 'var(--text-mono-sm)', color: mup ? '#4BC6B6' : '#E89A50', fontWeight: 600 }}>
            {mup ? 'SRv6 MUP SID (Stateless Translation)' : 'Legacy Tunnel Stack (Extra Overhead)'}
          </div>
          {mup ? (
            <div className="usid-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))' }}>
              <div className="usid-tile usid-tile--block">
                <span className="usid-tile__role">Locator</span>
                <span className="usid-tile__hex">5f00:0102</span>
              </div>
              <div className="usid-tile usid-tile--active">
                <span className="usid-tile__role">Function</span>
                <span className="usid-tile__hex" style={{ fontSize: '0.92rem' }}>End.M.GTP4.E</span>
              </div>
              <div className="usid-tile usid-tile--arg">
                <span className="usid-tile__role">TEID Arg</span>
                <span className="usid-tile__hex" style={{ fontSize: '0.98rem' }}>0x7A4F2C</span>
              </div>
              <div className="usid-tile usid-tile--arg">
                <span className="usid-tile__role">QoS QFI</span>
                <span className="usid-tile__hex">0x09</span>
              </div>
            </div>
          ) : (
            <div className="usid-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(98px, 1fr))' }}>
              {['Outer IP', 'MPLS', 'UDP 2152', 'GTP-U', 'User IP'].map((h) => (
                <div key={h} className="usid-tile">
                  <span className="usid-tile__role">Layer</span>
                  <span className="usid-tile__hex" style={{ fontSize: '0.92rem' }}>{h}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
