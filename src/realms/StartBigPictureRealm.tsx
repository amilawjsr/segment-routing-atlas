import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { type RealmId } from '../data/realms';
import {
  IconArrowRight,
  IconAsicDie,
  IconGNodeB,
  IconIetfRfc,
  IconIndustrySplit,
  IconOpticalRoadm,
  IconPacketUsid,
  IconTiLfa,
} from '../components/icons/TelcoIcons';

interface StartBigPictureRealmProps {
  isPaused: boolean;
  onNavigate: (id: RealmId) => void;
}

type AnalogyMode = 'old' | 'sr';

const STOPS = [
  { id: 'IN', label: 'Ingress', x: 75, ticket: 'Go A' },
  { id: 'A', label: 'Core A', x: 225, ticket: 'Go B' },
  { id: 'B', label: 'Core B', x: 375, ticket: 'Go Exit' },
  { id: 'OUT', label: 'Exit', x: 525, ticket: 'Deliver' },
];

const ARCH_LAYERS: {
  id: RealmId;
  title: string;
  desc: string;
  badge: string;
  accent: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'mobile-5g',
    title: '5G Mobile & Users',
    desc: 'Cell towers, slicing, and direct edge apps',
    badge: '07 · 5G MUP',
    accent: '#0E7668',
    icon: <IconGNodeB size={24} />,
  },
  {
    id: 'packets',
    title: 'Packet Tickets & Routing',
    desc: 'How routers write SR-MPLS, SRv6 & uSID lists',
    badge: '03 · Packets',
    accent: '#1B5E9E',
    icon: <IconPacketUsid size={24} />,
  },
  {
    id: 'evolution',
    title: 'Core Transport & Failover',
    desc: 'From pure IP & MPLS to <50ms TI-LFA healing',
    badge: '02 · IP → SR',
    accent: '#B46218',
    icon: <IconTiLfa size={24} />,
  },
  {
    id: 'silicon',
    title: 'Inside Router Silicon Chips',
    desc: '6-stage ASIC pipeline handling billions of packets/s',
    badge: '04 · ASIC Chip',
    accent: '#C93B22',
    icon: <IconAsicDie size={24} />,
  },
  {
    id: 'optical-dc',
    title: 'Optical Fiber & AI Data Centers',
    desc: '800G ZR+ lasers and GPU Clos fabrics',
    badge: '08 · Optical/AI',
    accent: '#0B7A75',
    icon: <IconOpticalRoadm size={24} />,
  },
  {
    id: 'splits',
    title: 'Cisco vs Huawei vs Juniper',
    desc: '4 major industry debates and what won in 2026',
    badge: '05 · Splits',
    accent: '#8C2342',
    icon: <IconIndustrySplit size={24} />,
  },
  {
    id: 'standards',
    title: 'IETF Standards Atlas',
    desc: 'RFCs, 2026 active drafts, and stopped ideas',
    badge: '06 · IETF',
    accent: '#0E7668',
    icon: <IconIetfRfc size={24} />,
  },
];

