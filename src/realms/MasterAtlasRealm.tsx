import React, { useMemo, useRef } from 'react';
import {
  LENS_INFO,
  REALM_EDGES,
  REALMS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type ProtocolLens,
  type RealmId,
} from '../data/realms';
import { PacketFlowCanvas, type FlowLink } from '../components/canvas/PacketFlowCanvas';
import { ZoomPanViewport, type ZoomPanHandle } from '../components/canvas/ZoomPanViewport';
import {
  IconArrowRight,
  IconAsicDie,
  IconCoreRouter,
  IconGNodeB,
  IconIetfRfc,
  IconIndustrySplit,
  IconOpticalRoadm,
  IconPacketUsid,
  IconTiLfa,
} from '../components/icons/TelcoIcons';

interface MasterAtlasRealmProps {
  lens: ProtocolLens;
  onChangeLens: (lens: ProtocolLens) => void;
  onNavigate: (id: RealmId) => void;
  isPaused: boolean;
  theme: 'paper' | 'blueprint';
  visited: RealmId[];
}

const stationIcon = (id: RealmId) => {
  switch (id) {
    case 'atlas': return <IconCoreRouter size={22} />;
    case 'first-principles': return <IconTiLfa size={22} />;
    case 'packet-lab': return <IconPacketUsid size={22} />;
    case 'asic-die': return <IconAsicDie size={22} />;
    case 'standards': return <IconIetfRfc size={22} />;
    case 'industry-splits': return <IconIndustrySplit size={22} />;
    case 'mobile-5g': return <IconGNodeB size={22} />;
    case 'optical-dc': return <IconOpticalRoadm size={22} />;
  }
};

