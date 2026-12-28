import React from 'react';
import { getRealm, type RealmId } from '../../data/realms';
import {
  IconAtlasMap,
  IconBack,
  IconMoonBlueprint,
  IconPause,
  IconPlay,
  IconSunPaper,
} from '../icons/TelcoIcons';

interface TopRailProps {
  activeRealm: RealmId;
  onNavigate: (id: RealmId) => void;
  onOpenMap: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  theme: 'paper' | 'blueprint';
  onToggleTheme: () => void;
}

export const TopRail: React.FC<TopRailProps> = ({
  activeRealm,
  onNavigate,
  onOpenMap,
  isPaused,
  onTogglePause,
  theme,
  onToggleTheme,
}) => {
  const realm = getRealm(activeRealm);

  return (
    <header className="top-rail">
      <div className="top-rail__left">
        {activeRealm !== 'atlas' ? (
          <button
            type="button"
            className="rail-btn"
            onClick={() => onNavigate('atlas')}
            aria-label="Back to Spatial Atlas"
          >
            <IconBack size={16} />
            <span className="rail-btn__label">Atlas</span>
          </button>
        ) : (
          <button
            type="button"
            className="brand-mark"
            onClick={() => onNavigate('atlas')}
            aria-label="Segment Routing Atlas Home"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 12L12 4L21 12L12 20L3 12Z" stroke="currentColor" strokeWidth="1.7" />
              <rect x="8.5" y="10" width="2.5" height="4" fill="#1B5E9E" />
              <rect x="11.5" y="10" width="2.5" height="4" fill="#0E7668" />
              <rect x="14.5" y="10" width="2" height="4" fill="#C93B22" />
            </svg>
            <span className="brand-mark__text">SR Atlas</span>
          </button>
        )}

        <span className="crumb-sep" aria-hidden="true">/</span>
        <span className="crumb-active" title={realm.title}>
          <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.6, marginRight: '0.35rem' }}>
            {realm.index}
          </span>
          {realm.title}
        </span>
      </div>

      <div className="top-rail__right">
        {/* Visible global Pause/Play button (WCAG 2.2.2) — label changes, no aria-pressed */}
        <button
          type="button"
          className="rail-btn"
          onClick={onTogglePause}
          aria-label={isPaused ? 'Play packet animations' : 'Pause packet animations'}
        >
          {isPaused ? <IconPlay size={15} /> : <IconPause size={15} />}
          <span className="rail-btn__label">{isPaused ? 'Play' : 'Pause'}</span>
        </button>

        <button
          type="button"
          className="rail-btn rail-btn--icon"
          onClick={onToggleTheme}
          aria-label={theme === 'paper' ? 'Switch to Blueprint Slate theme' : 'Switch to Archival Paper theme'}
          title={theme === 'paper' ? 'Blueprint Slate' : 'Archival Paper'}
        >
          {theme === 'paper' ? <IconMoonBlueprint size={16} /> : <IconSunPaper size={16} />}
        </button>

        <button
          type="button"
          className="rail-btn rail-btn--accent"
          onClick={onOpenMap}
          aria-label="Open Spatial Atlas Map"
        >
          <IconAtlasMap size={15} />
          <span className="rail-btn__label">Map</span>
        </button>
      </div>
    </header>
  );
};
