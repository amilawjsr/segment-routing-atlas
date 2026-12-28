import React from 'react';
import { REALMS, type RealmId } from '../../data/realms';
import { IconAtlasMap, IconNext, IconPrev } from '../icons/TelcoIcons';

interface BottomDockProps {
  activeRealm: RealmId;
  onNavigate: (id: RealmId) => void;
  onOpenMap: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeRealm,
  onNavigate,
  onOpenMap,
}) => {
  const idx = REALMS.findIndex((r) => r.id === activeRealm);
  const prev = idx > 0 ? REALMS[idx - 1] : null;
  const next = idx < REALMS.length - 1 ? REALMS[idx + 1] : REALMS[0];
  const current = REALMS[idx] ?? REALMS[0];

  return (
    <nav className="story-bar" aria-label="Chapter story navigation">
      <div className="story-bar__inner">
        <button
          type="button"
          className="story-btn story-btn--back"
          disabled={!prev}
          onClick={() => prev && onNavigate(prev.id)}
          aria-label={prev ? `Back to ${prev.title}` : 'At first chapter'}
        >
          <IconPrev size={18} />
          <span className="story-btn__hide-xs">Back</span>
        </button>

        <button
          type="button"
          className="story-btn story-btn--mid"
          onClick={onOpenMap}
          aria-label="Open all chapters map"
        >
          <IconAtlasMap size={17} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {current.index} · {current.shortTitle}
          </span>
        </button>

        <button
          type="button"
          className="story-btn story-btn--next"
          onClick={() => onNavigate(next.id)}
          aria-label={idx < REALMS.length - 1 ? `Next: ${next.title}` : 'Restart from Chapter 1'}
        >
          <span>{idx < REALMS.length - 1 ? next.shortTitle : 'Restart'}</span>
          <IconNext size={18} />
        </button>
      </div>
    </nav>
  );
};
