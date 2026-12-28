import React, { useCallback, useEffect, useState } from 'react';
import { getRealm, REALMS, type ProtocolLens, type RealmId } from './data/realms';
import { TopRail } from './components/chrome/TopRail';
import { BottomDock } from './components/chrome/BottomDock';
import { AtlasMapModal } from './components/chrome/AtlasMapModal';
import { MasterAtlasRealm } from './realms/MasterAtlasRealm';
import { FirstPrinciplesRealm } from './realms/FirstPrinciplesRealm';
import { PacketAnatomyRealm } from './realms/PacketAnatomyRealm';
import { AsicPipelineRealm } from './realms/AsicPipelineRealm';
import { StandardsConstellationRealm } from './realms/StandardsConstellationRealm';
import { IndustrySplitsRealm } from './realms/IndustrySplitsRealm';
import { MobileCoreRealm } from './realms/MobileCoreRealm';
import { OpticalDcRealm } from './realms/OpticalDcRealm';

const VALID_IDS = new Set<RealmId>(REALMS.map((r) => r.id));

function parseHashRealm(): RealmId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as RealmId;
  return VALID_IDS.has(raw) ? raw : 'atlas';
}

export const App: React.FC = () => {
  const [activeRealm, setActiveRealm] = useState<RealmId>(() => parseHashRealm());
  const [lens, setLens] = useState<ProtocolLens>('usid');
  const [isPaused, setIsPaused] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [theme, setTheme] = useState<'paper' | 'blueprint'>(() => {
    try {
      const saved = window.localStorage.getItem('sr-atlas-theme');
      if (saved === 'blueprint' || saved === 'paper') return saved;
    } catch {
      // ignore storage errors
    }
    return 'paper';
  });
  const [visited, setVisited] = useState<RealmId[]>(() => {
    try {
      const raw = window.localStorage.getItem('sr-atlas-visited');
      if (raw) {
        const parsed = JSON.parse(raw) as RealmId[];
        if (Array.isArray(parsed)) return Array.from(new Set(['atlas', ...parsed]));
      }
    } catch {
      // ignore
    }
    return ['atlas'];
  });

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('sr-atlas-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Update title & visited list
  useEffect(() => {
    const realm = getRealm(activeRealm);
    document.title =
      activeRealm === 'atlas'
        ? 'Segment Routing Atlas — Visual Map of IP/MPLS, SRv6 & Silicon'
        : `${realm.title} | Segment Routing Atlas`;
    setVisited((prev) => {
      if (prev.includes(activeRealm)) return prev;
      const next = [...prev, activeRealm];
      try {
        window.localStorage.setItem('sr-atlas-visited', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [activeRealm]);

  const navigate = useCallback((id: RealmId) => {
    const commit = () => {
      setActiveRealm(id);
      if (window.location.hash !== `#/${id}`) {
        window.location.hash = `#/${id}`;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };
    if (!prefersReduced && typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(commit);
    } else {
      commit();
    }
  }, []);

  // Browser back/forward hash sync
  useEffect(() => {
    const onHash = () => setActiveRealm(parseHashRealm());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Keyboard shortcuts: M = map, Space = play/pause, ←/→ = prev/next realm, Esc = close map / return atlas
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setMapOpen((o) => !o);
      } else if (e.key === 'Escape' && !mapOpen && activeRealm !== 'atlas') {
        navigate('atlas');
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON' && target?.tagName !== 'A') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === 'ArrowRight' && !mapOpen) {
        const idx = REALMS.findIndex((r) => r.id === activeRealm);
        navigate(REALMS[(idx + 1) % REALMS.length].id);
      } else if (e.key === 'ArrowLeft' && !mapOpen) {
        const idx = REALMS.findIndex((r) => r.id === activeRealm);
        navigate(REALMS[(idx - 1 + REALMS.length) % REALMS.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeRealm, mapOpen, navigate]);

  const isSpatial = activeRealm === 'atlas' || activeRealm === 'standards';

  return (
    <div className={`app-shell ${isSpatial ? 'app-shell--spatial' : ''}`}>
      <TopRail
        activeRealm={activeRealm}
        onNavigate={navigate}
        onOpenMap={() => setMapOpen(true)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'paper' ? 'blueprint' : 'paper'))}
      />

      <main className={`workspace ${isSpatial ? 'workspace--spatial' : ''}`}>
        {activeRealm === 'atlas' && (
          <MasterAtlasRealm
            lens={lens}
            onChangeLens={setLens}
            onNavigate={navigate}
            isPaused={isPaused}
            theme={theme}
            visited={visited}
          />
        )}
        {activeRealm === 'first-principles' && (
          <FirstPrinciplesRealm isPaused={isPaused} theme={theme} />
        )}
        {activeRealm === 'packet-lab' && <PacketAnatomyRealm isPaused={isPaused} />}
        {activeRealm === 'asic-die' && <AsicPipelineRealm isPaused={isPaused} />}
        {activeRealm === 'standards' && <StandardsConstellationRealm theme={theme} />}
        {activeRealm === 'industry-splits' && <IndustrySplitsRealm />}
        {activeRealm === 'mobile-5g' && <MobileCoreRealm isPaused={isPaused} theme={theme} />}
        {activeRealm === 'optical-dc' && <OpticalDcRealm isPaused={isPaused} theme={theme} />}
      </main>

      <BottomDock activeRealm={activeRealm} onNavigate={navigate} />

      <AtlasMapModal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        activeRealm={activeRealm}
        visited={visited}
        onNavigate={navigate}
      />
    </div>
  );
};
