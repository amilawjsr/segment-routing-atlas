import React, { useMemo, useState } from 'react';
import { PacketFlowCanvas, type FlowLink } from '../components/canvas/PacketFlowCanvas';
import { IconGNodeB, IconSlicePlane, IconUpfCore } from '../components/icons/TelcoIcons';

interface MobileCoreRealmProps {
  isPaused: boolean;
  theme: 'paper' | 'blueprint';
}

type SliceMode = 'urllc' | 'embb' | 'mmtc';

const SLICE_INFO: Record<SliceMode, { label: string; color: string; latency: string; algo: string; path: string; nrp: string }> = {
  urllc: { label: 'uRLLC · Autonomous', color: '#C93B22', latency: '< 4ms', algo: 'Flex-Algo 128 (Min-Delay)', path: 'gNB → CSR → MEC Local Breakout', nrp: 'NRP-1 · Strict Queue / FlexE' },
  embb: { label: 'eMBB · 4K/XR', color: '#1B5E9E', latency: '18ms', algo: 'Flex-Algo 129 (Max-BW)', path: 'gNB → CSR → Agg → Core UPF', nrp: 'NRP-2 · High-BW Shared' },
  mmtc: { label: 'mMTC · IoT Sensors', color: '#0E7668', latency: '45ms', algo: 'Algo 0 (IGP Cost)', path: 'gNB → CSR → Agg → Cloud UPF', nrp: 'NRP-3 · Best Effort' },
};

