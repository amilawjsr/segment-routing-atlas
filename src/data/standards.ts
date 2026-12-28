import curated from './curated.json';
import drafts from './drafts.json';
import generated from './generated.json';

export type Lane = 'arch' | 'mpls' | 'srv6' | 'igp' | 'bgp' | 'pce' | 'oam' | 'svc';
export type Status = 'std' | 'info' | 'exp' | 'queue' | 'draft' | 'ended' | 'merged';
export interface Doc {
  id: string; label: string; short: string; title: string; lane: Lane; plain: string;
  date: string; wg: string; status: Status; updates: string[]; refs: string[]; url: string; rev?: string;
}

export const LANES: { id: Lane; name: string; q: string }[] = [
  { id: 'arch', name: 'Architecture', q: 'What is it?' },
  { id: 'mpls', name: 'MPLS data plane', q: 'How does it ride on labels?' },
  { id: 'srv6', name: 'IPv6 data plane', q: 'How does it ride on addresses?' },
  { id: 'igp', name: 'Inside a network', q: 'How do routers learn SIDs?' },
  { id: 'bgp', name: 'BGP', q: 'How do services and domains join?' },
  { id: 'pce', name: 'Controllers', q: 'How does a server place paths?' },
  { id: 'oam', name: 'Repair and measure', q: 'What if it breaks?' },
  { id: 'svc', name: 'Services and uses', q: 'What is it for?' },
];

interface Gen { title: string; date: string; group: string; updates: string[]; cat: string; refs: string[] }
const G = generated as unknown as { asOf: string; rfcs: Record<string, Gen>; drafts: Record<string, { title: string; date: string; rev: string; queued: boolean }> };
export const AS_OF = G.asOf;

const CAT: Record<string, Status> = { 'Standards Track': 'std', Informational: 'info', Experimental: 'exp' };

export const DOCS: Doc[] = [
  ...(curated as [string, string, Lane, string][]).map(([id, short, lane, plain]): Doc => {
    const g = G.rfcs[id];
    return { id, label: `RFC ${id}`, short, title: g.title, lane, plain, date: g.date, wg: g.group, status: CAT[g.cat] ?? 'std', updates: g.updates, refs: g.refs, url: `https://www.rfc-editor.org/rfc/rfc${id}.html` };
  }),
  ...(drafts as [string, string, string, Lane, string, Status | 'active'][]).map(([id, name, short, lane, plain, st]): Doc => {
    const g = G.drafts[id];
    return { id, label: short, short, title: g.title, lane, plain, date: g.date.slice(0, 7), wg: name.startsWith('draft-ietf-') ? name.split('-')[2].toUpperCase() : 'individual', status: st !== 'active' ? st : g.queued ? 'queue' : 'draft', updates: [], refs: [], url: `https://datatracker.ietf.org/doc/${name}/`, rev: `${name}-${g.rev}` };
  }),
];

/** Older proposals and the RFC that carries their idea today. */
export const BECAME: Record<string, string> = { usid: '9800', gsrv6: '9800', srm6: '9631' };

const BY = new Map(DOCS.map((d) => [d.id, d]));
export const doc = (id: string): Doc | undefined => BY.get(id);
export const docLabel = (id: string): string => BY.get(id)?.label ?? `RFC ${id}`;
export const usedBy = (id: string): Doc[] => DOCS.filter((d) => d.refs.includes(id) || d.updates.includes(id));

export const STATUS: Record<Status, { name: string; cls: string; key: string }> = {
  std: { name: 'Standards Track RFC', cls: 'std', key: 'Standards Track' }, info: { name: 'Informational RFC', cls: 'info', key: 'Informational' }, exp: { name: 'Experimental RFC', cls: 'exp', key: 'Experimental' },
  queue: { name: 'Approved, awaiting RFC number', cls: 'mov', key: 'Approved' }, draft: { name: 'Draft in progress', cls: 'mov', key: 'Draft' }, ended: { name: 'Expired draft', cls: 'opn', key: 'Expired' }, merged: { name: 'Folded into an RFC', cls: '', key: 'Became an RFC' },
};

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const when = (d: string): string => `${MONTH[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;

export const ERAS: { year: number; head: string; text: string }[] = [
  { year: 2016, head: 'The ask', text: 'Operators write down why they want source routing without per-flow state in the core.' },
  { year: 2018, head: 'The idea is fixed', text: 'RFC 8402 defines segments once, for two data planes: MPLS and IPv6.' },
  { year: 2019, head: 'The MPLS wave', text: 'SR-MPLS and its routing extensions land together in December. It reuses existing label hardware.' },
  { year: 2020, head: 'IPv6 gets its header', text: 'The Segment Routing Header is published. SRv6 now has a data plane.' },
  { year: 2021, head: 'Addresses become programs', text: 'RFC 8986 names the instructions: End, End.X, End.DT4.' },
  { year: 2022, head: 'Policies and services', text: 'SR Policy gives paths a name and a purpose. BGP learns to carry SRv6 service SIDs.' },
  { year: 2023, head: 'The control plane catches up', text: 'IS-IS, OSPFv3 and BGP-LS learn SRv6. Flexible Algorithm arrives. Mobile use is described.' },
  { year: 2024, head: 'Address space and slices', text: '5f00::/16 is set aside for SIDs. The rival CRH is published as an experiment.' },
  { year: 2025, head: 'The big year', text: 'Compression (9800), fast reroute (9855) and BGP-delivered policies (9830) are finally RFCs.' },
  { year: 2026, head: 'Filling in the edges', text: 'Multicast trees and MPLS network actions are published. SRv6 security and circuit-style paths are approved and waiting for a number. New drafts look at operations and AI clusters.' },
];
