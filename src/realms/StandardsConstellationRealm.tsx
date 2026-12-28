import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STANDARDS, type StandardStatus } from '../data/standards';
import { IconArrowRight } from '../components/icons/TelcoIcons';

const ERAS = [
  { id: 'all', label: 'All Eras', check: () => true },
  { id: '2018-21', label: '2018–21 Core', check: (y: number) => y <= 2021 },
  { id: '2022-24', label: '2022–24 Scale', check: (y: number) => y >= 2022 && y <= 2024 },
  { id: '2025-26', label: '2025–26 Latest', check: (y: number) => y >= 2025 },
];

export const StandardsConstellationRealm: React.FC = () => {
  const [status, setStatus] = useState<'all' | StandardStatus>('all');
  const [eraId, setEraId] = useState('all');
  const [selectedId, setSelectedId] = useState('rfc9800');

  const selected = STANDARDS.find((s) => s.id === selectedId) ?? STANDARDS[0];

  const counts = useMemo(
    () => ({
      all: STANDARDS.length,
      rfc: STANDARDS.filter((s) => s.status === 'rfc').length,
      draft: STANDARDS.filter((s) => s.status === 'draft').length,
      stopped: STANDARDS.filter((s) => s.status === 'stopped').length,
    }),
    []
  );

  const visible = useMemo(() => {
    const era = ERAS.find((e) => e.id === eraId) ?? ERAS[0];
    return STANDARDS.filter((s) => (status === 'all' || s.status === status) && era.check(s.year)).sort(
      (a, b) => a.year - b.year || a.code.localeCompare(b.code)
    );
  }, [eraId, status]);

  const buildsOn = useMemo(
    () => STANDARDS.filter((n) => n.links.includes(selected.id)),
    [selected.id]
  );

  const enables = useMemo(
    () => selected.links.map((id) => STANDARDS.find((n) => n.id === id)).filter(Boolean) as typeof STANDARDS,
    [selected.links]
  );

  return (
    <div className="story-stage">
      <section className="chapter-hero" style={{ '--chapter-accent': '#0E7668' } as React.CSSProperties}>
        <div className="chapter-kicker">06 · Complete IETF Map (2018–2026)</div>
        <h1 className="chapter-title">Every RFC, draft &amp; stopped idea.</h1>
        <p className="chapter-lead">
          No microscopic chart to pinch-zoom — tap any standard card below to trace what it builds on and what came next.
        </p>
      </section>

      {/* Big Status Filter Buttons */}
      <div className="choice-grid choice-grid--4">
        {([
          ['all', `All Specs (${counts.all})`, 'Complete 2018–2026 list', '#14171E'],
          ['rfc', `Live RFCs (${counts.rfc})`, 'Published IETF standards', '#0E7668'],
          ['draft', `2026 Drafts (${counts.draft})`, 'Active work in progress', '#B46218'],
          ['stopped', `Halted / Merged (${counts.stopped})`, 'Stopped or absorbed ideas', '#8C2342'],
        ] as ['all' | StandardStatus, string, string, string][]).map(([id, title, sub, color]) => (
          <button
            key={id}
            type="button"
            className="choice-btn"
            aria-pressed={status === id}
            style={{ '--btn-accent': color } as React.CSSProperties}
            onClick={() => setStatus(id)}
          >
            <span className="choice-btn__title">
              <span className="ink-dot" style={{ background: color }} />
              {title}
            </span>
            <span className="choice-btn__sub">{sub}</span>
          </button>
        ))}
      </div>

      {/* Selected Standard Live Dependency Inspector */}
      <AnimatePresence mode="wait">
        <motion.section
          key={selected.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="plate plate--silicon"
        >
          <div className="plate-head">
            <div>
              <div className="mono" style={{ fontSize: 'var(--text-mono-sm)', color: '#ABB2BF' }}>
                {selected.wg} WG · {selected.year}
              </div>
              <h2 className="plate-title" style={{ color: '#F4F1EB', marginTop: '0.2rem' }}>
                {selected.code} — {selected.name}
              </h2>
            </div>
            <span className={`tag tag--${selected.status}`}>
              {selected.status === 'rfc' ? 'RFC STANDARD' : selected.status === 'draft' ? '2026 DRAFT' : 'STOPPED / MERGED'}
            </span>
          </div>

          <div style={{ fontSize: 'var(--text-base)', color: '#F4F1EB' }}>
            {selected.role}
          </div>

          <div className="split-2">
            <div>
              <div className="mono" style={{ fontSize: '0.78rem', color: '#ABB2BF', marginBottom: '0.45rem' }}>
                BUILDS ON
              </div>
              <div className="action-row">
                {buildsOn.length === 0 ? (
                  <span style={{ fontSize: 'var(--text-sm)', color: '#ABB2BF' }}>Root foundational spec</span>
                ) : (
                  buildsOn.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="action-btn"
                      style={{ background: 'var(--silicon-panel)', color: '#F4F1EB', borderColor: 'var(--silicon-border)' }}
                      onClick={() => setSelectedId(b.id)}
                    >
                      {b.code.startsWith('RFC ') ? b.code : b.name}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div>
              <div className="mono" style={{ fontSize: '0.78rem', color: '#ABB2BF', marginBottom: '0.45rem' }}>
                ENABLES / LED TO
              </div>
              <div className="action-row">
                {enables.length === 0 ? (
                  <span style={{ fontSize: 'var(--text-sm)', color: '#ABB2BF' }}>Latest leaf specification</span>
                ) : (
                  enables.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      className="action-btn"
                      style={{ background: '#0E7668', color: '#FFFFFF', borderColor: 'transparent' }}
                      onClick={() => setSelectedId(e.id)}
                    >
                      {e.code.startsWith('RFC ') ? e.code : e.name} <IconArrowRight size={15} />
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.section>
      </AnimatePresence>

      {/* Era Quick Filter Pills */}
      <div className="action-row">
        {ERAS.map((e) => (
          <button
            key={e.id}
            type="button"
            className={`action-btn ${eraId === e.id ? 'action-btn--primary' : ''}`}
            onClick={() => setEraId(e.id)}
          >
            {e.label}
          </button>
        ))}
      </div>

      {/* Large Readable Cards Grid */}
      <div className="rfc-grid">
        {visible.map((node) => {
          const isSel = node.id === selected.id;
          return (
            <button
              key={node.id}
              type="button"
              className={`rfc-card ${node.status === 'draft' ? 'rfc-card--draft' : node.status === 'stopped' ? 'rfc-card--stopped' : ''} ${isSel ? 'rfc-card--selected' : ''}`}
              onClick={() => setSelectedId(node.id)}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong className="mono" style={{ fontSize: 'var(--text-mono-md)' }}>{node.code}</strong>
                <span className={`tag tag--${node.status}`} style={{ padding: '0.12rem 0.5rem', fontSize: '0.74rem' }}>
                  {node.year}
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-base)' }}>
                {node.name}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                {node.wg} · {node.role}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
