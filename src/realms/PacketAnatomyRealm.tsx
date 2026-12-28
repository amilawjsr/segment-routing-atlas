import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CONTROL_PROTOCOLS,
  HOP_PATH,
  OVERHEAD_SPECS,
  computeOverheadBytes,
  getClassicSrv6AtHop,
  getGsrv6AtHop,
  getMplsStateAtHop,
  getUsidStateAtHop,
  type PacketProto,
} from '../data/protocols';
import { IconArrowRight, IconPause, IconPlay } from '../components/icons/TelcoIcons';

interface PacketAnatomyRealmProps {
  isPaused: boolean;
}

const MODE_SUB: Record<PacketProto, string> = {
  'sr-mpls': 'Short 4B labels (RFC 8660)',
  usid: '16b micro-SIDs · 0B SRH ★',
  gsrv6: '32b slots in SRH (RFC 9800)',
  srv6: 'Full 128b SID list (RFC 8754)',
};

export const PacketAnatomyRealm: React.FC<PacketAnatomyRealmProps> = ({ isPaused }) => {
  const [proto, setProto] = useState<PacketProto>('usid');
  const [hop, setHop] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hopCount, setHopCount] = useState(6);
  const [ctrlId, setCtrlId] = useState('isis');

  useEffect(() => {
    if (!autoPlay || isPaused) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setHop((h) => (h + 1) % HOP_PATH.length);
    }, 1900);
    return () => window.clearInterval(id);
  }, [autoPlay, isPaused]);

  const usidState = getUsidStateAtHop(hop);
  const mplsState = getMplsStateAtHop(hop);
  const classicState = getClassicSrv6AtHop(hop);
  const gsrv6State = getGsrv6AtHop(hop);
  const currentHop = HOP_PATH[hop];
  const activeCtrl = CONTROL_PROTOCOLS.find((c) => c.id === ctrlId) ?? CONTROL_PROTOCOLS[0];

  const activeOp =
    proto === 'usid'
      ? usidState.opLabel
      : proto === 'sr-mpls'
      ? mplsState.opLabel
      : proto === 'srv6'
      ? classicState.opLabel
      : gsrv6State.opLabel;

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#1B5E9E' } as React.CSSProperties}>
        <div className="chapter-kicker">03 · Data Plane &amp; Control Plane</div>
        <h1 className="chapter-title">Four ways to stamp a packet.</h1>
        <p className="chapter-lead">
          Every Segment Routing format solves the same problem: carry your route in the header. Compare how each router reads and shrinks it at every hop.
        </p>
      </section>

      {/* Big 4-Format Choice Grid */}
      <div className="choice-grid choice-grid--4">
        {OVERHEAD_SPECS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="choice-btn"
            aria-pressed={proto === s.id}
            style={{ '--btn-accent': s.color } as React.CSSProperties}
            onClick={() => setProto(s.id)}
          >
            <span className="choice-btn__title">
              <span className="ink-dot" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="choice-btn__sub">{MODE_SUB[s.id]}</span>
          </button>
        ))}
      </div>

      {/* Live Dark Oscilloscope Register Plate */}
      <section className="plate plate--silicon">
        <div className="plate-head">
          <div>
            <div className="mono" style={{ fontSize: 'var(--text-mono-sm)', color: '#F07358', fontWeight: 600 }}>
              HOP {hop + 1} OF {HOP_PATH.length} · {currentHop.label} ({currentHop.role})
            </div>
            <h2 className="plate-title" style={{ marginTop: '0.2rem', color: '#F4F1EB' }}>
              {proto === 'usid' && 'SRv6 uSID: SHIFT << 16'}
              {proto === 'sr-mpls' && 'SR-MPLS Label Stack'}
              {proto === 'srv6' && 'Classic SRv6 + SRH Header'}
              {proto === 'gsrv6' && 'G-SRv6 Compressed Slots'}
            </h2>
          </div>

          <div className="action-row">
            <button
              type="button"
              className="action-btn"
              style={{ background: 'var(--silicon-panel)', color: '#F4F1EB', borderColor: 'var(--silicon-border)' }}
              onClick={() => setAutoPlay((p) => !p)}
            >
              {autoPlay ? <IconPause size={17} /> : <IconPlay size={17} />}
              <span>{autoPlay ? 'Pause' : 'Auto'}</span>
            </button>
            <button
              type="button"
              className="action-btn"
              style={{ background: '#C93B22', color: '#FFFFFF', borderColor: 'transparent' }}
              onClick={() => {
                setAutoPlay(false);
                setHop((h) => (h + 1) % HOP_PATH.length);
              }}
            >
              <span>Next Hop</span>
              <IconArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Visual Hop Highway with Gliding Indicator */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${HOP_PATH.length}, minmax(0, 1fr))`,
            gap: '0.35rem',
          }}
        >
          {HOP_PATH.map((hNode, idx) => {
            const isCurr = idx === hop;
            return (
              <button
                key={hNode.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setHop(idx);
                }}
                style={{
                  position: 'relative',
                  minBlockSize: 50,
                  padding: '0.35rem 0.2rem',
                  borderRadius: 10,
                  border: `1px solid ${isCurr ? '#F07358' : 'var(--silicon-border)'}`,
                  background: isCurr ? 'rgba(201,59,34,0.28)' : 'var(--silicon-panel)',
                  color: '#F4F1EB',
                  flexDirection: 'column',
                  gap: '0.1rem',
                  fontSize: '0.8rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                }}
              >
                {hNode.label}
                {isCurr && (
                  <motion.div
                    layoutId="active-hop-dot"
                    style={{
                      width: 18,
                      height: 4,
                      borderRadius: 99,
                      background: '#F07358',
                    }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Animated Header Layout */}
        <AnimatePresence mode="wait">
          {proto === 'usid' && (
            <motion.div
              key="usid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="usid-grid"
            >
              <div className="usid-tile usid-tile--block">
                <span className="usid-tile__role">Block (32b)</span>
                <span className="usid-tile__hex">{usidState.block}</span>
              </div>
              {usidState.slots.slice(0, 5).map((s, idx) => (
                <motion.div
                  layout
                  key={`${hop}-${idx}-${s.hex}`}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className={`usid-tile ${
                    s.kind === 'active'
                      ? 'usid-tile--active'
                      : s.kind === 'arg'
                      ? 'usid-tile--arg'
                      : s.kind === 'empty'
                      ? 'usid-tile--empty'
                      : ''
                  }`}
                >
                  <span className="usid-tile__role">{s.role}</span>
                  <span className="usid-tile__hex">{s.hex}</span>
                </motion.div>
              ))}
            </motion.div>
          )}

          {proto === 'sr-mpls' && (
            <motion.div
              key="mpls"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <AnimatePresence>
                {mplsState.labels.map((l) => (
                  <motion.div
                    layout
                    key={l.value}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, y: -24, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                    className={`mpls-card ${l.top ? 'mpls-card--top' : ''}`}
                  >
                    <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#F4F1EB' }}>
                      {l.value} · {l.role}
                    </div>
                    <div className="mono" style={{ fontSize: '0.82rem', color: '#ABB2BF' }}>
                      {l.top ? 'READ & POP' : 'Waiting'} · TTL {l.ttl} · S={l.sBit}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {proto === 'srv6' && (
            <motion.div
              key="srv6"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
            >
              <div className="usid-tile usid-tile--arg" style={{ alignItems: 'flex-start', padding: '0.9rem 1rem' }}>
                <span className="usid-tile__role">Active IPv6 Destination (128 bits)</span>
                <span className="usid-tile__hex" style={{ fontSize: '1.05rem', overflowWrap: 'anywhere' }}>
                  {classicState.da}
                </span>
              </div>
              <div className="choice-grid choice-grid--3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
                {classicState.srhList.map((sid, idx) => {
                  const isAct = idx === classicState.sl;
                  const done = idx > classicState.sl;
                  return (
                    <div
                      key={idx}
                      className={`usid-tile ${isAct ? 'usid-tile--arg' : ''}`}
                      style={{ opacity: done ? 0.35 : 1 }}
                    >
                      <span className="usid-tile__role">SRH[{idx}]</span>
                      <span className="usid-tile__hex" style={{ fontSize: '0.9rem' }}>{sid.slice(5, 14)}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {proto === 'gsrv6' && (
            <motion.div
              key="gsrv6"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
            >
              <div className="usid-tile" style={{ alignItems: 'flex-start', padding: '0.9rem 1rem', borderColor: '#DF6C8B' }}>
                <span className="usid-tile__role">IPv6 DA (Slot Replaced via SI={gsrv6State.si})</span>
                <span className="usid-tile__hex" style={{ fontSize: '1.05rem', overflowWrap: 'anywhere' }}>
                  {gsrv6State.da}
                </span>
              </div>
              <div className="choice-grid choice-grid--4">
                {gsrv6State.chunks.map((c, idx) => (
                  <div
                    key={c}
                    className="usid-tile"
                    style={idx === Math.min(hop, 3) ? { borderColor: '#DF6C8B', background: 'rgba(140,35,66,0.34)' } : undefined}
                  >
                    <span className="usid-tile__role">32b Slot {idx}</span>
                    <span className="usid-tile__hex">:{c}:</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Clear live action caption */}
        <div
          className="mono"
          style={{
            padding: '0.85rem 1rem',
            borderRadius: 12,
            background: 'var(--silicon-panel)',
            border: '1px solid var(--silicon-border)',
            fontSize: 'var(--text-mono-md)',
            color: '#F4F1EB',
          }}
        >
          {activeOp}
        </div>
      </section>

      {/* Header Overhead Comparison + Control Plane Explorer */}
      <div className="split-2">
        <section className="plate">
          <div className="plate-head">
            <h2 className="plate-title">Header Size Over {hopCount} Hops</h2>
            <span className="tag tag--neutral">{hopCount} hops</span>
          </div>

          <input
            type="range"
            min={2}
            max={12}
            value={hopCount}
            aria-label="Number of network hops"
            onChange={(e) => setHopCount(Number(e.target.value))}
            style={{ width: '100%', minHeight: 36, accentColor: '#C93B22' }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {OVERHEAD_SPECS.map((s) => {
              const bytes = computeOverheadBytes(s.id, hopCount);
              return (
                <div key={s.id} className="bar-row">
                  <span>{s.label}</span>
                  <div className="bar-track">
                    <motion.div
                      className="bar-fill"
                      style={{ background: s.color }}
                      animate={{ width: `${Math.min(100, (bytes / 240) * 100)}%` }}
                      transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                    />
                  </div>
                  <span className="mono" style={{ textAlign: 'right' }}>{bytes}B</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="plate">
          <div className="plate-head">
            <h2 className="plate-title">Who Teaches the Routers?</h2>
            <span className="tag tag--neutral">Control Plane</span>
          </div>

          <div className="choice-grid choice-grid--2">
            {CONTROL_PROTOCOLS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="choice-btn"
                aria-pressed={ctrlId === c.id}
                style={{ '--btn-accent': c.color, minBlockSize: 48 } as React.CSSProperties}
                onClick={() => setCtrlId(c.id)}
              >
                <span className="choice-btn__title" style={{ fontSize: 'var(--text-sm)' }}>
                  <span className="ink-dot" style={{ background: c.color }} />
                  {c.name}
                </span>
                <span className="choice-btn__sub" style={{ fontSize: '0.78rem' }}>{c.rfc}</span>
              </button>
            ))}
          </div>

          <div className="kpi-card">
            <span className="kpi-card__label">{activeCtrl.plane}</span>
            <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)', color: activeCtrl.color }}>
              {activeCtrl.carries}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
