import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LINKS, NODES, nextHop, pathLinks, shortestPath, spf, tiLfa, linkBetween, neighbours, type Seg } from './topology.ts';
import { overhead, simulate, simulateMpls, simulateNaive, simulateRepair, type Encoding } from './sim.ts';

const VIA5: Seg[] = [{ t: 'node', n: 5 }, { t: 'node', n: 8 }];
const FORCE45: Seg[] = [{ t: 'node', n: 4 }, { t: 'adj', a: 4, b: 5 }, { t: 'node', n: 8 }];
const ENCS: Encoding[] = ['mpls', 'srh', 'next', 'replace'];

test('every shortest path is unique (no hidden ECMP), for both metrics', () => {
  for (const m of ['igp', 'delay'] as const) for (const s of NODES) {
    const { dist } = spf(s.id, m);
    for (const d of NODES) if (d.id !== s.id) {
      const parents = neighbours(d.id).filter((n) => dist[n] + (linkBetween(n, d.id) as (typeof LINKS)[0])[m] === dist[d.id]);
      assert.equal(parents.length, 1, `${m} ${s.id}->${d.id}`);
    }
  }
});

test('story paths are what the narration says', () => {
  assert.deepEqual(shortestPath(1, 8), [1, 2, 4, 6, 8]);
  assert.deepEqual(shortestPath(1, 8, 'delay'), [1, 3, 5, 7, 8]);
  for (const e of ENCS) {
    assert.deepEqual(simulate(e, 1, 8, VIA5).path, [1, 3, 5, 7, 8], e);
    assert.deepEqual(simulate(e, 1, 8, FORCE45).path, [1, 2, 4, 5, 7, 8], e);
  }
});

test('all four encodings take the same path and deliver, for many segment lists', () => {
  const lists: Seg[][] = [[{ t: 'node', n: 8 }]];
  for (const a of [2, 3, 4, 5, 6, 7]) for (const b of [2, 3, 4, 5, 6, 7]) if (a !== b) lists.push([{ t: 'node', n: a }, { t: 'node', n: b }, { t: 'node', n: 8 }]);
  lists.push([2, 5, 6, 3, 7, 4, 8].map((n) => ({ t: 'node', n })));
  for (const l of LINKS) if (l.a !== 1 && l.b !== 8) lists.push([{ t: 'node', n: l.a }, { t: 'adj', a: l.a, b: l.b }, { t: 'node', n: 8 }]);
  for (const segs of lists) {
    const ref = simulate('mpls', 1, 8, segs);
    assert.ok(ref.delivered);
    for (const e of ENCS) {
      const t = simulate(e, 1, 8, segs);
      assert.ok(t.delivered, `${e} ${JSON.stringify(segs)}`);
      assert.deepEqual(t.path, ref.path, `${e} ${JSON.stringify(segs)}`);
    }
  }
});

test('SR-MPLS: PHP, S bit and TTL', () => {
  const t = simulateMpls(1, 8, VIA5);
  assert.deepEqual(t.hops[0].leave.mpls?.map((e) => e.label), [16005, 16008, 80008]);
  assert.deepEqual(t.hops[0].leave.mpls?.map((e) => e.s), [0, 0, 1]);
  assert.deepEqual(t.hops[1].leave.mpls?.map((e) => e.label), [16008, 80008]); // 3 pops 16005 for 5
  assert.deepEqual(t.hops[3].leave.mpls?.map((e) => e.label), [80008]); // 7 pops 16008 for 8
  assert.equal(t.hops[1].leave.mpls?.[0].ttl, 254);
});

test('SRH: list is reversed, Segments Left counts down', () => {
  const t = simulate('srh', 1, 8, VIA5);
  const first = t.hops[0].leave;
  assert.deepEqual(first.srh?.list.map((l) => l.text), ['5f00:0:8:e004::', '5f00:0:5:1::']);
  assert.equal(first.srh?.sl, 1);
  assert.equal(first.da, '5f00:0:5:1::');
  assert.equal(first.bytes, 80);
  const at5 = t.hops.find((h) => h.node === 5);
  assert.equal(at5?.leave.srh?.sl, 0);
  assert.equal(at5?.leave.da, '5f00:0:8:e004::');
});

