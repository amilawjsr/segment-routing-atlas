// Rebuilds src/data/generated.json from primary sources: the RFC Editor and the IETF Datatracker.
// Usage: npm run standards
import { readFileSync, writeFileSync } from 'node:fs';

const at = (p) => new URL(`../src/data/${p}`, import.meta.url);
const curated = JSON.parse(readFileSync(at('curated.json')));
const drafts = JSON.parse(readFileSync(at('drafts.json')));
const ids = curated.map((r) => r[0]);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const get = async (url) => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url); if (r.ok) return r; throw new Error(`${r.status} ${url}`); } catch (e) { if (i >= 2) throw e; }
  }
};
const pool = async (list, fn) => {
  const out = {}; const q = [...list];
  await Promise.all(Array.from({ length: 8 }, async () => { while (q.length) { const x = q.shift(); const [k, v] = await fn(x); out[k] = v; } }));
  return out;
};

const rfcs = await pool(ids, async (id) => {
  const [meta, text] = await Promise.all([get(`https://www.rfc-editor.org/rfc/rfc${id}.json`).then((r) => r.json()), get(`https://www.rfc-editor.org/rfc/rfc${id}.txt`).then((r) => r.text())]);
  const [month, year] = meta.pub_date.split(' ').slice(-2);
  const cat = text.match(/^Category: ([A-Za-z ]+?)(?:\s{2,}|$)/m)?.[1].trim() ?? '';
  // "Builds on" = the document's own Normative References, limited to documents on the map.
  // The heading also appears in the table of contents, so take the last one.
  const heads = [...text.matchAll(/^\s*(?:\d+\.)+\s+Normative References\s*$/gm)];
  const tail = heads.length ? text.slice(heads.at(-1).index + heads.at(-1)[0].length) : '';
  const stop = tail.search(/^\s*(?:\d+\.)+\s+Informative References\s*$|^\S.*(?:Acknowledg|Contributors|Addresses|Appendix)/m);
  const norm = stop < 0 ? tail : tail.slice(0, stop);
  if (!norm) console.warn(`RFC ${id}: no normative references section found`);
  const refs = [...new Set([...norm.matchAll(/^\s+\[RFC(\d+)\]/gm)].map((m) => String(+m[1])))].filter((r) => ids.includes(r) && r !== id);
  return [id, { title: meta.title.trim(), date: `${year}-${String(MONTHS.indexOf(month) + 1).padStart(2, '0')}`, group: meta.source, status: meta.status, cat, updates: meta.updates.map((u) => String(+u.slice(3))), refs }];
});
const dr = await pool(drafts, async ([key, name]) => {
  const d = await get(`https://datatracker.ietf.org/doc/${name}/doc.json`).then((r) => r.json());
  return [key, { title: d.title, date: (d.rev_history.find((h) => h.name === name && h.rev === d.rev)?.published ?? d.time).slice(0, 10), rev: d.rev, queued: d.iesg_state === 'RFC Ed Queue' }];
});
const sort = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })));
writeFileSync(at('generated.json'), `${JSON.stringify({ asOf: new Date().toISOString().slice(0, 10), rfcs: sort(rfcs), drafts: sort(dr) }, null, 1)}\n`);
console.log(`${ids.length} RFCs, ${drafts.length} drafts`);
