import React, { useEffect } from 'react';
import { useAtlas } from './context';
import { Icon } from './bits';
import { HeaderView } from './HeaderView';
import { NetMap, type Scene } from './NetMap';
import { usePanZoom, type Box } from './usePanZoom';
import { usePlayhead } from './usePlayhead';

export const HOME: Box = [-20, -45, 1040, 640];

export const ZoomButtons: React.FC<{ onIn: () => void; onOut: () => void; onFit: () => void }> = ({ onIn, onOut, onFit }) => (
  <div className="zoomer">
    <button type="button" onClick={onIn} aria-label="Zoom in">+</button>
    <button type="button" onClick={onOut} aria-label="Zoom out">−</button>
    <button type="button" onClick={onFit} aria-label="Show everything"><Icon n="fit" size={18} /></button>
  </div>
);

/** Map + moving packet + "what just happened" bar. */
export const Stage: React.FC<{ scene: Scene; id: string; header?: boolean; full?: boolean; focus?: Box; children?: React.ReactNode }> = ({ scene, id, header, full, focus, children }) => {
  const { open, still } = useAtlas();
  const pz = usePanZoom(HOME, still);
  const n = scene.trace?.hops.length ?? 0;
  const { head, playing, setPlaying, step } = usePlayhead(n, id, !still && n > 0);
  const { flyTo } = pz;
  const fk = (focus ?? HOME).join();
  useEffect(() => { flyTo(fk.split(',').map(Number) as Box); }, [fk, id, flyTo]);
  const hop = scene.trace?.hops[Math.min(head.i, n - 1)];
  const h = hop ? (head.phase === 'in' ? hop.arrive : hop.leave) : undefined;
  return (
    <div className="stage">
      <div className="stage-map">
        <svg ref={pz.ref} viewBox={pz.viewBox} role="group" aria-label="Network map">
          <NetMap scene={scene} head={n ? head : undefined} zoom={pz.zoom} still={still} full={full}
            onNode={(i) => { if (!pz.dragged()) open({ type: 'node', id: i }); }} onLink={(l) => { if (!pz.dragged()) open({ type: 'link', id: l }); }} />
        </svg>
        <ZoomButtons onIn={() => pz.zoomBy(1.6)} onOut={() => pz.zoomBy(1 / 1.6)} onFit={pz.home} />
        {children}
      </div>
      {hop && (
        <div className="now-bar">
          <div className="op">
            <div className="at">{hop.node}</div>
            <div><b>{hop.op.code}</b><span>{hop.op.plain}</span></div>
            <div className="transport">
              <button type="button" className="btn icon" aria-label="Previous router" disabled={head.i === 0} onClick={() => step(-1)}><Icon n="back" /></button>
              <button type="button" className="btn icon" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}><Icon n={playing ? 'pause' : 'play'} /></button>
              <button type="button" className="btn icon" aria-label="Next router" disabled={head.i >= n - 1} onClick={() => step(1)}><Icon n="next" /></button>
            </div>
          </div>
          {header && h && <HeaderView h={h} />}
        </div>
      )}
    </div>
  );
};
