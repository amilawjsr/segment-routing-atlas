import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ASIC_METRICS, ASIC_STAGES, SILICON_PROFILES } from '../data/silicon';
import { type PacketProto } from '../data/protocols';
import { IconArrowRight, IconAsicDie, IconPause, IconPlay } from '../components/icons/TelcoIcons';

interface AsicPipelineRealmProps {
  isPaused: boolean;
}

type ZoomLevel = 'rack' | 'card' | 'chip';

export const AsicPipelineRealm: React.FC<AsicPipelineRealmProps> = ({ isPaused }) => {
  const [zoom, setZoom] = useState<ZoomLevel>('chip');
  const [proto, setProto] = useState<PacketProto>('usid');
  const [stageIdx, setStageIdx] = useState(3);
  const [autoRun, setAutoRun] = useState(true);
  const [vendorId, setVendorId] = useState('silicon-one');

  useEffect(() => {
    if (zoom !== 'chip' || !autoRun || isPaused) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setStageIdx((s) => (s + 1) % ASIC_STAGES.length);
    }, 1550);
    return () => window.clearInterval(id);
  }, [autoRun, isPaused, zoom]);

  const stage = ASIC_STAGES[stageIdx];
  const metrics = ASIC_METRICS[proto];
  const profile = SILICON_PROFILES.find((p) => p.id === vendorId) ?? SILICON_PROFILES[0];

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#C93B22' } as React.CSSProperties}>
        <div className="chapter-kicker">04 · Hardware &amp; Silicon Level</div>
        <h1 className="chapter-title">Zoom inside the router chip.</h1>
        <p className="chapter-lead">
          Step from a telco chassis down to the line card and inside the ASIC silicon die where a single clock shift forwards 800G traffic at wire speed.
        </p>
      </section>

      {/* 3-Level Magnification Switcher */}
      <div className="choice-grid choice-grid--3">
        {([
          ['rack', '1× Router Chassis', 'Multiple redundant slots'],
          ['card', '10× Line Card', '800G optics → SerDes'],
          ['chip', '100× Silicon ASIC', 'Live 6-stage pipeline'],
        ] as [ZoomLevel, string, string][]).map(([id, title, sub]) => (
          <button
            key={id}
            type="button"
            className="choice-btn"
            aria-pressed={zoom === id}
            style={{ '--btn-accent': '#C93B22' } as React.CSSProperties}
            onClick={() => setZoom(id)}
          >
            <span className="choice-btn__title">{title}</span>
            <span className="choice-btn__sub">{sub}</span>
          </button>
        ))}
      </div>

      {/* Main Dark Silicon Viewport */}
      <section className="plate plate--silicon">
        <AnimatePresence mode="wait">
          {zoom === 'rack' && (
            <motion.div
              key="rack"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 200, damping: 24 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div className="plate-head">
                <h2 className="plate-title" style={{ color: '#F4F1EB' }}>Carrier Router Rack (1×)</h2>
                <button
                  type="button"
                  className="action-btn"
                  style={{ background: '#C93B22', color: '#FFFFFF', borderColor: 'transparent' }}
                  onClick={() => setZoom('card')}
                >
                  Zoom into Line Card <IconArrowRight size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {['Line Card 0 · 36× 800G ZR+', 'Line Card 1 · Active SRv6', 'Fabric Card · Crossbar', 'Route Processor · IS-IS / BGP'].map((slot, i) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setZoom('card')}
                    style={{
                      width: '100%',
                      minBlockSize: 56,
                      padding: '0.8rem 1rem',
                      borderRadius: 12,
                      border: `1.5px solid ${i === 1 ? '#F07358' : 'var(--silicon-border)'}`,
                      background: i === 1 ? 'rgba(201,59,34,0.2)' : 'var(--silicon-panel)',
                      color: '#F4F1EB',
                      justifyContent: 'space-between',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-mono-md)',
                    }}
                  >
                    <span>{slot}</span>
                    <span style={{ color: i === 1 ? '#F07358' : '#4BC6B6' }}>
                      {i === 1 ? 'TAP →' : 'ONLINE'}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {zoom === 'card' && (
            <motion.div
              key="card"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 200, damping: 24 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div className="plate-head">
                <h2 className="plate-title" style={{ color: '#F4F1EB' }}>Line Card PCB (10×)</h2>
                <button
                  type="button"
                  className="action-btn"
                  style={{ background: '#C93B22', color: '#FFFFFF', borderColor: 'transparent' }}
                  onClick={() => setZoom('chip')}
                >
                  Zoom Inside Chip <IconArrowRight size={16} />
                </button>
              </div>
              <div className="svg-frame svg-frame--dark">
                <svg viewBox="0 0 600 180" role="img" aria-label="Optical ZR+ transceivers feeding SerDes lanes into the central ASIC die">
                  {[40, 88, 136].map((y, idx) => (
                    <g key={y}>
                      <rect x={22} y={y - 16} width={118} height={32} rx={6} fill="#0B7A75" fillOpacity="0.28" stroke="#4BC6B6" strokeWidth="2" />
                      <text x={81} y={y + 5} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#F4F1EB">
                        800G ZR+ #{idx + 1}
                      </text>
                      <motion.line
                        x1={140}
                        y1={y}
                        x2={245}
                        y2={90}
                        stroke="#F07358"
                        strokeWidth="3"
                        strokeDasharray="8 8"
                        animate={isPaused ? undefined : { strokeDashoffset: [0, -32] }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      />
                    </g>
                  ))}

                  <g style={{ cursor: 'pointer' }} onClick={() => setZoom('chip')}>
                    <rect x={245} y={32} width={180} height={116} rx={16} fill="#C93B22" fillOpacity="0.24" stroke="#F07358" strokeWidth="3" />
                    <text x={335} y={82} textAnchor="middle" fontSize="18" fontWeight="700" fontFamily="Archivo, sans-serif" fill="#FFFFFF">
                      NPU ASIC
                    </text>
                    <text x={335} y={108} textAnchor="middle" fontSize="13" fontFamily="IBM Plex Mono, monospace" fill="#F07358">
                      TAP TO ENTER →
                    </text>
                  </g>

                  <motion.line
                    x1={425}
                    y1={90}
                    x2={505}
                    y2={90}
                    stroke="#66ACE8"
                    strokeWidth="4"
                    strokeDasharray="8 8"
                    animate={isPaused ? undefined : { strokeDashoffset: [0, -32] }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  />
                  <rect x={505} y={54} width={76} height={72} rx={10} fill="#1B5E9E" fillOpacity="0.28" stroke="#66ACE8" strokeWidth="2" />
                  <text x={543} y={95} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#F4F1EB">
                    FABRIC
                  </text>
                </svg>
              </div>
            </motion.div>
          )}

          {zoom === 'chip' && (
            <motion.div
              key="chip"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 200, damping: 24 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div className="plate-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <IconAsicDie size={22} />
                  <h2 className="plate-title" style={{ color: '#F4F1EB' }}>
                    6-Stage ASIC Pipeline (100×)
                  </h2>
                </div>

                <div className="action-row">
                  <button
                    type="button"
                    className="action-btn"
                    style={{ background: 'var(--silicon-panel)', color: '#F4F1EB', borderColor: 'var(--silicon-border)' }}
                    onClick={() => setAutoRun((r) => !r)}
                  >
                    {autoRun ? <IconPause size={16} /> : <IconPlay size={16} />}
                    <span>{autoRun ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    className="action-btn"
                    style={{ background: '#C93B22', color: '#FFFFFF', borderColor: 'transparent' }}
                    onClick={() => setStageIdx((s) => (s + 1) % ASIC_STAGES.length)}
                  >
                    <span>Clock +1</span>
                    <IconArrowRight size={16} />
                  </button>
                </div>
              </div>

              {/* Protocol mode selector inside the chip */}
              <div className="choice-grid choice-grid--4">
                {([
                  ['sr-mpls', 'SR-MPLS', '20b exact match'],
                  ['usid', 'uSID', '48b LPM + shift'],
                  ['gsrv6', 'G-SRv6', '64b + SRH SI'],
                  ['srv6', 'SRv6 128b', 'Full 128b LPM'],
                ] as [PacketProto, string, string][]).map(([id, label, sub]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setProto(id)}
                    style={{
                      minBlockSize: 52,
                      padding: '0.55rem 0.8rem',
                      borderRadius: 12,
                      border: `1.5px solid ${proto === id ? '#F07358' : 'var(--silicon-border)'}`,
                      background: proto === id ? 'rgba(201,59,34,0.28)' : 'var(--silicon-panel)',
                      color: '#F4F1EB',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: '0.1rem',
                      width: '100%',
                    }}
                  >
                    <strong style={{ fontSize: 'var(--text-sm)' }}>{label}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#ABB2BF' }}>{sub}</span>
                  </button>
                ))}
              </div>

              {/* 6-Stage Silicon Grid */}
              <div className="silicon-pipeline">
                {ASIC_STAGES.map((st, idx) => {
                  const active = idx === stageIdx;
                  return (
                    <motion.button
                      key={st.id}
                      type="button"
                      animate={{ scale: active ? 1.02 : 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                      className={`silicon-stage ${active ? 'silicon-stage--active' : ''}`}
                      style={{ '--st-accent': st.accent } as React.CSSProperties}
                      onClick={() => setStageIdx(idx)}
                    >
                      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono" style={{ fontSize: '0.78rem', color: '#ABB2BF' }}>
                          STAGE {st.num}
                        </span>
                        <span className="tag" style={{ background: st.accent, color: '#FFFFFF', padding: '0.15rem 0.5rem' }}>
                          {st.cycles[proto]} clk
                        </span>
                      </div>
                      <strong style={{ fontSize: 'var(--text-base)' }}>{st.name}</strong>
                      <span className="mono" style={{ fontSize: '0.84rem', color: '#F4F1EB' }}>
                        {st.detailChip[proto]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Active Stage Detail + Hardware Pressure Bars */}
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 14,
                  background: 'var(--silicon-panel)',
                  border: `1.5px solid ${stage.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong style={{ fontSize: 'var(--text-lg)' }}>
                    {stage.num} · {stage.name}: <span className="mono" style={{ color: '#F07358' }}>{stage.ops[proto]}</span>
                  </strong>
                  <span className="tag" style={{ background: 'rgba(255,255,255,0.1)', color: '#F4F1EB' }}>
                    {metrics.passes}
                  </span>
                </div>

                <div className="bar-row" style={{ color: '#ABB2BF' }}>
                  <span>Lookup Width</span>
                  <div className="bar-track" style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <motion.div
                      className="bar-fill"
                      style={{ background: '#F07358' }}
                      animate={{ width: `${(metrics.lookupWidth / 128) * 100}%` }}
                    />
                  </div>
                  <span className="mono" style={{ color: '#F4F1EB', textAlign: 'right' }}>{metrics.lookupWidth}b</span>
                </div>

                <div className="bar-row" style={{ color: '#ABB2BF' }}>
                  <span>Parser Load</span>
                  <div className="bar-track" style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <motion.div
                      className="bar-fill"
                      style={{ background: '#66ACE8' }}
                      animate={{ width: `${metrics.parseDepth}%` }}
                    />
                  </div>
                  <span className="mono" style={{ color: '#F4F1EB', textAlign: 'right' }}>{metrics.parseDepth}%</span>
                </div>

                <div className="bar-row" style={{ color: '#ABB2BF' }}>
                  <span>TCAM Savings</span>
                  <div className="bar-track" style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <motion.div
                      className="bar-fill"
                      style={{ background: '#4BC6B6' }}
                      animate={{ width: `${metrics.tcamScore}%` }}
                    />
                  </div>
                  <span className="mono" style={{ color: '#F4F1EB', textAlign: 'right' }}>{metrics.tcamScore}%</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Real-World Silicon Vendors */}
      <section className="plate">
        <h2 className="plate-title">Major Production Silicon Chips</h2>
        <div className="choice-grid choice-grid--4">
          {SILICON_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              className="choice-btn"
              aria-pressed={vendorId === p.id}
              style={{ '--btn-accent': p.accent } as React.CSSProperties}
              onClick={() => setVendorId(p.id)}
            >
              <span className="choice-btn__title">
                <span className="ink-dot" style={{ background: p.accent }} />
                {p.vendor}
              </span>
              <span className="choice-btn__sub">{p.throughput}</span>
            </button>
          ))}
        </div>

        <div className="kpi-grid kpi-grid--4">
          <div className="kpi-card">
            <span className="kpi-card__label">Silicon</span>
            <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)', color: profile.accent }}>{profile.chip}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__label">uSID (NEXT)</span>
            <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)', color: 'var(--status-rfc)' }}>{profile.uSidSupport}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__label">G-SRv6</span>
            <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)' }}>{profile.gSidSupport}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-card__label">Strength</span>
            <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)' }}>{profile.highlight}</span>
          </div>
        </div>
      </section>
    </div>
  );
};
