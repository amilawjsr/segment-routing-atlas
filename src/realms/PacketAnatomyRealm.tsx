import React, { useEffect, useState } from 'react';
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
import { IconPause, IconPlay, IconStepForward } from '../components/icons/TelcoIcons';

interface PacketAnatomyRealmProps {
  isPaused: boolean;
}

export const PacketAnatomyRealm: React.FC<PacketAnatomyRealmProps> = ({ isPaused }) => {
  const [proto, setProto] = useState<PacketProto>('usid');
  const [hop, setHop] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hopCount, setHopCount] = useState(6);
  const [activeCtrl, setActiveCtrl] = useState<string>('isis');

  useEffect(() => {
    if (!autoPlay || isPaused) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setHop((h) => (h + 1) % HOP_PATH.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [autoPlay, isPaused]);

  const currentHop = HOP_PATH[hop];
  const usidState = getUsidStateAtHop(hop);
  const mplsState = getMplsStateAtHop(hop);
  const classicState = getClassicSrv6AtHop(hop);
  const gsrv6State = getGsrv6AtHop(hop);
  const activeCtrlObj = CONTROL_PROTOCOLS.find((c) => c.id === activeCtrl) ?? CONTROL_PROTOCOLS[0];

  const activeOp =
    proto === 'usid'
      ? usidState.opLabel
      : proto === 'sr-mpls'
      ? mplsState.opLabel
      : proto === 'srv6'
      ? classicState.opLabel
      : gsrv6State.opLabel;

  return (
    <div className="realm-scroll">
      <div className="realm-head">
        <div>
          <div className="realm-head__kicker">02 · Data Plane &amp; Control Plane</div>
          <h1 className="realm-head__title">Live Packet &amp; Shift Register</h1>
          <div className="realm-head__sub">{activeOp}</div>
        </div>

        <div className="seg-group" role="group" aria-label="Encapsulation Format">
          {OVERHEAD_SPECS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="seg-btn"
              aria-pressed={proto === s.id}
              onClick={() => setProto(s.id)}
              style={proto === s.id ? { color: s.color } : undefined}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hop Path Track */}
      <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
            HOP {hop + 1}/{HOP_PATH.length} · <strong>{currentHop.label}</strong> ({currentHop.role})
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              className="rail-btn"
              onClick={() => setAutoPlay((p) => !p)}
              aria-label={autoPlay ? 'Pause hop stepper' : 'Play hop stepper'}
            >
              {autoPlay ? <IconPause size={14} /> : <IconPlay size={14} />}
              <span>{autoPlay ? 'Pause Hop' : 'Play Hop'}</span>
            </button>
            <button
              type="button"
              className="rail-btn rail-btn--accent"
              onClick={() => setHop((h) => (h + 1) % HOP_PATH.length)}
            >
              <IconStepForward size={14} />
              <span>Step</span>
            </button>
          </div>
        </div>

        <div className="diagram-scroll scroll-region" tabIndex={0} role="region" aria-label="6-hop router path">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(84px, 1fr))', gap: '0.45rem', minInlineSize: 540 }}>
            {HOP_PATH.map((node, i) => {
              const isCurr = i === hop;
              const isDone = i < hop;
              const color = OVERHEAD_SPECS.find((o) => o.id === proto)?.color ?? '#C93B22';
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setHop(i)}
                  style={{
                    padding: '0.5rem 0.4rem',
                    borderRadius: 10,
                    border: `1.5px solid ${isCurr ? color : isDone ? 'var(--border-strong)' : 'var(--border-hairline)'}`,
                    background: isCurr ? `color-mix(in srgb, ${color} 13%, var(--surface-elevated))` : 'var(--surface-paper)',
                    flexDirection: 'column',
                    gap: '0.12rem',
                    opacity: i > hop ? 0.65 : 1,
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700 }}>{node.label}</span>
                  <span className="mono" style={{ fontSize: '0.58rem', color: 'var(--ink-tertiary)' }}>{node.role}</span>
                  <span className="mono" style={{ fontSize: '0.6rem', color }}>
                    {proto === 'sr-mpls' ? `${16000 + node.nodeIdx}` : proto === 'usid' ? `:${node.usid}` : proto === 'gsrv6' ? `G:${node.gsid}` : `SL=${Math.max(0, 4 - i)}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Silicon-Dark Register Dissector */}
      <div className="plate plate--silicon" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.04em', color: '#E86A50' }}>
            {proto === 'usid' && '128-BIT IPv6 DA · NEXT-C-SID REGISTER (RFC 9800)'}
            {proto === 'sr-mpls' && '32-BIT MPLS SHIM LABEL STACK (RFC 8660)'}
            {proto === 'srv6' && 'IPv6 DA + SRH ROUTING TYPE 4 (RFC 8754 / 8986)'}
            {proto === 'gsrv6' && '128-BIT DA + REPLACE-C-SID SRH (RFC 9800)'}
          </div>
          <span className="tag" style={{ background: 'rgba(242,239,233,0.1)', color: '#F2EFE9' }}>
            {proto === 'usid' ? '0B SRH' : proto === 'sr-mpls' ? `${mplsState.labels.length * 4}B Stack` : proto === 'srv6' ? `SL=${classicState.sl} · ${classicState.flavor}` : `SI=${gsrv6State.si}`}
          </span>
        </div>

        <div className="diagram-scroll scroll-region" tabIndex={0} role="region" aria-label="Bit-level packet header register">
          {proto === 'usid' && (
            <div>
              <div className="bit-ruler" style={{ minInlineSize: 460 }}>
                <span>0–15</span><span>16–31</span><span>32–47</span><span>48–63</span><span>64–79</span><span>80–95</span><span>96–111</span><span>112–127</span>
              </div>
              <div className="usid-register">
                <div className="usid-slot usid-slot--block">
                  <span className="usid-slot__role">LOC BLOCK</span>
                  <span className="usid-slot__hex">{usidState.block}</span>
                  <span className="usid-slot__bits">32b · RFC 9602</span>
                </div>
                {usidState.slots.map((s, idx) => (
                  <div
                    key={`${idx}-${s.hex}`}
                    className={`usid-slot ${
                      s.kind === 'active'
                        ? 'usid-slot--active'
                        : s.kind === 'arg'
                        ? 'usid-slot--arg'
                        : s.kind === 'empty'
                        ? 'usid-slot--empty'
                        : ''
                    }`}
                  >
                    <span className="usid-slot__role">{s.role}</span>
                    <span className="usid-slot__hex">{s.hex}</span>
                    <span className="usid-slot__bits">{idx === 0 ? 'ACTIVE' : '16b'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {proto === 'sr-mpls' && (
            <div className="label-stack">
              {mplsState.labels.map((l, i) => (
                <div key={`${l.value}-${i}`} className="mpls-shim">
                  <div className={`mpls-field ${l.top ? 'mpls-field--top' : ''}`}>
                    <span className="mpls-field__name">20b Label {l.top ? '(TOP)' : ''}</span>
                    <span className="mpls-field__val">{l.value} · {l.role}</span>
                  </div>
                  <div className="mpls-field">
                    <span className="mpls-field__name">3b TC</span>
                    <span className="mpls-field__val">5</span>
                  </div>
                  <div className="mpls-field">
                    <span className="mpls-field__name">S</span>
                    <span className="mpls-field__val">{l.sBit}</span>
                  </div>
                  <div className="mpls-field">
                    <span className="mpls-field__name">8b TTL</span>
                    <span className="mpls-field__val">{l.ttl}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {proto === 'srv6' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minInlineSize: 440 }}>
              <div style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1.5px solid #42BAAB', background: 'rgba(14,118,104,0.22)' }}>
                <div className="mono" style={{ fontSize: '0.58rem', color: '#9BA2AE' }}>ACTIVE IPv6 DESTINATION ADDRESS (128b)</div>
                <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 600 }}>{classicState.da}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.35rem' }}>
                {classicState.srhList.map((sid, idx) => {
                  const isActive = idx === classicState.sl;
                  const isConsumed = idx > classicState.sl;
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '0.45rem 0.35rem',
                        borderRadius: 6,
                        border: `1px solid ${isActive ? '#42BAAB' : 'rgba(242,239,233,0.14)'}`,
                        background: isActive ? 'rgba(66,186,171,0.2)' : 'var(--silicon-panel)',
                        opacity: isConsumed ? 0.35 : 1,
                        textAlign: 'center',
                      }}
                    >
                      <div className="mono" style={{ fontSize: '0.56rem', color: '#9BA2AE' }}>SRH[{idx}]</div>
                      <div className="mono" style={{ fontSize: '0.68rem', fontWeight: 600 }}>{sid.slice(5, 14)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {proto === 'gsrv6' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minInlineSize: 440 }}>
              <div style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1.5px solid #D66280', background: 'rgba(140,35,66,0.24)' }}>
                <div className="mono" style={{ fontSize: '0.58rem', color: '#9BA2AE' }}>IPv6 DA (Slot [32:63] Replaced via SI={gsrv6State.si})</div>
                <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 600 }}>{gsrv6State.da}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem' }}>
                {gsrv6State.chunks.map((c, idx) => {
                  const active = idx === Math.min(hop, 3);
                  return (
                    <div
                      key={c}
                      style={{
                        padding: '0.45rem',
                        borderRadius: 6,
                        border: `1px solid ${active ? '#D66280' : 'rgba(242,239,233,0.14)'}`,
                        background: active ? 'rgba(214,98,128,0.24)' : 'var(--silicon-panel)',
                        textAlign: 'center',
                      }}
                    >
                      <div className="mono" style={{ fontSize: '0.56rem', color: '#9BA2AE' }}>32b C-SID {idx}</div>
                      <div className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>:{c}:</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mono" style={{ fontSize: '0.74rem', color: '#F2EFE9', padding: '0.4rem 0.65rem', borderRadius: 6, background: 'var(--silicon-panel)', border: '1px solid var(--silicon-border)' }}>
          ALU&gt; {activeOp}
        </div>
      </div>

      {/* Overhead Comparison + Control Plane Matrix */}
      <div className="split-grid split-grid--2">
        <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <strong style={{ fontSize: 'var(--text-sm)' }}>Header Overhead vs Hops</strong>
            <label className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.7rem' }}>
              <span>{hopCount} hops</span>
              <input
                type="range"
                min={2}
                max={12}
                value={hopCount}
                onChange={(e) => setHopCount(Number(e.target.value))}
                style={{ inlineSize: 96, accentColor: '#C93B22' }}
              />
            </label>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {OVERHEAD_SPECS.map((s) => {
              const bytes = computeOverheadBytes(s.id, hopCount);
              const pct = Math.min(100, (bytes / 240) * 100);
              return (
                <div key={s.id} className="bar-row">
                  <span>{s.label}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%`, background: s.color }} />
                  </div>
                  <span style={{ textAlign: 'right' }}>{bytes}B</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <strong style={{ fontSize: 'var(--text-sm)' }}>Control Plane Signaling</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {CONTROL_PROTOCOLS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="rail-btn"
                aria-pressed={activeCtrl === c.id}
                style={activeCtrl === c.id ? { borderColor: c.color, color: c.color, fontWeight: 600 } : undefined}
                onClick={() => setActiveCtrl(c.id)}
              >
                <span className="ink-dot" style={{ background: c.color }} />
                {c.name}
              </button>
            ))}
          </div>
          <div className="metric-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="metric-chip">
              <span className="metric-chip__label">{activeCtrlObj.plane}</span>
              <span className="metric-chip__value" style={{ fontSize: '0.82rem', color: activeCtrlObj.color }}>{activeCtrlObj.rfc}</span>
            </div>
            <div className="metric-chip">
              <span className="metric-chip__label">Advertises</span>
              <span className="metric-chip__value" style={{ fontSize: '0.72rem' }}>{activeCtrlObj.carries}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
