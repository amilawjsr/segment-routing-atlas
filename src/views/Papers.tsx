import React from 'react';
import { NetMap } from '../ui/NetMap';
import { PAPERS } from '../data/papers';

export const Papers: React.FC = () => (
  <div className="page"><div className="wrap">
    <h1>The research behind it</h1>
    <p className="lede">Papers that shaped or tested the idea, in order. Each one is reduced to the question it asked and what it found.</p>
    <div className="sect" style={{ marginTop: 36 }}>
      {PAPERS.map((p) => (
        <article className="paper" key={p.title}>
          <div className="fig"><svg viewBox="60 50 880 500" role="img" aria-label={p.alt}><NetMap zoom={1} still bare scene={p.scene} /></svg></div>
          <div><p className="cite">{p.year}, {p.venue}</p><h3>{p.q}</h3><p>{p.a}</p><p className="cite">{p.authors}, <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a></p></div>
        </article>
      ))}
    </div>
  </div></div>
);
