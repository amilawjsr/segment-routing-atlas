import React, { useEffect, useRef } from 'react';
import { REALMS, type RealmId } from '../../data/realms';
import {
  IconAsicDie,
  IconAtlasMap,
  IconClose,
  IconGNodeB,
  IconIetfRfc,
  IconIndustrySplit,
  IconOpticalRoadm,
  IconPacketUsid,
  IconTiLfa,
} from '../icons/TelcoIcons';

interface AtlasMapModalProps {
  open: boolean;
  onClose: () => void;
  activeRealm: RealmId;
  visited: RealmId[];
  onNavigate: (id: RealmId) => void;
}

const renderIcon = (id: RealmId) => {
  switch (id) {
    case 'atlas': return <IconAtlasMap size={18} />;
    case 'first-principles': return <IconTiLfa size={18} />;
    case 'packet-lab': return <IconPacketUsid size={18} />;
    case 'asic-die': return <IconAsicDie size={18} />;
    case 'standards': return <IconIetfRfc size={18} />;
    case 'industry-splits': return <IconIndustrySplit size={18} />;
    case 'mobile-5g': return <IconGNodeB size={18} />;
    case 'optical-dc': return <IconOpticalRoadm size={18} />;
  }
};

export const AtlasMapModal: React.FC<AtlasMapModalProps> = ({
  open,
  onClose,
  activeRealm,
  visited,
  onNavigate,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="atlas-map-title"
    >
      <div className="map-dialog-inner">
        <div className="map-dialog-head">
          <div>
            <h2 id="atlas-map-title" style={{ fontSize: 'var(--text-lg)' }}>
              Atlas Navigation Map
            </h2>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
              {visited.length} / {REALMS.length} realms explored · Jump anywhere
            </div>
          </div>
          <button
            type="button"
            className="rail-btn rail-btn--icon"
            onClick={onClose}
            aria-label="Close Atlas Map"
          >
            <IconClose size={17} />
          </button>
        </div>

        <div className="map-grid scroll-region">
          {REALMS.map((r) => {
            const isCurrent = r.id === activeRealm;
            const isVisited = visited.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                className={`map-tile ${isCurrent ? 'map-tile--current' : ''}`}
                style={{ '--tile-accent': r.accent } as React.CSSProperties}
                onClick={() => {
                  onNavigate(r.id);
                  onClose();
                }}
              >
                <div className="map-tile__head">
                  <div className="map-tile__icon">{renderIcon(r.id)}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--ink-tertiary)' }}>
                      {r.index}
                    </span>
                    {isCurrent ? (
                      <span className="tag tag--rfc">HERE</span>
                    ) : isVisited ? (
                      <span className="tag tag--neutral">SEEN</span>
                    ) : null}
                  </div>
                </div>
                <div className="map-tile__title">{r.title}</div>
                <div className="map-tile__meta">{r.formula}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.15rem' }}>
                  {r.tags.map((t) => (
                    <span key={t} className="tag tag--neutral">{t}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
};
