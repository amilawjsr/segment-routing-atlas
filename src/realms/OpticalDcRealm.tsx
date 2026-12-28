import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconDataCenterClos, IconOpticalRoadm } from '../components/icons/TelcoIcons';

interface OpticalDcRealmProps {
  isPaused: boolean;
}

type FabricMode = 'vxlan' | 'srv6-dc' | 'ai-gpu';

const LAMBDAS = [
  { id: 'λ1', cap: '800G', color: '#0B7A75', y: 68 },
  { id: 'λ2', cap: '400G', color: '#1D63B8', y: 98 },
  { id: 'λ3', cap: '400G', color: '#C66A12', y: 128 },
  { id: 'λ4', cap: '800G', color: '#B92E34', y: 158 },
];

export const OpticalDcRealm: React.FC<OpticalDcRealmProps> = ({ isPaused }) => {
  const [routed, setRouted] = useState(true);
  const [fabric, setFabric] = useState<FabricMode>('ai-gpu');

  const dcColor = fabric === 'ai-gpu' ? '#F07358' : fabric === 'srv6-dc' ? '#4BC6B6' : '#ABB2BF';

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#0B7A75' } as React.CSSProperties}>
        <div className="chapter-kicker">08 · Photonic Base &amp; AI Clusters</div>
        <h1 className="chapter-title">Lasers in routers. SRv6 for AI.</h1>
        <p className="chapter-lead">
          Today's 400G/800G coherent optics plug directly into router ports, removing extra OTN boxes — while hyperscalers use static SRv6 uSID inside massive GPU training fabrics.
        </p>
      </section>

      {/* Part 1: Optical DWDM Layer Collapse */}
      <section className="plate">
        <div className="plate-head">
          <h2 className="plate-title">
            <IconOpticalRoadm size={22} />
            IPoDWDM Optical Collapse
          </h2>
          <span className="tag tag--rfc">{routed ? '−45% Power & Space' : 'Legacy 4-Layer'}</span>
        </div>

        <div className="choice-grid choice-grid--2">
          <button
            type="button"
            className="choice-btn"
            aria-pressed={!routed}
            style={{ '--btn-accent': '#B46218' } as React.CSSProperties}
            onClick={() => setRouted(false)}
          >
            <span className="choice-btn__title">Old Way: Separate OTN Boxes</span>
            <span className="choice-btn__sub">Router → Grey Optic → Transponder → ROADM</span>
          </button>

          <button
            type="button"
            className="choice-btn"
            aria-pressed={routed}
            style={{ '--btn-accent': '#0B7A75' } as React.CSSProperties}
            onClick={() => setRouted(true)}
          >
            <span className="choice-btn__title">Routed Optical: 800G ZR+</span>
            <span className="choice-btn__sub">Coherent color laser plugs straight into router</span>
          </button>
        </div>

        <div className="svg-frame">
          <svg viewBox="0 0 600 220" role="img" aria-label="DWDM optical wavelengths flowing through a ROADM prism">
            {/* Spectral DWDM wavelengths */}
            {LAMBDAS.map((l, i) => (
              <motion.path
                key={l.id}
                d={`M ${routed ? 128 : 190} 112 Q 210 ${l.y} 300 112 Q 390 ${l.y} ${routed ? 472 : 410} 112`}
                fill="none"
                stroke={l.color}
                strokeWidth={routed ? 4.5 : 2.5}
                strokeDasharray="12 10"
                animate={isPaused ? undefined : { strokeDashoffset: [0, -44] }}
                transition={{ repeat: Infinity, duration: 1.2 + i * 0.18, ease: 'linear' }}
              />
            ))}

            {/* Router A */}
            <rect x={22} y={76} width={108} height={72} rx={12} fill="var(--surface-elevated)" stroke={routed ? '#0B7A75' : '#3B4252'} strokeWidth="3" />
            <text x={76} y={108} textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="Archivo, sans-serif" fill="currentColor">Router A</text>
            <text x={76} y={128} textAnchor="middle" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fill={routed ? '#0B7A75' : 'currentColor'}>
              {routed ? '800G ZR+' : 'Grey Optic'}
            </text>

            {/* Collapsible OTN Transponder shelves */}
            <AnimatePresence>
              {!routed && (
                <motion.g initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }}>
                  <rect x={140} y={84} width={76} height={56} rx={8} fill="#B46218" fillOpacity="0.18" stroke="#B46218" strokeWidth="2.5" />
                  <text x={178} y={109} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#B46218">OTN</text>
                  <text x={178} y={126} textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="currentColor">Shelf</text>

                  <rect x={384} y={84} width={76} height={56} rx={8} fill="#B46218" fillOpacity="0.18" stroke="#B46218" strokeWidth="2.5" />
                  <text x={422} y={109} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#B46218">OTN</text>
                  <text x={422} y={126} textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="currentColor">Shelf</text>
                </motion.g>
              )}
            </AnimatePresence>

            {/* Central ROADM Prism */}
            <polygon points="300,66 346,148 254,148" fill="var(--surface-elevated)" stroke="#1D63B8" strokeWidth="3" />
            <text x={300} y={126} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#1D63B8">
              ROADM
            </text>

            {/* Router B */}
            <rect x={470} y={76} width={108} height={72} rx={12} fill="var(--surface-elevated)" stroke={routed ? '#0B7A75' : '#3B4252'} strokeWidth="3" />
            <text x={524} y={108} textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="Archivo, sans-serif" fill="currentColor">Router B</text>
            <text x={524} y={128} textAnchor="middle" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fill={routed ? '#0B7A75' : 'currentColor'}>
              {routed ? '800G ZR+' : 'Grey Optic'}
            </text>
          </svg>
        </div>

        <div className="action-row">
          {LAMBDAS.map((l) => (
            <span key={l.id} className="tag tag--neutral">
              <span className="ink-dot" style={{ background: l.color }} />
              {l.id} · {l.cap}
            </span>
          ))}
        </div>
      </section>

      {/* Part 2: Data Center & 2026 AI GPU Fabrics */}
      <section className="plate">
        <div className="plate-head">
          <h2 className="plate-title">
            <IconDataCenterClos size={22} />
            Data Centers &amp; 2026 AI GPU Fabrics
          </h2>
        </div>

        <div className="choice-grid choice-grid--3">
          {([
            ['vxlan', 'VXLAN + Gateway', 'Older multi-layer DC'],
            ['srv6-dc', 'SRv6 DC-to-WAN', 'Meta · Alibaba Cloud'],
            ['ai-gpu', 'AI GPU Static uSID', 'OpenAI · Microsoft · Oracle'],
          ] as [FabricMode, string, string][]).map(([id, title, sub]) => (
            <button
              key={id}
              type="button"
              className="choice-btn"
              aria-pressed={fabric === id}
              style={{ '--btn-accent': id === 'ai-gpu' ? '#C93B22' : '#0E7668' } as React.CSSProperties}
              onClick={() => setFabric(id)}
            >
              <span className="choice-btn__title">{title}</span>
              <span className="choice-btn__sub">{sub}</span>
            </button>
          ))}
        </div>

        <div className="split-2 split-2--wide-left">
          <div className="svg-frame svg-frame--dark">
            <svg viewBox="0 0 460 210" role="img" aria-label="Spine-Leaf GPU Clos fabric with packet spraying">
              {[105, 230, 355].map((sx) =>
                [70, 175, 285, 390].map((lx, li) => (
                  <motion.line
                    key={`${sx}-${lx}`}
                    x1={sx}
                    y1={46}
                    x2={lx}
                    y2={132}
                    stroke={dcColor}
                    strokeWidth={fabric === 'ai-gpu' ? 2.5 : 1.5}
                    strokeOpacity={fabric === 'vxlan' ? 0.35 : 0.85}
                    strokeDasharray={fabric === 'ai-gpu' ? '8 8' : fabric === 'vxlan' ? '4 5' : undefined}
                    animate={!isPaused && fabric === 'ai-gpu' ? { strokeDashoffset: [0, -32] } : undefined}
                    transition={{ repeat: Infinity, duration: 0.9 + li * 0.1, ease: 'linear' }}
                  />
                ))
              )}

              {[105, 230, 355].map((sx, idx) => (
                <g key={sx}>
                  <rect x={sx - 44} y={20} width={88} height={38} rx={8} fill="#1C222C" stroke={dcColor} strokeWidth="2" />
                  <text x={sx} y={44} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#F4F1EB">
                    SPINE {idx + 1}
                  </text>
                </g>
              ))}

              {[70, 175, 285, 390].map((lx, idx) => (
                <g key={lx}>
                  <rect x={lx - 40} y={124} width={80} height={38} rx={8} fill="#1C222C" stroke={dcColor} strokeWidth="2" />
                  <text x={lx} y={148} textAnchor="middle" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#F4F1EB">
                    LEAF {idx + 1}
                  </text>
                  <rect x={lx - 34} y={170} width={68} height={26} rx={6} fill={dcColor} fillOpacity="0.26" />
                  <text x={lx} y={187} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#F4F1EB">
                    {fabric === 'ai-gpu' ? 'GPU ×8' : 'SERVER'}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', justifyContent: 'center' }}>
            <div className="kpi-card">
              <span className="kpi-card__label">Forwarding Style</span>
              <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)' }}>
                {fabric === 'ai-gpu'
                  ? 'Static uSID packet spraying across every spine'
                  : fabric === 'srv6-dc'
                  ? 'One IPv6 uSID domain from rack to WAN'
                  : 'Requires VXLAN-to-MPLS translation gateways'}
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Open Software / Chips</span>
              <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)' }}>
                {fabric === 'ai-gpu' ? 'SONiC 202505 · Tomahawk 5 · Silicon One' : 'EVPN + BGP · RFC 9252'}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
