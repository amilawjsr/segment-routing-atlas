import React, { useEffect, useState } from 'react';
import { ASIC_METRICS, ASIC_STAGES, SILICON_PROFILES } from '../data/silicon';
import { type PacketProto } from '../data/protocols';
import { IconAsicDie, IconPause, IconPlay, IconStepForward } from '../components/icons/TelcoIcons';

interface AsicPipelineRealmProps {
  isPaused: boolean;
}

export const AsicPipelineRealm: React.FC<AsicPipelineRealmProps> = ({ isPaused }) => {
  const [proto, setProto] = useState<PacketProto>('usid');
  const [stageIdx, setStageIdx] = useState(3); // start highlighting Rewrite / Barrel Shifter
  const [vendorId, setVendorId] = useState('silicon-one');
  const [autoRun, setAutoRun] = useState(true);

  useEffect(() => {
    if (!autoRun || isPaused) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setStageIdx((s) => (s + 1) % ASIC_STAGES.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, [autoRun, isPaused]);

  const stage = ASIC_STAGES[stageIdx];
  const metrics = ASIC_METRICS[proto];
  const profile = SILICON_PROFILES.find((p) => p.id === vendorId) ?? SILICON_PROFILES[0];

  return (
    <div className="realm-scroll">
      <div className="realm-head">
        <div>
          <div className="realm-head__kicker">03 · Router Hardware &amp; NPU Silicon</div>
          <h1 className="realm-head__title">Inside the Packet ASIC Die</h1>
          <div className="realm-head__sub">
            Chassis → Line Card → 6-Stage Silicon Pipeline · {profile.chip}
          </div>
        </div>

        <div className="seg-group" role="group" aria-label="ASIC Packet Mode">
          {([
            ['sr-mpls', 'SR-MPLS'],
            ['usid', 'uSID'],
            ['gsrv6', 'G-SRv6'],
            ['srv6', 'SRv6 128b'],
          ] as [PacketProto, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="seg-btn"
              aria-pressed={proto === id}
              onClick={() => setProto(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Lithographic ASIC Die Floorplan */}
      <div className="plate plate--silicon" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <IconAsicDie size={20} />
            <span className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.04em' }}>
              SILICON PIPELINE · {metrics.passes} · {metrics.headerLabel}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              className="rail-btn"
              style={{ background: 'var(--silicon-panel)', color: '#F2EFE9', borderColor: 'var(--silicon-border)' }}
              onClick={() => setAutoRun((r) => !r)}
              aria-label={autoRun ? 'Pause ASIC pulse' : 'Play ASIC pulse'}
            >
              {autoRun ? <IconPause size={14} /> : <IconPlay size={14} />}
              <span>{autoRun ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="rail-btn"
              style={{ background: '#C93B22', color: '#FDFCF9', borderColor: 'transparent' }}
              onClick={() => setStageIdx((s) => (s + 1) % ASIC_STAGES.length)}
            >
              <IconStepForward size={14} />
              <span>Clock +1</span>
            </button>
          </div>
        </div>

        <div className="stage-track">
          {ASIC_STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.id}
                type="button"
                className={`stage-node ${active ? 'stage-node--active' : ''}`}
                style={{ '--stage-accent': st.accent } as React.CSSProperties}
                onClick={() => setStageIdx(idx)}
              >
                <div style={{ inlineSize: '100%', display: 'flex', justifyContent: 'space-between' }}>
                  <span className="stage-node__num">STG {st.num}</span>
                  <span className="mono" style={{ fontSize: '0.58rem', color: st.accent }}>
                    {st.cycles[proto]} clk
                  </span>
                </div>
                <div className="stage-node__name">{st.name}</div>
                <div className="stage-node__op">{st.detailChip[proto]}</div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Micro-Execution Reticle */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.65rem',
            padding: '0.7rem',
            borderRadius: 10,
            background: 'var(--silicon-panel)',
            border: `1px solid ${stage.accent}`,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: '0.6rem', color: stage.accent }}>
              STAGE {stage.num} · {stage.shortRole}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 600, marginTop: '0.1rem' }}>
              {stage.name}
            </div>
            <div className="mono" style={{ fontSize: '0.74rem', marginTop: '0.25rem', color: '#F2EFE9' }}>
              {stage.ops[proto]}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.35rem' }}>
            <div className="bar-row" style={{ gridTemplateColumns: '88px 1fr 48px', color: '#9BA2AE' }}>
              <span>Lookup Bits</span>
              <div className="bar-track" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'transparent' }}>
                <div className="bar-fill" style={{ width: `${(metrics.lookupWidth / 128) * 100}%`, background: '#E86A50' }} />
              </div>
              <span style={{ color: '#F2EFE9', textAlign: 'right' }}>{metrics.lookupWidth}b</span>
            </div>
            <div className="bar-row" style={{ gridTemplateColumns: '88px 1fr 48px', color: '#9BA2AE' }}>
              <span>Parse Load</span>
              <div className="bar-track" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'transparent' }}>
                <div className="bar-fill" style={{ width: `${metrics.parseDepth}%`, background: '#5CA2DE' }} />
              </div>
              <span style={{ color: '#F2EFE9', textAlign: 'right' }}>{metrics.parseDepth}%</span>
            </div>
            <div className="bar-row" style={{ gridTemplateColumns: '88px 1fr 48px', color: '#9BA2AE' }}>
              <span>TCAM Eff.</span>
              <div className="bar-track" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'transparent' }}>
                <div className="bar-fill" style={{ width: `${metrics.tcamScore}%`, background: '#42BAAB' }} />
              </div>
              <span style={{ color: '#F2EFE9', textAlign: 'right' }}>{metrics.tcamScore}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Vendor Merchant & Custom Silicon Matrix */}
      <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <strong style={{ fontSize: 'var(--text-sm)' }}>Production Silicon Architectures</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {SILICON_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                className="rail-btn"
                aria-pressed={vendorId === p.id}
                style={vendorId === p.id ? { borderColor: p.accent, color: p.accent, fontWeight: 600 } : undefined}
                onClick={() => setVendorId(p.id)}
              >
                <span className="ink-dot" style={{ background: p.accent }} />
                {p.vendor}
              </button>
            ))}
          </div>
        </div>

        <div className="metric-row">
          <div className="metric-chip">
            <span className="metric-chip__label">Device</span>
            <span className="metric-chip__value" style={{ fontSize: '0.82rem', color: profile.accent }}>{profile.chip}</span>
          </div>
          <div className="metric-chip">
            <span className="metric-chip__label">Capacity</span>
            <span className="metric-chip__value">{profile.throughput}</span>
          </div>
          <div className="metric-chip">
            <span className="metric-chip__label">NEXT-CSID (uSID)</span>
            <span className="metric-chip__value" style={{ fontSize: '0.76rem', color: 'var(--status-rfc)' }}>{profile.uSidSupport}</span>
          </div>
          <div className="metric-chip">
            <span className="metric-chip__label">REPLACE-CSID (G-SID)</span>
            <span className="metric-chip__value" style={{ fontSize: '0.76rem' }}>{profile.gSidSupport}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
