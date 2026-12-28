import React from 'react';
import { useAtlas } from './context';
import { docLabel } from '../data/standards';

/** A word with a definition behind it. */
export const T: React.FC<{ k: string; children: React.ReactNode }> = ({ k, children }) => {
  const { open } = useAtlas();
  return <button type="button" className="term" onClick={() => open({ type: 'term', id: k })}>{children}</button>;
};

export const Rfcs: React.FC<{ ids: (number | string)[] }> = ({ ids }) => {
  const { open } = useAtlas();
  if (!ids.length) return null;
  return (
    <div className="chips">
      {ids.map((i) => (
        <button type="button" className="rfc" key={i} onClick={() => open({ type: 'rfc', id: String(i) })}>{docLabel(String(i))}</button>
      ))}
    </div>
  );
};

const P: Record<string, React.ReactNode> = {
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  pause: <path d="M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z" fill="currentColor" />,
  next: <path d="m9 5 7 7-7 7" />, back: <path d="m15 5-7 7 7 7" />, close: <path d="m6 6 12 12M18 6 6 18" />,
  find: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></>,
  sun: <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" /></>,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  fit: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  story: <path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" />,
  lab: <><circle cx="5" cy="12" r="2.4" /><circle cx="19" cy="6" r="2.4" /><circle cx="19" cy="18" r="2.4" /><path d="m7.2 11 9.6-4M7.2 13l9.6 4" /></>,
  standards: <><rect x="3.5" y="4" width="7" height="6" rx="1.2" /><rect x="13.5" y="14" width="7" height="6" rx="1.2" /><path d="M7 10v7h6.5" /></>,
  industry: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  papers: <path d="M6 3h9l4 4v14H6zM9.5 11h6M9.5 15h6" />,
  glossary: <path d="M4 19 9 5l5 14M5.8 14h6.4M17 12h4M19 10v9" />,
};
export const Icon: React.FC<{ n: string; size?: number }> = ({ n, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);
