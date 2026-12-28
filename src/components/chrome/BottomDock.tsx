import React, { useEffect, useRef } from 'react';
import { REALMS, type RealmId } from '../../data/realms';
import { IconNext, IconPrev } from '../icons/TelcoIcons';

interface BottomDockProps {
  activeRealm: RealmId;
  onNavigate: (id: RealmId) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({ activeRealm, onNavigate }) => {
  const activeRef = useRef<HTMLButtonElement>(null);
  const idx = REALMS.findIndex((r) => r.id === activeRealm);
  const prev = REALMS[(idx - 1 + REALMS.length) % REALMS.length];
  const next = REALMS[(idx + 1) % REALMS.length];

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: 'auto',
    });
  }, [activeRealm]);

  return (
    <nav className="bottom-dock" aria-label="Realm navigation dock">
      <div className="bottom-dock__bar">
        <button
          type="button"
          className="dock-btn"
          onClick={() => onNavigate(prev.id)}
          aria-label={`Previous realm: ${prev.title}`}
        >
          <IconPrev size={15} />
        </button>

        <span className="dock-divider" aria-hidden="true" />

        {REALMS.map((r) => {
          const isActive = r.id === activeRealm;
          return (
            <button
              key={r.id}
              ref={isActive ? activeRef : undefined}
              type="button"
              className={`dock-btn ${isActive ? 'dock-btn--active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(r.id)}
            >
              <span className="mono" style={{ fontSize: '0.64rem', opacity: isActive ? 0.85 : 0.55 }}>
                {r.index}
              </span>
              <span>{r.shortTitle}</span>
            </button>
          );
        })}

        <span className="dock-divider" aria-hidden="true" />

        <button
          type="button"
          className="dock-btn"
          onClick={() => onNavigate(next.id)}
          aria-label={`Next realm: ${next.title}`}
        >
          <IconNext size={15} />
        </button>
      </div>
    </nav>
  );
};
