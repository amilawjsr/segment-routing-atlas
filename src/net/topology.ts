/**
 * One network, used by every scene. Costs are chosen so that every shortest
 * path is unique (no ECMP), which keeps each animation unambiguous.
 */
export interface NetNode { id: number; x: number; y: number; role: 'edge' | 'core' }
export interface NetLink { id: string; a: number; b: number; igp: number; delay: number }
export type Metric = 'igp' | 'delay';

export const NODES: NetNode[] = [
  { id: 1, x: 130, y: 300, role: 'edge' },
  { id: 2, x: 320, y: 150, role: 'core' },
  { id: 3, x: 320, y: 450, role: 'core' },
  { id: 4, x: 500, y: 150, role: 'core' },
  { id: 5, x: 500, y: 450, role: 'core' },
  { id: 6, x: 680, y: 150, role: 'core' },
  { id: 7, x: 680, y: 450, role: 'core' },
  { id: 8, x: 870, y: 300, role: 'edge' },
];

const link = (a: number, b: number, igp: number, delay: number): NetLink => ({ id: `${a}-${b}`, a, b, igp, delay });

export const LINKS: NetLink[] = [
  link(1, 2, 10, 8), link(1, 3, 10, 4),
  link(2, 3, 15, 3), link(2, 4, 10, 9),
  link(3, 5, 20, 5), link(4, 5, 20, 3),
  link(4, 6, 10, 9), link(5, 7, 20, 5),
  link(6, 7, 15, 3), link(6, 8, 10, 8),
  link(7, 8, 10, 4),
];

export const nodeById = (id: number): NetNode => {
  const n = NODES.find((x) => x.id === id);
  if (!n) throw new Error(`no node ${id}`);
  return n;
};
export const linkBetween = (a: number, b: number): NetLink | undefined =>
  LINKS.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
export const linkId = (a: number, b: number): string => linkBetween(a, b)?.id ?? '';
export const neighbours = (n: number, cut?: string): number[] =>
  LINKS.filter((l) => l.id !== cut && (l.a === n || l.b === n)).map((l) => (l.a === n ? l.b : l.a));

export interface Spf { dist: Record<number, number>; prev: Record<number, number> }

/** Dijkstra from `src`. `cut` removes one link. */
export function spf(src: number, metric: Metric = 'igp', cut?: string): Spf {
  const dist: Record<number, number> = {};
  const prev: Record<number, number> = {};
  const open = new Set(NODES.map((n) => n.id));
  for (const n of open) dist[n] = Infinity;
  dist[src] = 0;
  while (open.size) {
    const u = [...open].reduce((m, n) => (dist[n] < dist[m] ? n : m));
    open.delete(u);
    if (dist[u] === Infinity) break;
    for (const v of neighbours(u, cut)) {
      const d = dist[u] + (linkBetween(u, v) as NetLink)[metric];
      if (d < dist[v]) { dist[v] = d; prev[v] = u; }
    }
  }
  return { dist, prev };
}

export function shortestPath(a: number, b: number, metric: Metric = 'igp', cut?: string): number[] {
  const { prev } = spf(a, metric, cut);
  const path = [b];
  while (path[0] !== a) {
    const p = prev[path[0]];
    if (p === undefined) return [];
    path.unshift(p);
  }
  return path;
}

export const nextHop = (a: number, b: number, metric: Metric = 'igp', cut?: string): number =>
  shortestPath(a, b, metric, cut)[1];

export const pathCost = (p: number[], metric: Metric = 'igp'): number =>
  p.slice(1).reduce((s, n, i) => s + (linkBetween(p[i], n)?.[metric] ?? Infinity), 0);

export const pathLinks = (p: number[]): string[] => p.slice(1).map((n, i) => linkId(p[i], n));

export type Seg = { t: 'node'; n: number } | { t: 'adj'; a: number; b: number };

export interface Repair {
  cut: string; plr: number; dest: number;
  /** Nodes the PLR reaches without the failed link, on pre-failure tables. */
  p: number[];
  /** Nodes a direct neighbour of the PLR reaches without it (first hop forced). */
  extP: number[];
  /** Nodes that reach the destination without the failed link, on pre-failure tables. */
  q: number[];
  postPath: number[];
  segs: Seg[];
  firstHop: number;
}

const avoids = (a: number, b: number, cut: string): boolean => !pathLinks(shortestPath(a, b)).includes(cut);

/** TI-LFA link protection: repair along the post-convergence path (RFC 9855). */
export function tiLfa(cut: string, plr: number, dest: number): Repair | null {
  const postPath = shortestPath(plr, dest, 'igp', cut);
  if (postPath.length < 2) return null;
  const ids = NODES.map((n) => n.id);
  const firstHop = postPath[1];
  const p = ids.filter((n) => avoids(plr, n, cut));
  const extP = ids.filter((n) => n !== plr && avoids(firstHop, n, cut) && !shortestPath(firstHop, n).includes(plr));
  const q = ids.filter((n) => avoids(n, dest, cut) && !shortestPath(n, dest).includes(plr));
  const segs: Seg[] = [];
  // Furthest post-convergence node the first hop can reach safely.
  let pi = 1;
  for (let i = 1; i < postPath.length; i++) if (extP.includes(postPath[i])) pi = i; else break;
  let qi = postPath.findIndex((n, i) => i >= 1 && q.includes(n));
  if (qi === -1) qi = postPath.length - 1;
  if (qi > 1 || pi === 0) {
    const via = Math.min(pi, qi);
    if (via > 1) segs.push({ t: 'node', n: postPath[via] });
    for (let i = via; i < qi; i++) segs.push({ t: 'adj', a: postPath[i], b: postPath[i + 1] });
  }
  return { cut, plr, dest, p, extP, q, postPath, segs, firstHop };
}
