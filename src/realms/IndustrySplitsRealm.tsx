import React, { useState } from 'react';
import { INDUSTRY_SPLITS } from '../data/splits';
import { IconIndustrySplit } from '../components/icons/TelcoIcons';

export const IndustrySplitsRealm: React.FC = () => {
  const [splitIdx, setSplitIdx] = useState(0);
  const split = INDUSTRY_SPLITS[splitIdx];

  return (
    <div className="realm-scroll">
      <div className="realm-head">
        <div>
          <div className="realm-head__kicker">05 · IETF &amp; Vendor Perspectives</div>
          <h1 className="realm-head__title">Industry Fault Lines</h1>
          <div className="realm-head__sub">{split.verdict2026}</div>
        </div>

        <span className={`tag tag--${split.statusKind}`}>{split.statusTag}</span>
      </div>

      {/* Arena Switcher */}
      <div className="seg-group" role="group" aria-label="Select industry split" style={{ alignSelf: 'flex-start' }}>
        {INDUSTRY_SPLITS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="seg-btn"
            aria-pressed={splitIdx === i}
            onClick={() => setSplitIdx(i)}
          >
            {s.shortLabel}
          </button>
        ))}
      </div>

      {/* Visual Split Arena */}
      <div className="split-grid split-grid--2">
        {[split.left, split.right].map((side) => (
          <div
            key={side.tech}
            className="plate"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              borderColor: `color-mix(in srgb, ${side.accent} 40%, var(--border-hairline))`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span className="mono" style={{ fontSize: '0.68rem', color: side.accent, fontWeight: 600 }}>
                {side.camp}
              </span>
              <span className="ink-dot" style={{ background: side.accent }} />
            </div>

            <div>
              <h2 style={{ fontSize: 'var(--text-lg)' }}>{side.tech}</h2>
              <div
                className="mono"
                style={{
                  marginTop: '0.35rem',
                  fontSize: '0.74rem',
                  padding: '0.4rem 0.6rem',
                  borderRadius: 8,
                  background: `color-mix(in srgb, ${side.accent} 10%, var(--surface-paper))`,
                  color: side.accent,
                  border: `1px solid color-mix(in srgb, ${side.accent} 25%, transparent)`,
                }}
              >
                {side.mechanic}
              </div>
            </div>

            {/* Side-by-side miniature schematic packet bars */}
            <div
              className="plate plate--silicon plate--tight"
              style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', overflow: 'hidden' }}
            >
              {split.id === 'usid-vs-gsrv6' && side === split.left && (
                <>
                  <span style={{ padding: '0.28rem 0.45rem', background: '#C93B22', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>5f00:0000</span>
                  <span style={{ padding: '0.28rem 0.4rem', background: '#E86A50', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>0201</span>
                  <span style={{ padding: '0.28rem 0.4rem', background: '#2A303C', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>0202</span>
                  <span style={{ padding: '0.28rem 0.4rem', background: '#2A303C', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>0203</span>
                  <span style={{ marginLeft: 'auto', fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: '#42BAAB' }}>0B SRH</span>
                </>
              )}
              {split.id === 'usid-vs-gsrv6' && side === split.right && (
                <>
                  <span style={{ padding: '0.28rem 0.45rem', background: '#8C2342', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>IPv6 DA</span>
                  <span style={{ padding: '0.28rem 0.45rem', background: '#2A303C', border: '1px dashed #D66280', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>SRH + SI</span>
                  <span style={{ padding: '0.28rem 0.4rem', background: '#2A303C', borderRadius: 4, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>32b×4</span>
                  <span style={{ marginLeft: 'auto', fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: '#D66280' }}>+32B</span>
                </>
              )}
              {split.id !== 'usid-vs-gsrv6' && (
                <div className="mono" style={{ fontSize: '0.68rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', inlineSize: '100%' }}>
                  <span>{side.tech.split(' ')[0]}</span>
                  <span style={{ color: '#9BA2AE' }}>→</span>
                  <span style={{ color: side.accent }}>{side.stats[0].v}</span>
                </div>
              )}
            </div>

            <div className="metric-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {side.stats.map((st) => (
                <div key={st.k} className="metric-chip">
                  <span className="metric-chip__label">{st.k}</span>
                  <span className="metric-chip__value" style={{ fontSize: '0.76rem' }}>{st.v}</span>
                </div>
              ))}
            </div>

            <div>
              <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--ink-tertiary)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                Ecosystem Alignment
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                {side.players.map((pl) => (
                  <span key={pl} className="vendor-chip">
                    <span className="vendor-dot" style={{ background: side.accent }} />
                    {pl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 2026 Synthesis Bar */}
      <div className="plate plate--silicon plate--tight" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <IconIndustrySplit size={18} />
          <span className="mono" style={{ fontSize: '0.74rem' }}>2026 Outcome · {split.verdict2026}</span>
        </div>
        <span className={`tag tag--${split.statusKind}`}>{split.statusTag}</span>
      </div>
    </div>
  );
};
