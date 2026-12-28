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
    case 'start': return <IconAtlasMap size={22} />;
    case 'evolution': return <IconTiLfa size={22} />;
    case 'packets': return <IconPacketUsid size={22} />;
    case 'silicon': return <IconAsicDie size={22} />;
    case 'splits': return <IconIndustrySplit size={22} />;
    case 'standards': return <IconIetfRfc size={22} />;
    case 'mobile-5g': return <IconGNodeB size={22} />;
    case 'optical-dc': return <IconOpticalRoadm size={22} />;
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

  return (
    <dialog
      ref={dialogRef}
      className="journey-drawer"
      aria-label="Chapter Journey Map"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const sheet = dialogRef.current?.querySelector('.journey-drawer__sheet');
        if (sheet && !sheet.contains(e.target as Node)) {
          onClose();
        }
      }}
    >
      <div className="journey-drawer__sheet">
        <div className="drawer-head">
          <div>
            <h2 style={{ fontSize: 'var(--text-lg)' }}>Journey Map</h2>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
              {visited.length} of {REALMS.length} chapters explored
            </div>
          </div>
          <button
            type="button"
            className="chrome-btn chrome-btn--icon"
            onClick={onClose}
            aria-label="Close chapter map"
            autoFocus
          >
            <IconClose size={20} />
          </button>
        </div>

        <nav className="drawer-list" aria-label="Chapters">
          {REALMS.map((r) => {
            const isCurrent = r.id === activeRealm;
            const isSeen = visited.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                className={`drawer-chapter ${isCurrent ? 'drawer-chapter--current' : ''}`}
                style={{ '--ch-accent': r.accent } as React.CSSProperties}
                onClick={() => {
                  onNavigate(r.id);
                  onClose();
                }}
              >
                <div className="drawer-chapter__icon">{renderIcon(r.id)}</div>
                <div style={{ minInlineSize: 0 }}>
                  <div className="drawer-chapter__title">
                    <span className="mono" style={{ opacity: 0.55, marginRight: '0.35rem', fontSize: '0.9em' }}>
                      {r.index}
                    </span>
                    {r.title}
                  </div>
                  <div className="drawer-chapter__desc">{r.plainSummary}</div>
                </div>
                {isCurrent ? (
                  <span className="tag tag--rfc">NOW</span>
                ) : isSeen ? (
                  <span className="tag tag--neutral">✓</span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>
    </dialog>
  );
};
