import React, { useMemo, useRef, useState } from 'react';
import {
  CONSTELLATION_H,
  CONSTELLATION_W,
  STANDARDS,
  type StandardStatus,
} from '../data/standards';
import { ZoomPanViewport, type ZoomPanHandle } from '../components/canvas/ZoomPanViewport';

interface StandardsConstellationRealmProps {
  theme: 'paper' | 'blueprint';
}

const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

export const StandardsConstellationRealm: React.FC<StandardsConstellationRealmProps> = ({ theme }) => {
  const [filter, setFilter] = useState<'all' | StandardStatus>('all');
  const [selectedId, setSelectedId] = useState<string>('rfc9800');
  const zpRef = useRef<ZoomPanHandle>(null);

  const selected = STANDARDS.find((s) => s.id === selectedId) ?? STANDARDS[0];

  const relatedIds = useMemo(() => {
    const set = new Set<string>([selected.id]);
    for (const target of selected.links) set.add(target);
    for (const node of STANDARDS) {
      if (node.links.includes(selected.id)) set.add(node.id);
    }
    return set;
  }, [selected]);

  const edges = useMemo(() => {
    const out: { id: string; x1: number; y1: number; x2: number; y2: number; status: StandardStatus; active: boolean }[] = [];
    for (const n of STANDARDS) {
      for (const toId of n.links) {
        const dest = STANDARDS.find((s) => s.id === toId);
        if (!dest) continue;
        const active = n.id === selected.id || dest.id === selected.id;
        out.push({
          id: `${n.id}-${dest.id}`,
          x1: n.x,
          y1: n.y,
          x2: dest.x,
          y2: dest.y,
          status: dest.status === 'stopped' || n.status === 'stopped' ? 'stopped' : dest.status,
          active,
        });
      }
    }
    return out;
  }, [selected.id]);

  const countRfc = STANDARDS.filter((s) => s.status === 'rfc').length;
  const countDraft = STANDARDS.filter((s) => s.status === 'draft').length;
  const countStopped = STANDARDS.filter((s) => s.status === 'stopped').length;

  return (
    <div className="workspace workspace--spatial">
      {/* Compact top filter bar */}
      <div className="atlas-hud">
        <div className="atlas-title-card">
          <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--ink-tertiary)', textTransform: 'uppercase' }}>
            04 · IETF Timeline (2018–2026)
          </div>
          <h1>Standards Constellation</h1>
        </div>

        <div className="seg-group" role="group" aria-label="Filter standards by status">
          <button type="button" className="seg-btn" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
            All ({STANDARDS.length})
          </button>
          <button type="button" className="seg-btn" aria-pressed={filter === 'rfc'} onClick={() => setFilter('rfc')}>
            <span className="ink-dot" style={{ background: 'var(--status-rfc)' }} />
            RFC ({countRfc})
          </button>
          <button type="button" className="seg-btn" aria-pressed={filter === 'draft'} onClick={() => setFilter('draft')}>
            <span className="ink-dot" style={{ background: 'var(--status-draft)' }} />
            Draft ({countDraft})
          </button>
          <button type="button" className="seg-btn" aria-pressed={filter === 'stopped'} onClick={() => setFilter('stopped')}>
            <span className="ink-dot" style={{ background: 'var(--status-stopped)' }} />
            Halted ({countStopped})
          </button>
        </div>
      </div>

      {/* Zoomable constellation */}
      <ZoomPanViewport ref={zpRef} worldWidth={CONSTELLATION_W} worldHeight={CONSTELLATION_H} minScale={0.2} maxScale={2.0}>
        {/* Timeline year markers positioned cleanly at top edge */}
        <svg width={CONSTELLATION_W} height={CONSTELLATION_H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {YEARS.map((y, idx) => {
            const x = 130 + idx * 158;
            return (
              <g key={y}>
                <line
                  x1={x}
                  y1={28}
                  x2={x}
                  y2={CONSTELLATION_H - 18}
                  stroke={theme === 'blueprint' ? 'rgba(237,234,226,0.06)' : 'rgba(21,24,30,0.05)'}
                  strokeWidth={1}
                  strokeDasharray="4 6"
                />
                <text
                  x={x}
                  y={18}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={theme === 'blueprint' ? '#848C9A' : '#6C727E'}
                >
                  {y}
                </text>
              </g>
            );
          })}

          {/* Dependency Arcs */}
          {edges.map((e) => {
            const strokeColor =
              e.status === 'stopped'
                ? theme === 'blueprint' ? '#D66280' : '#8C2342'
                : e.status === 'draft'
                ? theme === 'blueprint' ? '#E09145' : '#B46218'
                : theme === 'blueprint' ? '#42BAAB' : '#0E7668';
            return (
              <path
                key={e.id}
                d={`M ${e.x1} ${e.y1} C ${(e.x1 + e.x2) / 2} ${e.y1}, ${(e.x1 + e.x2) / 2} ${e.y2}, ${e.x2} ${e.y2}`}
                fill="none"
                stroke={strokeColor}
                strokeWidth={e.active ? 2.4 : 1.15}
                strokeOpacity={e.active ? 0.92 : 0.22}
                strokeDasharray={e.status === 'draft' ? '5 4' : e.status === 'stopped' ? '3 3' : undefined}
              />
            );
          })}
        </svg>

        {STANDARDS.map((node) => {
          const isSelected = node.id === selected.id;
          const matchesFilter = filter === 'all' || node.status === filter;
          const dim = !matchesFilter || (filter === 'all' && !relatedIds.has(node.id));
          return (
            <button
              key={node.id}
              type="button"
              data-interactive="true"
              className={`std-node std-node--${node.status} ${isSelected ? 'std-node--selected' : ''} ${dim ? 'std-node--dim' : ''}`}
              style={{ left: node.x, top: node.y }}
              onClick={() => setSelectedId(node.id)}
            >
              <span className="std-node__id">{node.code}</span>
              <span className="std-node__name">{node.name}</span>
            </button>
          );
        })}
      </ZoomPanViewport>

      {/* Bottom-left Compact Blueprint Card (No Paragraphs) */}
      <div
        className="plate plate--tight"
        style={{
          position: 'absolute',
          left: 'max(0.75rem, env(safe-area-inset-left, 0px))',
          bottom: 'calc(var(--dock-h) + env(safe-area-inset-bottom, 0px) + 1rem)',
          zIndex: 24,
          maxInlineSize: 'min(360px, calc(100dvw - 5.2rem))',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.3rem',
          background: 'var(--surface-glass)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <strong className="mono" style={{ fontSize: '0.84rem' }}>{selected.code}</strong>
          <span className={`tag tag--${selected.status}`}>
            {selected.status === 'rfc' ? 'RFC' : selected.status === 'draft' ? '2026 DRAFT' : 'STOPPED / MERGED'}
          </span>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.92rem' }}>
          {selected.name}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--ink-secondary)' }}>
          <span className="tag tag--neutral">{selected.wg}</span>
          <span className="tag tag--neutral">{selected.year}</span>
          <span className="tag tag--neutral">{selected.role}</span>
        </div>
      </div>
    </div>
  );
};
