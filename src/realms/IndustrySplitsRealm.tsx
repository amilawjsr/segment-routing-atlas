import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { INDUSTRY_SPLITS } from '../data/splits';
import { IconIndustrySplit } from '../components/icons/TelcoIcons';

interface IndustrySplitsRealmProps {
  isPaused: boolean;
}

export const IndustrySplitsRealm: React.FC<IndustrySplitsRealmProps> = ({ isPaused }) => {
  const [splitIdx, setSplitIdx] = useState(0);
  const split = INDUSTRY_SPLITS[splitIdx];

  const renderVisualDiagram = (side: 'left' | 'right') => {
    const isLeft = side === 'left';
    const data = isLeft ? split.left : split.right;

    if (split.id === 'usid-vs-gsrv6') {
      return isLeft ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
          <span className="tag" style={{ background: '#C93B22', color: '#FFFFFF' }}>5f00:0000</span>
          <motion.span
            animate={isPaused ? undefined : { x: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="tag"
            style={{ background: '#F07358', color: '#14171E' }}
          >
            0201
          </motion.span>
          <span className="tag" style={{ background: '#2A313E', color: '#F4F1EB' }}>0202</span>
          <span className="tag" style={{ background: '#2A313E', color: '#F4F1EB' }}>0203</span>
          <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.85rem', color: '#4BC6B6', fontWeight: 700 }}>
            0B SRH
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
          <span className="tag" style={{ background: '#8C2342', color: '#FFFFFF' }}>IPv6 DA</span>
          <span className="tag" style={{ background: '#2A313E', color: '#F4F1EB', border: '1px dashed #DF6C8B' }}>SRH + SI</span>
          <span className="tag" style={{ background: '#2A313E', color: '#F4F1EB' }}>32b × 4</span>
          <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.85rem', color: '#DF6C8B', fontWeight: 700 }}>
            +32B SRH
          </span>
        </div>
      );
    }

    if (split.id === '6man-crh') {
      return isLeft ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="tag" style={{ background: '#0E7668', color: '#FFFFFF' }}>H.Encaps Outer IPv6</span>
          <span className="mono" style={{ fontSize: '0.85rem', color: '#4BC6B6', fontWeight: 700 }}>RFC 8200 SAFE ✓</span>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="tag" style={{ background: '#8C2342', color: '#FFFFFF' }}>H.Insert / CRH</span>
          <span className="mono" style={{ fontSize: '0.85rem', color: '#DF6C8B', fontWeight: 700 }}>STOPPED / EXPIRED</span>
        </div>
      );
    }

    if (split.id === 'slice-vs-vtn') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <motion.div
            style={{ height: 10, borderRadius: 99, background: data.accent, opacity: 0.9 }}
            animate={isPaused ? undefined : isLeft ? { scaleX: [0.85, 1, 0.85] } : { opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
          <span className="mono" style={{ fontSize: '0.82rem', color: '#F4F1EB' }}>
            {isLeft ? 'Logical IGP Topology · Shared Links' : 'Dedicated FlexE / Queue Hard Pipe'}
          </span>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
        <span className="tag" style={{ background: data.accent, color: '#FFFFFF' }}>
          {isLeft ? 'IPv6 Native End-to-End' : 'MPLS 4B Sub-Stack'}
        </span>
        <span className="mono" style={{ fontSize: '0.84rem', color: '#F4F1EB', fontWeight: 600 }}>
          {isLeft ? 'uSID + Apps' : 'RFC 9994 MNA'}
        </span>
      </div>
    );
  };

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#8C2342' } as React.CSSProperties}>
        <div className="chapter-kicker">05 · Vendor &amp; IETF Perspectives</div>
        <h1 className="chapter-title">Where the industry disagreed.</h1>
        <p className="chapter-lead">
          Four major architectural debates shaped Segment Routing between Cisco, Huawei, Juniper, and the IETF — see both sides and the 2026 outcome.
        </p>
      </section>

      {/* Big 4-Arena Selector */}
      <div className="choice-grid choice-grid--4">
        {INDUSTRY_SPLITS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="choice-btn"
            aria-pressed={splitIdx === i}
            style={{ '--btn-accent': '#8C2342' } as React.CSSProperties}
            onClick={() => setSplitIdx(i)}
          >
            <span className="choice-btn__title">{s.shortLabel}</span>
            <span className="choice-btn__sub">{s.statusTag}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={split.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div className="split-2">
            {([
              { key: 'left' as const, data: split.left },
              { key: 'right' as const, data: split.right },
            ]).map(({ key, data }) => (
              <section
                key={data.tech}
                className="plate"
                style={{ borderColor: `color-mix(in srgb, ${data.accent} 42%, var(--border-hairline))` }}
              >
                <div className="plate-head">
                  <span className="mono" style={{ fontSize: 'var(--text-mono-sm)', fontWeight: 700, color: data.accent }}>
                    {data.camp}
                  </span>
                  <span className="ink-dot" style={{ background: data.accent }} />
                </div>

                <div>
                  <h2 style={{ fontSize: 'var(--text-xl)' }}>{data.tech}</h2>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginTop: '0.25rem' }}>
                    {data.mechanic}
                  </p>
                </div>

                {/* Animated Mini Packet / Mechanic Plate */}
                <div className="plate plate--silicon" style={{ padding: '0.9rem 1rem' }}>
                  {renderVisualDiagram(key)}
                </div>

                <div className="kpi-grid kpi-grid--3">
                  {data.stats.map((st) => (
                    <div key={st.k} className="kpi-card">
                      <span className="kpi-card__label">{st.k}</span>
                      <span className="kpi-card__value" style={{ fontSize: 'var(--text-base)' }}>{st.v}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {data.players.map((pl) => (
                    <span key={pl} className="vendor-pill">
                      <span className="ink-dot" style={{ background: data.accent, inlineSize: 8, blockSize: 8 }} />
                      {pl}
                    </span>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="callout-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <IconIndustrySplit size={22} />
              <span><strong>2026 Outcome:</strong> {split.verdict2026}</span>
            </div>
            <span className={`tag tag--${split.statusKind}`}>{split.statusTag}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