export const StartBigPictureRealm: React.FC<StartBigPictureRealmProps> = ({
  isPaused,
  onNavigate,
}) => {
  const [mode, setMode] = useState<AnalogyMode>('sr');
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % STOPS.length);
    }, 1700);
    return () => window.clearInterval(id);
  }, [isPaused]);

  const currentTickets = mode === 'sr' ? ['A', 'B', 'Exit'].slice(Math.min(step, 3)) : [];
  const activeStop = STOPS[step];

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#C93B22' } as React.CSSProperties}>
        <div className="chapter-kicker">01 · First Principles</div>
        <h1 className="chapter-title">Give the packet the map.</h1>
        <p className="chapter-lead">
          Instead of every router memorizing thousands of customer routes, the entrance router stamps a simple step-by-step ticket directly onto the packet.
        </p>
      </section>

      {/* Interactive Boarding-Pass Analogy */}
      <section className="plate" aria-label="Boarding pass analogy simulator">
        <div className="choice-grid choice-grid--2">
          <button
            type="button"
            className="choice-btn"
            aria-pressed={mode === 'old'}
            style={{ '--btn-accent': '#B46218' } as React.CSSProperties}
            onClick={() => setMode('old')}
          >
            <span className="choice-btn__title">Old Way: Ask Every Router</span>
            <span className="choice-btn__sub">Core routers store huge per-customer tables</span>
          </button>

          <button
            type="button"
            className="choice-btn"
            aria-pressed={mode === 'sr'}
            style={{ '--btn-accent': '#C93B22' } as React.CSSProperties}
            onClick={() => setMode('sr')}
          >
            <span className="choice-btn__title">Segment Routing: Carry a Ticket</span>
            <span className="choice-btn__sub">Core stays empty; each hop pops one stamp</span>
          </button>
        </div>

        {/* Crisp Responsive Animated SVG Journey (large readable fonts!) */}
        <div className="svg-frame">
          <svg viewBox="0 0 600 220" role="img" aria-label={mode === 'sr' ? 'Packet carrying and popping route tickets' : 'Packet querying heavy core router tables'}>
            {/* Connecting track */}
            <line x1={75} y1={130} x2={525} y2={130} stroke="currentColor" strokeOpacity="0.16" strokeWidth="8" strokeLinecap="round" />

            {/* Active progress track */}
            <motion.line
              x1={75}
              y1={130}
              x2={activeStop.x}
              y2={130}
              stroke={mode === 'sr' ? '#C93B22' : '#B46218'}
              strokeWidth="8"
              strokeLinecap="round"
              animate={{ x2: activeStop.x }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            />

            {/* 4 Large Router Stations */}
            {STOPS.map((s, idx) => {
              const isCore = idx === 1 || idx === 2;
              const isHere = idx === step;
              const color = mode === 'sr' ? '#C93B22' : '#B46218';
              return (
                <g
                  key={s.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setStep(idx)}
                >
                  {/* Heavy table stack under core routers in Old Way */}
                  {isCore && mode === 'old' && (
                    <g>
                      <rect x={s.x - 42} y={168} width={84} height={42} rx={8} fill="#B46218" fillOpacity="0.2" stroke="#B46218" strokeWidth="2" />
                      <text x={s.x} y={187} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#B46218">
                        10,000
                      </text>
                      <text x={s.x} y={202} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Sans, sans-serif" fill="currentColor" opacity="0.75">
                        tables
                      </text>
                    </g>
                  )}

                  {/* Clean empty badge under core routers in SR */}
                  {isCore && mode === 'sr' && (
                    <g>
                      <rect x={s.x - 40} y={168} width={80} height={32} rx={16} fill="#0E7668" fillOpacity="0.14" stroke="#0E7668" strokeWidth="1.5" />
                      <text x={s.x} y={188} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#0E7668">
                        0 flows
                      </text>
                    </g>
                  )}

                  {/* Router body */}
                  <circle
                    cx={s.x}
                    cy={130}
                    r={isHere ? 30 : 25}
                    fill={isHere ? color : 'var(--surface-elevated)'}
                    stroke={isHere ? color : 'var(--border-strong)'}
                    strokeWidth={isHere ? 3 : 2.5}
                    style={{ transition: 'all 220ms ease' }}
                  />
                  <text
                    x={s.x}
                    y={136}
                    textAnchor="middle"
                    fontSize="16"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                    fill={isHere ? '#FFFFFF' : 'currentColor'}
                  >
                    {s.id}
                  </text>
                  <text
                    x={s.x}
                    y={86}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans, sans-serif"
                    fill="currentColor"
                    opacity={isHere ? 1 : 0.72}
                  >
                    {s.label}
                  </text>
                </g>
              );
            })}

            {/* Gliding Packet with Dynamic Boarding-Pass Tickets */}
            <motion.g
              animate={{ x: activeStop.x }}
              transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            >
              {/* Packet body */}
              <rect x={-26} y={32} width={52} height={28} rx={7} fill="#14171E" />
              <text x={0} y={51} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#FFFFFF">
                PKT
              </text>

              {/* Ticket stamps popping off at each router */}
              {mode === 'sr' ? (
                currentTickets.length > 0 ? (
                  currentTickets.map((t, ti) => (
                    <g key={t} transform={`translate(${-48 + ti * 38}, 2)`}>
                      <rect width={34} height={24} rx={5} fill="#C93B22" />
                      <text x={17} y={17} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#FFFFFF">
                        {t}
                      </text>
                    </g>
                  ))
                ) : (
                  <g transform="translate(-32, 2)">
                    <rect width={64} height={24} rx={5} fill="#0E7668" />
                    <text x={32} y={17} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#FFFFFF">
                      DONE ✓
                    </text>
                  </g>
                )
              ) : (
                <g transform="translate(-40, 2)">
                  <rect width={80} height={24} rx={5} fill="#B46218" />
                  <text x={40} y={17} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#FFFFFF">
                    Lookup?
                  </text>
                </g>
              )}
            </motion.g>
          </svg>
        </div>

        {/* Interactive step caption + manual button */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${mode}-${step}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="callout-bar"
          >
            <div>
              <strong>Hop {step + 1} · {activeStop.label}: </strong>
              {mode === 'sr'
                ? step === 0
                  ? 'Entrance router stamps tickets [A → B → Exit].'
                  : step === 1
                  ? 'Core A reads top ticket "A", pops it, forwards to B.'
                  : step === 2
                  ? 'Core B reads "B", pops it, forwards to Exit.'
                  : 'Exit router delivers payload — zero core state used.'
                : step === 0
                ? 'Edge router signals every core router to save this tunnel.'
                : step === 3
                ? 'Delivered — but every router along the way kept memory.'
                : `${activeStop.label} searches a 10,000-entry tunnel table.`}
            </div>
            <button
              type="button"
              className="action-btn"
              style={{ background: '#262C38', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.2)' }}
              onClick={() => setStep((s) => (s + 1) % STOPS.length)}
            >
              Next Hop <IconArrowRight size={16} />
            </button>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Big-Picture Stack — Tap Any Layer to Jump Straight In */}
      <section className="plate" aria-label="End-to-end architecture map">
        <div className="plate-head">
          <h2 className="plate-title">Explore the Full Picture</h2>
          <span className="tag tag--neutral">Tap any layer</span>
        </div>

        <div className="stack-map">
          {ARCH_LAYERS.map((layer) => (
            <motion.button
              key={layer.id}
              type="button"
              className="stack-layer-btn"
              style={{ '--layer-accent': layer.accent } as React.CSSProperties}
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate(layer.id)}
            >
              <div className="stack-layer__icon">{layer.icon}</div>
              <div style={{ minInlineSize: 0 }}>
                <div className="mono" style={{ fontSize: 'var(--text-mono-sm)', color: layer.accent, fontWeight: 600 }}>
                  {layer.badge}
                </div>
                <div className="stack-layer__title">{layer.title}</div>
                <div className="stack-layer__desc">{layer.desc}</div>
              </div>
              <IconArrowRight size={20} />
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
};