export const MobileCoreRealm: React.FC<MobileCoreRealmProps> = ({ isPaused, theme }) => {
  const [mupEnabled, setMupEnabled] = useState(true);
  const [slice, setSlice] = useState<SliceMode>('urllc');

  const sliceMeta = SLICE_INFO[slice];

  const links: FlowLink[] = useMemo(() => {
    const baseColor = mupEnabled ? sliceMeta.color : '#B46218';
    const arr: FlowLink[] = [
      { id: 'ue-gnb', x1: 60, y1: 155, x2: 185, y2: 155, color: baseColor, packetCount: 1 },
      { id: 'gnb-csr', x1: 185, y1: 155, x2: 385, y2: 155, color: baseColor, packetCount: 2, label: mupEnabled ? 'uSID+TEID' : 'GTP-U/UDP' },
      { id: 'csr-agg', x1: 385, y1: 155, x2: 560, y2: slice === 'urllc' ? 88 : 155, color: baseColor, packetCount: 2 },
    ];
    if (slice === 'urllc' && mupEnabled) {
      arr.push({ id: 'agg-mec', x1: 560, y1: 88, x2: 765, y2: 88, color: sliceMeta.color, packetCount: 2, label: 'Local MEC' });
    } else {
      arr.push({ id: 'agg-upf', x1: 560, y1: slice === 'urllc' ? 88 : 155, x2: 765, y2: 210, color: baseColor, packetCount: 2, label: mupEnabled ? 'End.M.GTP6.E' : 'N3/N9 UPF' });
    }
    return arr;
  }, [mupEnabled, slice, sliceMeta.color]);

  const strokeBg = theme === 'blueprint' ? 'rgba(237,234,226,0.18)' : 'rgba(21,24,30,0.16)';

  return (
    <div className="realm-scroll">
      <div className="realm-head">
        <div>
          <div className="realm-head__kicker">06 · Mobile Core &amp; 5G Transport</div>
          <h1 className="realm-head__title">5G User Plane &amp; Network Slicing</h1>
          <div className="realm-head__sub">{sliceMeta.path} · {sliceMeta.algo}</div>
        </div>

        <div className="seg-group" role="group" aria-label="Mobile user plane mode">
          <button type="button" className="seg-btn" aria-pressed={!mupEnabled} onClick={() => setMupEnabled(false)}>
            Legacy GTP-U
          </button>
          <button type="button" className="seg-btn" aria-pressed={mupEnabled} onClick={() => setMupEnabled(true)}>
            SRv6 MUP (RFC 9433)
          </button>
        </div>
      </div>

      {/* Slice Selector */}
      <div className="metric-row">
        {(['urllc', 'embb', 'mmtc'] as SliceMode[]).map((k) => {
          const info = SLICE_INFO[k];
          const active = slice === k;
          return (
            <button
              key={k}
              type="button"
              className="metric-chip"
              onClick={() => setSlice(k)}
              style={{
                textAlign: 'left',
                borderColor: active ? info.color : 'var(--border-hairline)',
                borderWidth: active ? 1.5 : 1,
                background: active ? `color-mix(in srgb, ${info.color} 8%, var(--surface-elevated))` : 'var(--surface-muted)',
              }}
            >
              <span className="metric-chip__label" style={{ color: info.color }}>{info.label}</span>
              <span className="metric-chip__value">{info.latency}</span>
              <span className="mono" style={{ fontSize: '0.62rem', color: 'var(--ink-secondary)' }}>{info.nrp}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive 5G RAN → Core Canvas */}
      <div className="plate">
        <div className="diagram-scroll scroll-region" tabIndex={0} role="region" aria-label="5G Mobile User Plane topology">
          <div style={{ position: 'relative', width: 860, height: 270, marginInline: 'auto' }}>
            <svg width={860} height={270} style={{ position: 'absolute', inset: 0 }}>
              <line x1={60} y1={155} x2={385} y2={155} stroke={strokeBg} strokeWidth={3} />
              <line x1={385} y1={155} x2={560} y2={88} stroke={strokeBg} strokeWidth={2.5} />
              <line x1={385} y1={155} x2={560} y2={155} stroke={strokeBg} strokeWidth={2.5} />
              <line x1={560} y1={88} x2={765} y2={88} stroke={strokeBg} strokeWidth={2.5} />
              <line x1={560} y1={155} x2={765} y2={210} stroke={strokeBg} strokeWidth={2.5} />
            </svg>

            <PacketFlowCanvas
              width={860}
              height={270}
              links={links}
              lens={mupEnabled ? 'usid' : 'legacy'}
              isPaused={isPaused}
              theme={theme}
            />

            {[
              { x: 60, y: 155, title: 'UE', sub: '5G Device', icon: null },
              { x: 185, y: 155, title: 'gNodeB', sub: 'RAN Cell', icon: <IconGNodeB size={16} /> },
              { x: 385, y: 155, title: 'CSR / PE', sub: mupEnabled ? 'MUP Transform' : 'MPLS Edge', icon: null },
              { x: 560, y: slice === 'urllc' ? 88 : 155, title: 'Agg Node', sub: sliceMeta.algo.split(' ')[0] + ' ' + sliceMeta.algo.split(' ')[1], icon: <IconSlicePlane size={16} /> },
              { x: 765, y: 88, title: 'MEC Edge', sub: 'uRLLC App', icon: null },
              { x: 765, y: 210, title: 'UPF Core', sub: 'N6 Internet', icon: <IconUpfCore size={16} /> },
            ].map((node) => (
              <div
                key={node.title}
                style={{
                  position: 'absolute',
                  left: node.x,
                  top: node.y,
                  transform: 'translate(-50%, -50%)',
                  minWidth: 92,
                  padding: '0.4rem 0.5rem',
                  borderRadius: 10,
                  background: theme === 'blueprint' ? '#1A1F28' : '#FDFCF9',
                  border: `1.5px solid ${mupEnabled ? sliceMeta.color : '#B46218'}`,
                  textAlign: 'center',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600, fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}>
                  {node.icon}
                  {node.title}
                </div>
                <div className="mono" style={{ fontSize: '0.58rem', color: 'var(--ink-tertiary)' }}>{node.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stateless MUP SID Bit Breakdown */}
      <div className="plate plate--silicon" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
          <span className="mono" style={{ fontSize: '0.72rem', color: mupEnabled ? '#42BAAB' : '#E09145' }}>
            {mupEnabled ? 'SRv6 MUP SID ENCODING · STATELESS GTP-U REPLACEMENT (RFC 9433)' : 'LEGACY TUNNEL STACK · STATEFUL GTP-U + UDP + MPLS'}
          </span>
          <span className="tag tag--rfc">{mupEnabled ? 'RFC 9433 / 9889' : '3GPP TS 29.281'}</span>
        </div>

        <div className="diagram-scroll scroll-region" tabIndex={0} role="region" aria-label="Mobile packet header layout">
          {mupEnabled ? (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1.2fr 1fr', gap: 4, minInlineSize: 440 }}>
              <div className="usid-slot usid-slot--block">
                <span className="usid-slot__role">LOCATOR</span>
                <span className="usid-slot__hex">5f00:0102</span>
                <span className="usid-slot__bits">UPF / Anchor</span>
              </div>
              <div className="usid-slot usid-slot--active">
                <span className="usid-slot__role">FUNCTION</span>
                <span className="usid-slot__hex">End.M.GTP4.E</span>
                <span className="usid-slot__bits">Code 0x0048</span>
              </div>
              <div className="usid-slot usid-slot--arg">
                <span className="usid-slot__role">ARGS: TEID</span>
                <span className="usid-slot__hex">0x7A4F2C10</span>
                <span className="usid-slot__bits">32-bit Tunnel</span>
              </div>
              <div className="usid-slot usid-slot--arg">
                <span className="usid-slot__role">QFI</span>
                <span className="usid-slot__hex">0x09</span>
                <span className="usid-slot__bits">QoS Flow</span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.2fr 1fr', gap: 4, minInlineSize: 440 }}>
              {['Outer IP', 'MPLS', 'UDP :2152', 'GTP-U Header', 'Inner IP'].map((h) => (
                <div key={h} className="usid-slot">
                  <span className="usid-slot__role">ENCAP</span>
                  <span className="usid-slot__hex" style={{ fontSize: '0.72rem' }}>{h}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
