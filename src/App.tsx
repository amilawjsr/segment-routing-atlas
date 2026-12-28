import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getRealm, REALMS, type RealmId } from './data/realms';
import { TopRail } from './components/chrome/TopRail';
import { BottomDock } from './components/chrome/BottomDock';
import { AtlasMapModal } from './components/chrome/AtlasMapModal';
import { StartBigPictureRealm } from './realms/StartBigPictureRealm';
import { FirstPrinciplesRealm } from './realms/FirstPrinciplesRealm';
import { PacketAnatomyRealm } from './realms/PacketAnatomyRealm';
import { AsicPipelineRealm } from './realms/AsicPipelineRealm';
import { IndustrySplitsRealm } from './realms/IndustrySplitsRealm';
import { StandardsConstellationRealm } from './realms/StandardsConstellationRealm';
import { MobileCoreRealm } from './realms/MobileCoreRealm';
import { OpticalDcRealm } from './realms/OpticalDcRealm';

const LEGACY_MAP: Record<string, RealmId> = {
  atlas: 'start',
  'first-principles': 'evolution',
  'packet-lab': 'packets',
  'asic-die': 'silicon',
  'industry-splits': 'splits',
};

const VALID_IDS = new Set<RealmId>(REALMS.map((r) => r.id));

function parseHashRealm(): RealmId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw in LEGACY_MAP) return LEGACY_MAP[raw];
  return VALID_IDS.has(raw as RealmId) ? (raw as RealmId) : 'start';
}

export const App: React.FC = () => {
  const [activeRealm, setActiveRealm] = useState<RealmId>(() => parseHashRealm());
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
      const raw = window.localStorage.getItem('sr-atlas-visited-v2');
      if (raw) {
        const parsed = JSON.parse(raw) as RealmId[];
        if (Array.isArray(parsed)) return Array.from(new Set(['start', ...parsed]));
      }
    } catch {
      // ignore
    }
    return ['start'];
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('sr-atlas-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const realm = getRealm(activeRealm);
    document.title =
      activeRealm === 'start'
        ? 'Segment Routing Atlas — Visual Guide from First Principles to Silicon'
        : `${realm.title} | Segment Routing Atlas`;
    setVisited((prev) => {
      if (prev.includes(activeRealm)) return prev;
      const next = [...prev, activeRealm];
      try {
        window.localStorage.setItem('sr-atlas-visited-v2', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [activeRealm]);

  const navigate = useCallback((id: RealmId) => {
    setActiveRealm(id);
    if (window.location.hash !== `#/${id}`) {
      window.location.hash = `#/${id}`;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHash = () => setActiveRealm(parseHashRealm());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setMapOpen((o) => !o);
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON' && target?.tagName !== 'A') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === 'ArrowRight' && !mapOpen) {
        const idx = REALMS.findIndex((r) => r.id === activeRealm);
        if (idx < REALMS.length - 1) navigate(REALMS[idx + 1].id);
      } else if (e.key === 'ArrowLeft' && !mapOpen) {
        const idx = REALMS.findIndex((r) => r.id === activeRealm);
        if (idx > 0) navigate(REALMS[idx - 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeRealm, mapOpen, navigate]);

  return (
    <div className="app-shell">
      <TopRail
        activeRealm={activeRealm}
        onOpenMap={() => setMapOpen(true)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'paper' ? 'blueprint' : 'paper'))}
      />

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRealm}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeRealm === 'start' && (
              <StartBigPictureRealm isPaused={isPaused} onNavigate={navigate} />
            )}
            {activeRealm === 'evolution' && <FirstPrinciplesRealm isPaused={isPaused} />}
            {activeRealm === 'packets' && <PacketAnatomyRealm isPaused={isPaused} />}
            {activeRealm === 'silicon' && <AsicPipelineRealm isPaused={isPaused} />}
            {activeRealm === 'splits' && <IndustrySplitsRealm isPaused={isPaused} />}
            {activeRealm === 'standards' && <StandardsConstellationRealm />}
            {activeRealm === 'mobile-5g' && <MobileCoreRealm isPaused={isPaused} />}
            {activeRealm === 'optical-dc' && <OpticalDcRealm isPaused={isPaused} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomDock
        activeRealm={activeRealm}
        onNavigate={navigate}
        onOpenMap={() => setMapOpen(true)}
      />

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