export const MasterAtlasRealm: React.FC<MasterAtlasRealmProps> = ({
  lens,
  onChangeLens,
  onNavigate,
  isPaused,
  theme,
  visited,
}) => {
  const zpRef = useRef<ZoomPanHandle>(null);
  const lensMeta = LENS_INFO[lens];

  const links: FlowLink[] = useMemo(() => {
    const colorMap = {
      ip: theme === 'blueprint' ? '#A6B1C2' : '#3B4252',
      mpls: theme === 'blueprint' ? '#E09145' : '#B46218',
      srmpls: theme === 'blueprint' ? '#5CA2DE' : '#1B5E9E',
      srv6: theme === 'blueprint' ? '#42BAAB' : '#0E7668',
      usid: theme === 'blueprint' ? '#E86A50' : '#C93B22',
      split: theme === 'blueprint' ? '#D66280' : '#8C2342',
      optical: '#0B7A75',
    };

    return REALM_EDGES.map((e, idx) => {
      const a = REALMS.find((r) => r.id === e.from)!;
      const b = REALMS.find((r) => r.id === e.to)!;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const curve = idx % 2 === 0 ? 0.12 : -0.1;
      const useLensColor = e.to === 'atlas' || e.from === 'first-principles' || e.from === 'packet-lab';
      return {
        id: `${e.from}-${e.to}`,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        cx: midX - dy * curve,
        cy: midY + dx * curve,
        color: useLensColor ? lensMeta.color : colorMap[e.colorKey],
        dashed: e.colorKey === 'split',
        label: e.label,
        packetCount: a.hub || b.hub ? 2 : 1,
      };
    });
  }, [lensMeta.color, theme]);

  const handleStationClick = (id: RealmId, x: number, y: number) => {
    if (id === 'atlas') {
      zpRef.current?.flyTo(x, y, 0.95, true);
      onNavigate('packet-lab');
      return;
    }
    zpRef.current?.flyTo(x, y, 1.35, true);
    window.setTimeout(() => onNavigate(id), 180);
  };

  return (
    <div className="workspace workspace--spatial">
      {/* Compact floating HUD: Title + Global Protocol Lens */}
      <div className="atlas-hud">
        <div className="atlas-title-card">
          <h1>Segment Routing Atlas</h1>
          <div className="atlas-title-card__sub">
            {visited.length}/8 realms · Pan, pinch-zoom &amp; tap any station
          </div>
        </div>

        <div className="seg-group" role="group" aria-label="Global Protocol Lens">
          {(['legacy', 'sr-mpls', 'srv6', 'usid'] as ProtocolLens[]).map((p) => (
            <button
              key={p}
              type="button"
              className="seg-btn"
              aria-pressed={lens === p}
              onClick={() => onChangeLens(p)}
              style={lens === p ? { color: LENS_INFO[p].color } : undefined}
            >
              <span className="ink-dot" style={{ background: LENS_INFO[p].color }} />
              {LENS_INFO[p].short}
            </button>
          ))}
        </div>
      </div>

      {/* Live spatial world */}
      <ZoomPanViewport ref={zpRef} worldWidth={WORLD_WIDTH} worldHeight={WORLD_HEIGHT}>
        {/* Subtle topographic rings around the central hub (no grid lines) */}
        <svg
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          aria-hidden="true"
        >
          <circle
            cx={800}
            cy={520}
            r={305}
            fill="none"
            stroke={theme === 'blueprint' ? 'rgba(237,234,226,0.06)' : 'rgba(21,24,30,0.05)'}
            strokeWidth="1.5"
            strokeDasharray="6 10"
          />
          <circle
            cx={800}
            cy={520}
            r={470}
            fill="none"
            stroke={theme === 'blueprint' ? 'rgba(237,234,226,0.045)' : 'rgba(21,24,30,0.04)'}
            strokeWidth="1.5"
          />
        </svg>

        <PacketFlowCanvas
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          links={links}
          lens={lens}
          isPaused={isPaused}
          theme={theme}
        />

        {REALMS.map((r) => {
          const isHub = Boolean(r.hub);
          const isSeen = visited.includes(r.id);
          return (
            <button
              key={r.id}
              type="button"
              data-interactive="true"
              className={`atlas-station ${isHub ? 'atlas-station--hub' : ''}`}
              style={{
                left: r.x,
                top: r.y,
                '--station-accent': isHub ? lensMeta.color : r.accent,
              } as React.CSSProperties}
              onClick={() => handleStationClick(r.id, r.x, r.y)}
              aria-label={`Enter ${r.title}: ${r.formula}`}
            >
              <div className="atlas-station__top">
                <div className="atlas-station__icon">{stationIcon(r.id)}</div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.15rem' }}>
                  <span className="atlas-station__index">{r.index}</span>
                  {isHub ? (
                    <span className="tag" style={{ background: lensMeta.color, color: '#FDFCF9' }}>
                      {lensMeta.short}
                    </span>
                  ) : isSeen ? (
                    <span className="tag tag--rfc">✓</span>
                  ) : null}
                </div>
              </div>

              <div className="atlas-station__title">{r.title}</div>
              <div className="atlas-station__meta">{r.formula}</div>

              {isHub ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.35rem',
                    marginTop: '0.25rem',
                    paddingTop: '0.45rem',
                    borderTop: '1px solid rgba(242,239,233,0.14)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.64rem',
                  }}
                >
                  <div><span style={{ opacity: 0.55 }}>HDR </span>{lensMeta.headerBytes}</div>
                  <div><span style={{ opacity: 0.55 }}>SRH </span>{lensMeta.srhBytes}</div>
                  <div><span style={{ opacity: 0.55 }}>CORE </span>{lensMeta.coreState}</div>
                  <div><span style={{ opacity: 0.55 }}>LKP </span>{lensMeta.lookupBits}</div>
                </div>
              ) : (
                <div className="atlas-station__bar">
                  <span>{r.tags[0]}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    OPEN <IconArrowRight size={13} />
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </ZoomPanViewport>

      {/* Bottom-left live telemetry chip */}
      <div className="atlas-legend">
        <span className="ink-dot" style={{ background: lensMeta.color }} />
        <span><strong>{lensMeta.label}</strong></span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>{lensMeta.headerBytes}</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>Core: {lensMeta.coreState}</span>
      </div>
    </div>
  );
};