test('NEXT-CSID: shifts the address and needs no SRH for a short list', () => {
  const t = simulate('next', 1, 8, VIA5);
  assert.equal(t.hops[0].leave.da, '5f00:0:5:8:e004::');
  assert.equal(t.hops[0].leave.srh, undefined);
  assert.equal(t.hops[0].leave.bytes, 40);
  assert.equal(t.hops.find((h) => h.node === 5)?.leave.da, '5f00:0:8:e004::');
  const long = simulate('next', 1, 8, [2, 5, 6, 3, 7, 4, 8].map((n) => ({ t: 'node', n })));
  assert.equal(long.hops[0].leave.bytes, 40 + 8 + 16);
  assert.equal(long.hops[0].leave.srh?.sl, 1);
});

test('overhead formula agrees with simulated headers', () => {
  const ns = [5, 2, 6, 3, 7, 4]; // start with a non-neighbour, so nothing is popped before the first hop
  for (let k = 1; k <= 7; k++) {
    const segs: Seg[] = [...ns.slice(0, k - 1), 8].map((n) => ({ t: 'node', n }));
    for (const e of ENCS) assert.equal(simulate(e, 1, 8, segs).hops[0].leave.bytes, overhead(e, k, false), `${e} ${k}`);
  }
});

test('TI-LFA: 2-4 fails, plain redirect would loop, one segment repairs it', () => {
  assert.equal(nextHop(3, 8), 2); // 3 would hand it straight back
  const r = tiLfa('2-4', 2, 8);
  assert.deepEqual(r?.segs, [{ t: 'node', n: 5 }]);
  assert.deepEqual(r?.postPath, [2, 3, 5, 7, 8]);
});

test('TI-LFA: every single link failure is repaired for every destination, on pre-failure tables', () => {
  let worst = 0;
  for (const l of LINKS) for (const plr of [l.a, l.b]) for (const d of NODES) {
    if (d.id === plr || !pathLinks(shortestPath(plr, d.id)).includes(l.id) || nextHop(plr, d.id) !== (plr === l.a ? l.b : l.a)) continue;
    const r = tiLfa(l.id, plr, d.id);
    assert.ok(r, `${l.id} ${plr}->${d.id}`);
    worst = Math.max(worst, r.segs.length);
    // Walk: PLR forces the first hop; everyone else still uses the OLD tables.
    const walked = [plr, r.firstHop];
    let u = r.firstHop;
    const go = (t: number) => { let g = 0; while (u !== t && g++ < 20) { const n = nextHop(u, t); assert.notEqual([u, n].sort().join('-'), l.id, `crosses cut ${l.id} plr ${plr} d ${d.id}`); u = n; walked.push(u); } };
    for (const s of r.segs) if (s.t === 'node') go(s.n); else { assert.equal(u, s.a); u = s.b; walked.push(u); }
    go(d.id);
    assert.deepEqual(walked, r.postPath, `${l.id} plr ${plr} d ${d.id}`);
  }
  assert.ok(worst <= 2, `worst ${worst}`);
});

test('repair trace: 1,2,3,5,7,8 with 16005 on top; naive redirect loops', () => {
  const t = simulateRepair(1, 8, '2-4', 2);
  assert.deepEqual(t.path, [1, 2, 3, 5, 7, 8]);
  assert.ok(t.delivered);
  assert.deepEqual(t.hops[1].leave.mpls?.map((e) => e.label), [16005, 16008, 80008]);
  assert.deepEqual(t.hops[2].leave.mpls?.map((e) => e.label), [16008, 80008]);
  assert.deepEqual(simulateNaive().path, [1, 2, 3, 2, 3]);
});
