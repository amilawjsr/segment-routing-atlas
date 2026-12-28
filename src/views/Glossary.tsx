import React from 'react';
import { TERMS } from '../data/glossary';
import { NetMap } from '../ui/NetMap';
import { T, Rfcs } from '../ui/bits';

const GROUPS = ['Core ideas', 'Kinds of segment', 'On the wire', 'Control and repair'] as const;
export const Glossary: React.FC = () => (
  <div className="page"><div className="wrap">
    <h1>Every term, in one picture each</h1>
    <p className="lede">Short definitions, all drawn on the same eight-router network.</p>
    {GROUPS.map((g) => (
      <section className="sect" key={g}><h2>{g}</h2>
        <div className="gloss sect-body">
          {TERMS.filter((t) => t.group === g).map((t) => (
            <article key={t.id}>
              {t.scene && <div className="fig"><svg viewBox="60 62 880 476" role="img" aria-label={`Diagram for ${t.word}`}><NetMap zoom={1} still bare scene={t.scene} /></svg></div>}
              <h3><T k={t.id}>{t.word}</T></h3><p>{t.text}</p>{t.rfc && <div style={{ marginTop: 8 }}><Rfcs ids={[t.rfc]} /></div>}
            </article>
          ))}
        </div>
      </section>
    ))}
  </div></div>
);
