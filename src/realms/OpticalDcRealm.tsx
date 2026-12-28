import React, { useMemo, useState } from 'react';
import { PacketFlowCanvas, type FlowLink } from '../components/canvas/PacketFlowCanvas';
import {
  IconDataCenterClos,
  IconOpticalRoadm,
  IconPluggableZR,
} from '../components/icons/TelcoIcons';

interface OpticalDcRealmProps {
  isPaused: boolean;
  theme: 'paper' | 'blueprint';
}

type FabricMode = 'vxlan' | 'srv6-dc' | 'ai-gpu';

const LAMBDAS = [
  { id: 'λ1', nm: '1530.3nm', cap: '800G', color: '#0B7A75', slice: 'SRv6 Backbone' },
  { id: 'λ2', nm: '1534.2nm', cap: '400G', color: '#1D63B8', slice: '5G uRLLC' },
  { id: 'λ3', nm: '1542.9nm', cap: '400G', color: '#C66A12', slice: 'AI DCI Sync' },
  { id: 'λ4', nm: '1550.1nm', cap: '800G', color: '#B92E34', slice: 'Protected Rest' },
];

export const OpticalDcRealm: React.FC<OpticalDcRealmProps> = ({ isPaused, theme }) => {
  const [routedOptical, setRoutedOptical] = useState(true);
  const [fabric, setFabric] = useState<FabricMode>('ai-gpu');

  const opticalLinks: FlowLink[] = useMemo(() => {
    if (routedOptical) {
      return LAMBDAS.map((l, idx) => ({
        id: l.id,
        x1: 120,
        y1: 125,
        x2: 410,
        y2: 125,
        cx: 265,
        cy: 75 + idx * 34,
        color: l.color,
        packetCount: 1,
      })).concat(
        LAMBDAS.map((l, idx) => ({
          id: `${l.id}-b`,
          x1: 410,
          y1: 125,
          x2: 700,
          y2: 125,
          cx: 555,
          cy: 75 + idx * 34,
          color: l.color,
          packetCount: 1,
        }))
      );
    }
    return [
      { id: 'r1-otn', x1: 95, y1: 125, x2: 245, y2: 125, color: '#B46218', packetCount: 1 },
      { id: 'otn-rdm', x1: 245, y1: 125, x2: 410, y2: 125, color: '#0B7A75', packetCount: 1 },
      { id: 'rdm-otn2', x1: 410, y1: 125, x2: 575, y2: 125, color: '#0B7A75', packetCount: 1 },
      { id: 'otn2-r2', x1: 575, y1: 125, x2: 725, y2: 125, color: '#B46218', packetCount: 1 },
    ];
  }, [routedOptical]);

  const dcColor = fabric === 'ai-gpu' ? '#C93B22' : fabric === 'srv6-dc' ? '#0E7668' : '#3B4252';

  return (
    <div className="realm-scroll">
      <div className="realm-head">
        <div>
          <div className="realm-head__kicker">07 · Photonic Transport &amp; Cloud Fabrics</div>
          <h1 className="realm-head__title">IPoDWDM Optical &amp; AI Clos Fabrics</h1>
          <div className="realm-head__sub">
            {routedOptical ? '400G/800G Coherent ZR+ inside router port · Open Line System' : 'Legacy Grey Optics → External Transponder → OTN → ROADM'}
          </div>
        </div>

        <div className="seg-group" role="group" aria-label="Optical transport architecture">
          <button type="button" className="seg-btn" aria-pressed={!routedOptical} onClick={() => setRoutedOptical(false)}>
            Legacy OTN
          </button>
          <button type="button" className="seg-btn" aria-pressed={routedOptical} onClick={() => setRoutedOptical(true)}>
            Routed Optical (ZR+)
          </button>
        </div>
      </div>

      {/* Section A: Optical DWDM Layer Collapse */}
      <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
            <IconOpticalRoadm size={18} />
            DWDM C-Band Photonic Convergence
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {LAMBDAS.map((l) => (
              <span key={l.id} className="lambda-pill">
                <span className="ink-dot" style={{ background: l.color }} />
                {l.id} {l.cap}
              </span>
            ))}
          </div>
        </div>

        <div className="diagram-scroll scroll-region" tabIndex={0} role="region" aria-label="IPoDWDM optical topology">
          <div style={{ position: 'relative', width: 820, height: 225, marginInline: 'auto' }}>
            <PacketFlowCanvas
              width={820}
              height={225}
              links={opticalLinks}
              lens={routedOptical ? 'usid' : 'legacy'}
              isPaused={isPaused}
              theme={theme}
            />

            {(routedOptical
              ? [
                  { x: 120, y: 125, title: 'SRv6 Router A', sub: '800G ZR+ Plug', icon: <IconPluggableZR size={16} />, border: '#0B7A75' },
                  { x: 410, y: 125, title: 'OLS / ROADM', sub: 'Flex-Grid C-Band', icon: <IconOpticalRoadm size={16} />, border: '#1D63B8' },
                  { x: 700, y: 125, title: 'SRv6 Router B', sub: '800G ZR+ Plug', icon: <IconPluggableZR size={16} />, border: '#0B7A75' },
                ]
              : [
                  { x: 95, y: 125, title: 'Router A', sub: 'Grey Optics', icon: null, border: '#3B4252' },
                  { x: 245, y: 125, title: 'OTN Shelf', sub: 'Transponder', icon: null, border: '#B46218' },
                  { x: 410, y: 125, title: 'ROADM', sub: 'WSS Prism', icon: <IconOpticalRoadm size={16} />, border: '#0B7A75' },
                  { x: 575, y: 125, title: 'OTN Shelf', sub: 'Transponder', icon: null, border: '#B46218' },
                  { x: 725, y: 125, title: 'Router B', sub: 'Grey Optics', icon: null, border: '#3B4252' },
                ]
            ).map((n) => (
              <div
                key={n.x}
                style={{
                  position: 'absolute',
                  left: n.x,
                  top: n.y,
                  transform: 'translate(-50%, -50%)',
                  minWidth: 132,
                  padding: '0.45rem 0.65rem',
                  borderRadius: 10,
                  background: theme === 'blueprint' ? '#1A1F28' : '#FDFCF9',
                  border: `1.5px solid ${n.border}`,
                  textAlign: 'center',
                  boxShadow: 'var(--shadow-card)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600, fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}>
                  {n.icon}
                  {n.title}
                </div>
                <div className="mono" style={{ fontSize: '0.58rem', color: 'var(--ink-tertiary)' }}>{n.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="metric-row">
          <div className="metric-chip">
            <span className="metric-chip__label">Hardware Layers</span>
            <span className="metric-chip__value">{routedOptical ? '2 Layers' : '4 Layers'}</span>
          </div>
          <div className="metric-chip">
            <span className="metric-chip__label">Power &amp; Space</span>
            <span className="metric-chip__value" style={{ color: routedOptical ? 'var(--status-rfc)' : 'var(--ink-primary)' }}>
              {routedOptical ? '−45% Savings' : 'Baseline'}
            </span>
          </div>
          <div className="metric-chip">
            <span className="metric-chip__label">Control Draft</span>
            <span className="metric-chip__value" style={{ fontSize: '0.74rem' }}>inter-layer-04</span>
          </div>
          <div className="metric-chip">
            <span className="metric-chip__label">Optic Link</span>
            <span className="metric-chip__value">400G / 800G</span>
          </div>
        </div>
      </div>

      {/* Section B: Data Center & 2026 AI GPU Clos Fabrics */}
      <div className="plate" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
            <IconDataCenterClos size={18} />
            Data Center &amp; 2026 AI GPU Backend Fabrics
          </div>
          <div className="seg-group" role="group" aria-label="DC Fabric mode">
            <button type="button" className="seg-btn" aria-pressed={fabric === 'vxlan'} onClick={() => setFabric('vxlan')}>
              VXLAN + GW
            </button>
            <button type="button" className="seg-btn" aria-pressed={fabric === 'srv6-dc'} onClick={() => setFabric('srv6-dc')}>
              SRv6 DC-WAN
            </button>
            <button type="button" className="seg-btn" aria-pressed={fabric === 'ai-gpu'} onClick={() => setFabric('ai-gpu')}>
              AI GPU uSID
            </button>
          </div>
        </div>

        <div className="split-grid split-grid--main-side">
          {/* Interactive Clos SVG Diagram */}
          <div className="plate plate--silicon plate--tight" style={{ display: 'grid', placeItems: 'center' }}>
            <svg viewBox="0 0 420 185" width="100%" style={{ maxWidth: 460 }}>
              {/* Links */}
              {[95, 210, 325].map((sx) =>
                [65, 160, 255, 355].map((lx) => (
                  <line
                    key={`${sx}-${lx}`}
                    x1={sx}
                    y1={36}
                    x2={lx}
                    y2={122}
                    stroke={dcColor}
                    strokeOpacity={fabric === 'ai-gpu' ? 0.85 : 0.42}
                    strokeWidth={fabric === 'ai-gpu' ? 1.8 : 1.2}
                    strokeDasharray={fabric === 'vxlan' ? '4 4' : undefined}
                  />
                ))
              )}
              {/* Spine switches */}
              {[95, 210, 325].map((sx, idx) => (
                <g key={sx}>
                  <rect x={sx - 34} y={18} width={68} height={32} rx={6} fill="#1C2129" stroke={dcColor} strokeWidth={1.5} />
                  <text x={sx} y={38} textAnchor="middle" fill="#F2EFE9" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    SPINE-{idx + 1}
                  </text>
                </g>
              ))}
              {/* Leaf / GPU nodes */}
              {[65, 160, 255, 355].map((lx, idx) => (
                <g key={lx}>
                  <rect x={lx - 32} y={114} width={64} height={32} rx={6} fill="#1C2129" stroke={fabric === 'ai-gpu' ? '#E86A50' : '#9BA2AE'} strokeWidth={1.5} />
                  <text x={lx} y={134} textAnchor="middle" fill="#F2EFE9" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {fabric === 'ai-gpu' ? `LEAF-${idx + 1}` : `ToR-${idx + 1}`}
                  </text>
                  <rect x={lx - 26} y={154} width={52} height={20} rx={4} fill={dcColor} fillOpacity={0.28} stroke={dcColor} strokeWidth={1} />
                  <text x={lx} y={167} textAnchor="middle" fill="#F2EFE9" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                    {fabric === 'ai-gpu' ? 'GPU×8' : 'HOST'}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
            <div className="metric-chip">
              <span className="metric-chip__label">Encapsulation</span>
              <span className="metric-chip__value" style={{ fontSize: '0.84rem', color: dcColor }}>
                {fabric === 'vxlan' ? 'VXLAN ↔ Gateway ↔ SR' : fabric === 'srv6-dc' ? 'Single SRv6 uSID End-to-End' : 'Static uSID Packet Spraying'}
              </span>
            </div>
            <div className="metric-chip">
              <span className="metric-chip__label">2026 Adoption</span>
              <span className="metric-chip__value" style={{ fontSize: '0.78rem' }}>
                {fabric === 'vxlan' ? 'Legacy Multi-Layer' : fabric === 'srv6-dc' ? 'Meta · Alibaba Cloud' : 'OpenAI · Microsoft · Oracle'}
              </span>
            </div>
            <div className="metric-chip">
              <span className="metric-chip__label">OS / Silicon</span>
              <span className="metric-chip__value" style={{ fontSize: '0.76rem' }}>
                {fabric === 'ai-gpu' ? 'SONiC 202505 · TH5 / G200' : 'EVPN + BGP · RFC 9252'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
