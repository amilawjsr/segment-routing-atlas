import React from 'react';
import { getRealm, REALMS, type RealmId } from '../../data/realms';
import {
  IconAtlasMap,
  IconMoonBlueprint,
  IconPause,
  IconPlay,
  IconSunPaper,
} from '../icons/TelcoIcons';

interface TopRailProps {
  activeRealm: RealmId;
  onOpenMap: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  theme: 'paper' | 'blueprint';
  onToggleTheme: () => void;
}

export const TopRail: React.FC<TopRailProps> = ({
  activeRealm,
  onOpenMap,
  isPaused,
  onTogglePause,
  theme,
  onToggleTheme,
}) => {
  const idx = REALMS.findIndex((r) => r.id === activeRealm);
  const pct = ((idx + 1) / REALMS.length) * 100;
  const realm = getRealm(activeRealm);

  return (
    <header className="top-rail">
      <div className="top-rail__group">
        <button
          type="button"
          className="chrome-btn"
          onClick={onOpenMap}
          aria-label="Open chapter map drawer"
        >
          <IconAtlasMap size={19} />
          <span>Map</span>
        </button>
      </div>

      <div className="top-rail__progress" aria-label={`Chapter ${idx + 1} of ${REALMS.length}`}>
        <span className="top-rail__step-label">
          {realm.index} / 0{REALMS.length} · {realm.shortTitle}
        </span>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${pct}%`, background: realm.accent }}
          />
        </div>
      </div>

      <div className="top-rail__group">
        <button
          type="button"
          className="chrome-btn"
          onClick={onTogglePause}
          aria-label={isPaused ? 'Play animations' : 'Pause animations'}
        >
          {isPaused ? <IconPlay size={18} /> : <IconPause size={18} />}
          <span className="chrome-btn--text-hide-sm">{isPaused ? 'Play' : 'Pause'}</span>
        </button>

        <button
          type="button"
          className="chrome-btn chrome-btn--icon"
          onClick={onToggleTheme}
          aria-label={theme === 'paper' ? 'Switch to dark blueprint theme' : 'Switch to light paper theme'}
          title={theme === 'paper' ? 'Blueprint Slate' : 'Archival Paper'}
        >
          {theme === 'paper' ? <IconMoonBlueprint size={19} /> : <IconSunPaper size={19} />}
        </button>
      </div>
    </header>
  );
};
