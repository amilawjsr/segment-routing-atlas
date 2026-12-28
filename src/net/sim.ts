import { nextHop, shortestPath, tiLfa, type Seg } from './topology.ts';

export type Encoding = 'mpls' | 'srh' | 'next' | 'replace';
export type Kind = 'node' | 'adj' | 'svc';

/** One visible instruction, as drawn on the packet. */
export interface Tag { key: string; kind: Kind; text: string; short: string; seg: string; active: boolean; done?: boolean }

export interface MplsEntry { label: number; s: 0 | 1; ttl: number; kind: Kind; seg: string; key: string }

export interface Header {
  enc: Encoding | 'ip';
  tags: Tag[];
  bytes: number;
  mpls?: MplsEntry[];
  da?: string;
  daParts?: { text: string; role: 'block' | 'active' | 'next' | 'svc' | 'zero' | 'index' }[];
  hopLimit?: number;
  srh?: { sl: number; last: number; list: { text: string; parts?: string[] }[]; activeIndex?: number };
}

export interface Hop {
  node: number;
  arrive: Header;
  leave: Header;
  next?: number;
  op: { code: string; sr: 'PUSH' | 'CONTINUE' | 'NEXT' | 'NONE'; plain: string; detail: string; rfc: number[] };
  table: { name: string; key: string; value: string }[];
}

export interface Trace { enc: Encoding | 'ip'; hops: Hop[]; path: number[]; delivered: boolean }

export const SRGB_BASE = 16000;
export const nodeLabel = (n: number): number => SRGB_BASE + n;
export const adjLabel = (a: number, b: number): number => 24000 + a * 10 + b;
export const VPN_LABEL = 80008;

const h4 = (v: string): string => v.padStart(4, '0');
export const locator = (n: number): string => `5f00:0:${n}::/48`;
export const FN_END = '1';
export const fnAdj = (a: number, b: number): string => `e0${a}${b}`;
export const FN_DT4 = 'e004';
export const endSid = (n: number): string => `5f00:0:${n}:${FN_END}::`;
export const endXSid = (a: number, b: number): string => `5f00:0:${a}:${fnAdj(a, b)}::`;
export const dt4Sid = (n: number): string => `5f00:0:${n}:${FN_DT4}::`;

export const segName = (s: Seg): string => (s.t === 'node' ? `Node ${s.n}` : `Link ${s.a}→${s.b}`);
export const ipHeader = (): Header => ({ enc: 'ip', tags: [], bytes: 0 });

/** Merge "go to node X" + "use X's link" when one SRv6 SID can express both. */
interface Instr { node: number; fn: string; kind: Kind; seg: string; key: string; via?: number }
export function toSrv6(segs: Seg[], egress: number): Instr[] {
  const out: Instr[] = [];
  segs.forEach((s, i) => {
    const nxt = segs[i + 1];
    if (s.t === 'node') {
      if (nxt?.t === 'adj' && nxt.a === s.n) return;
      if (i === segs.length - 1 && s.n === egress) return;
      out.push({ node: s.n, fn: FN_END, kind: 'node', seg: segName(s), key: `k${i}` });
    } else out.push({ node: s.a, fn: fnAdj(s.a, s.b), kind: 'adj', seg: segName(s), key: `k${i}`, via: s.b });
  });
  out.push({ node: egress, fn: FN_DT4, kind: 'svc', seg: `VPN at ${egress}`, key: 'svc' });
  return out;
}

/* ---------- plain IP ---------- */
export function simulateIp(src: number, dst: number): Trace {
  const path = shortestPath(src, dst);
  return {
    enc: 'ip', path, delivered: true,
    hops: path.map((node, i) => ({
      node, arrive: ipHeader(), leave: ipHeader(), next: path[i + 1],
      op: {
        code: 'IP lookup', sr: 'NONE',
        plain: path[i + 1] ? `Router ${node} looks up the destination and decides for itself: next is ${path[i + 1]}.` : `Router ${node} delivers the packet.`,
        detail: 'Longest-prefix match on the destination address. The packet has no say in the route.', rfc: [],
      },
      table: [{ name: 'Routing table', key: `Site B (behind ${dst})`, value: path[i + 1] ? `send to ${path[i + 1]}` : 'deliver' }],
    })),
  };
}

/* ---------- SR-MPLS ---------- */
function mplsHeader(stack: MplsEntry[]): Header {
  return {
    enc: 'mpls', bytes: stack.length * 4,
    mpls: stack.map((e, i) => ({ ...e, s: i === stack.length - 1 ? 1 : 0 })),
    tags: stack.map((e, i) => ({ key: e.key, kind: e.kind, text: String(e.label), short: e.kind === 'svc' ? 'VPN' : e.kind === 'adj' ? e.seg.replace('Link ', '') : e.seg.replace('Node ', ''), seg: e.seg, active: i === 0 })),
  };
}

export function simulateMpls(src: number, egress: number, segs: Seg[], cut?: string, force?: number): Trace {
  let stack: MplsEntry[] = [];
  const hops: Hop[] = [];
  let u = src;
  const path = [u];
  let guard = 0;
  while (guard++ < 24) {
    const arrive = stack.length ? mplsHeader(stack) : ipHeader();
    const table: Hop['table'] = [];
    let code = '';
    let plain = '';
    let detail = '';
    let sr: Hop['op']['sr'] = 'CONTINUE';
    let ttl = stack[0]?.ttl ?? 256;
    if (guard === 1) {
      stack = segs.map((s, i) => ({
        label: s.t === 'node' ? nodeLabel(s.n) : adjLabel(s.a, s.b), s: 0 as const, ttl: 255,
        kind: s.t, seg: segName(s), key: `k${i}`,
      }));
      stack.push({ label: VPN_LABEL, s: 1, ttl: 255, kind: 'svc', seg: `VPN at ${egress}`, key: 'svc' });
      code = `Push ${stack.length} labels`; sr = 'PUSH';
      plain = `Router ${u} writes the whole route onto the packet, once.`;
      detail = `Label stack, top first: ${stack.map((e) => e.label).join(', ')}. Only this router knows which flow took which path.`;
      ttl = 256;
    }
    // Consume labels that end here.
    let out: number | undefined;
    for (;;) {
      const top = stack[0];
      if (!top) break;
      if (top.kind === 'svc') {
        if (u === egress) {
          table.push({ name: 'Label table', key: String(top.label), value: 'pop, look up in customer table' });
          stack = [];
          code = 'Pop VPN label, deliver'; sr = 'NEXT';
          plain = `Label ${top.label} is router ${u}'s own. It names the customer table to use, so the original packet comes out untouched.`;
          detail = 'The bottom label (S = 1) was assigned by this router and advertised in BGP. No transit router ever looked at it.';
        }
        break;
      }
      if (top.kind === 'adj') {
        const [a, b] = top.seg.replace('Link ', '').split('→').map(Number);
        if (a !== u) break;
        table.push({ name: 'Label table', key: String(top.label), value: `pop, send out link to ${b}` });
        stack = stack.slice(1);
        out = b;
        if (guard > 1) { code = 'Pop, use that link'; sr = 'NEXT'; plain = `Label ${top.label} means "my own link to ${b}". Router ${u} obeys, even though its shortest path may differ.`; detail = 'Adjacency SIDs are local by default: the label only has meaning at the router that assigned it.'; }
        break;
      }
      const d = top.label - SRGB_BASE;
      if (d === u) { stack = stack.slice(1); continue; }
      out = nextHop(u, d, 'igp', cut);
      if (guard === 1 && force) out = force;
      if (out === undefined) break;
      if (out === d) {
        table.push({ name: 'Label table', key: String(top.label), value: `pop, send to ${d}` });
        stack = stack.slice(1);
        if (guard > 1) { code = 'Pop early (PHP)'; sr = 'NEXT'; plain = `Router ${u} is the last stop before ${d}, so it removes label ${top.label} now and saves ${d} the work.`; detail = 'Penultimate hop popping: the default for a Prefix-SID in IS-IS and OSPF unless the no-PHP flag is set.'; }
        else detail += ` Router ${d} is one hop away, so the first label is already popped before sending.`;
      } else {
        table.push({ name: 'Label table', key: String(top.label), value: `swap ${top.label}, send to ${out}` });
        if (guard > 1) { code = 'Swap to the same label'; sr = 'CONTINUE'; plain = `Not for me. Router ${u} forwards toward ${d} along its normal shortest path and leaves the instruction in place.`; detail = `Every router uses the same label block here, so ${top.label} is swapped for ${top.label}.`; }
      }
      break;
    }
    if (stack[0]) stack = [{ ...stack[0], ttl: ttl - 1 }, ...stack.slice(1)];
    const leave = stack.length ? mplsHeader(stack) : ipHeader();
    const delivered = u === egress && !stack.length;
    hops.push({ node: u, arrive, leave, next: delivered ? undefined : out, op: { code, sr, plain, detail, rfc: [8660, 8402] }, table });
    if (delivered) return { enc: 'mpls', hops, path, delivered: true };
    if (out === undefined) break;
    u = out;
    path.push(u);
  }
  return { enc: 'mpls', hops, path, delivered: false };
}

/** Packet for `dest` meets a cut at the PLR, which pushes the TI-LFA repair. Everyone else still uses the old tables. */
export function simulateRepair(src: number, dest: number, cut: string, plr: number): Trace {
  const before = simulateMpls(src, dest, [{ t: 'node', n: dest }]);
  const r = tiLfa(cut, plr, dest);
  const k = before.path.indexOf(plr);
  if (!r || k < 0) return before;
  const after = simulateMpls(plr, dest, [...r.segs, { t: 'node', n: dest }], undefined, r.firstHop);
  const first = after.hops[0];
  const names = r.segs.map((s) => (s.t === 'node' ? nodeLabel(s.n) : adjLabel(s.a, s.b)));
  const merged: Hop = {
    ...first, arrive: before.hops[k].arrive,
    op: {
      code: names.length ? `Push repair ${names.join(', ')}` : 'Switch to backup link', sr: 'PUSH', rfc: [9855],
      plain: names.length
        ? `Router ${plr} sees its link go dark and adds one more instruction on top: go via ${r.segs.map(segName).join(', then ').toLowerCase()} first.`
        : `Router ${plr} switches to its link to ${r.firstHop}. That neighbour's normal route already avoids the break.`,
      detail: 'The backup was computed and installed before the failure, so nothing has to be calculated or signalled now.',
    },
    table: [{ name: 'Backup entry', key: `to ${dest}, primary link down`, value: `${names.length ? `push ${names.join(', ')}, ` : ''}send to ${r.firstHop}` }],
  };
  const hops = [...before.hops.slice(0, k), merged, ...after.hops.slice(1)];
  return { enc: 'mpls', hops, path: hops.map((h) => h.node), delivered: after.delivered };
}

/** What happens if the PLR just hands the packet to its other neighbour with no instruction. */
export function simulateNaive(): Trace {
  const t = simulateMpls(1, 8, [{ t: 'node', n: 8 }]);
  const [a, two] = t.hops;
  const h = two.leave;
  const mk = (node: number, next: number, plain: string): Hop => ({ node, next, arrive: h, leave: h, table: [{ name: 'Label table', key: '16008', value: `swap 16008, send to ${next}` }], op: { code: node === 2 ? 'Try the other link' : 'Follow my own table', sr: 'CONTINUE', plain, detail: 'This is a micro-loop: 3 has not heard about the failure yet.', rfc: [9855] } });
  const x = mk(2, 3, 'Router 2 lost its link to 4, so it hands the packet to 3 and hopes.');
  const y = mk(3, 2, "Router 3's shortest path to 8 is through 2 (cost 45, against 50 the other way). It sends the packet straight back.");
  const hops = [a, { ...x, arrive: a.leave }, y, x, y];
  return { enc: 'mpls', hops, path: hops.map((q) => q.node), delivered: false };
}

/* ---------- SRv6, all three encodings ---------- */
const CSID_PER_CONTAINER = 6; // 32-bit block, 16-bit CSIDs: (128 - 32) / 16

export function packNext(instrs: Instr[]): { words: string[]; keys: string[] }[] {
  const out: { words: string[]; keys: string[] }[] = [{ words: [], keys: [] }];
  for (const x of instrs) {
    const words = x.fn === FN_END ? [String(x.node)] : [String(x.node), x.fn];
    let c = out[out.length - 1];
    if (c.words.length + words.length > CSID_PER_CONTAINER) { c = { words: [], keys: [] }; out.push(c); }
    for (const w of words) { c.words.push(w); c.keys.push(x.key); }
  }
  return out;
}
const nextAddr = (words: string[]): string => {
  const w = [...words];
  return `5f00:0:${w.join(':')}${w.length < CSID_PER_CONTAINER ? '::' : ''}`;
};
const REPLACE_K = 4; // four 32-bit CSIDs per 128-bit container

export function simulateSrv6(enc: 'srh' | 'next' | 'replace', src: number, egress: number, segs: Seg[]): Trace {
  const ins = toSrv6(segs, egress);
  const hops: Hop[] = [];
  let u = src;
  const path = [u];
  let hl = 64;
  let at = 0; // index of the active instruction
  let shifted = 0; // words consumed in the current NEXT-CSID container
  const conts = packNext(ins);
  let cont = 0;
  const wordsOf = (x: Instr): number => (x.fn === FN_END ? 1 : 2);

  const header = (): Header => {
    const tags: Tag[] = ins.map((x, i) => ({
      key: x.key, kind: x.kind, seg: x.seg, active: i === at, done: i < at,
      short: x.kind === 'svc' ? 'VPN' : x.kind === 'adj' ? x.seg.replace('Link ', '') : String(x.node),
      text: enc === 'srh' ? `5f00:0:${x.node}:${x.fn}::` : enc === 'next' ? (x.fn === FN_END ? h4(String(x.node)) : `${h4(String(x.node))}:${x.fn}`) : `${h4(String(x.node))}:${h4(x.fn)}`,
    }));
    const visible = enc === 'next' ? tags.filter((t) => !t.done) : tags;
    if (enc === 'srh') {
      const list = [...ins].reverse().map((x) => ({ text: `5f00:0:${x.node}:${x.fn}::` }));
      const x = ins[at];
      return {
        enc, tags: visible, bytes: 40 + 8 + 16 * ins.length, hopLimit: hl, da: `5f00:0:${x.node}:${x.fn}::`,
        daParts: [{ text: '5f00:0000', role: 'block' }, { text: h4(String(x.node)), role: 'active' }, { text: h4(x.fn), role: x.kind === 'svc' ? 'svc' : 'active' }, { text: '0000:0000:0000:0000', role: 'zero' }],
        srh: { sl: ins.length - 1 - at, last: ins.length - 1, list },
      };
    }
    if (enc === 'next') {
      const left = conts[cont].words.slice(shifted);
      const n = wordsOf(ins[at]);
      const parts: Header['daParts'] = [{ text: '5f00:0000', role: 'block' }];
      left.forEach((w, i) => parts.push({ text: h4(w), role: i < n ? (ins[at].kind === 'svc' ? 'svc' : 'active') : 'next' }));
      for (let i = left.length; i < CSID_PER_CONTAINER; i++) parts.push({ text: '0000', role: 'zero' });
      const srhList = conts.slice(1).map((c) => ({ text: nextAddr(c.words) })).reverse();
      return {
        enc, tags: visible, hopLimit: hl, da: nextAddr(left), daParts: parts,
        bytes: 40 + (srhList.length ? 8 + 16 * srhList.length : 0),
        srh: srhList.length ? { sl: conts.length - 1 - cont, last: srhList.length - 1, list: srhList } : undefined,
      };
    }
    // REPLACE-CSID, reduced: the first SID sits in the DA, the rest are packed in the SRH.
    const rest = ins.slice(1);
    const nC = Math.ceil(rest.length / REPLACE_K);
    const list: { text: string; parts: string[] }[] = [];
    for (let c = 0; c < nC; c++) {
      const slice = rest.slice(c * REPLACE_K, (c + 1) * REPLACE_K);
      const cells: string[] = Array(REPLACE_K).fill('0000:0000');
      // First CSID of a container sits in the least significant position (highest index).
      slice.forEach((x, i) => { cells[i] = `${h4(String(x.node))}:${h4(x.fn)}`; });
      list.unshift({ text: [...cells].reverse().join(':'), parts: [...cells].reverse() });
    }
    const x = ins[at];
    const idx = at === 0 ? 0 : REPLACE_K - 1 - ((at - 1) % REPLACE_K);
    const sl = at === 0 ? nC : nC - 1 - Math.floor((at - 1) / REPLACE_K);
    return {
      enc, tags: visible, hopLimit: hl, bytes: 40 + (nC ? 8 + 16 * nC : 0),
      da: `5f00:0:0:${x.node}:${x.fn}::${idx || ''}`,
      daParts: [{ text: '5f00:0000:0000', role: 'block' }, { text: `${h4(String(x.node))}:${h4(x.fn)}`, role: x.kind === 'svc' ? 'svc' : 'active' }, { text: `0000:0000`, role: 'zero' }, { text: h4(String(idx)), role: 'index' }],
      srh: nC ? { sl, last: nC - 1, list, activeIndex: idx } : undefined,
    };
  };

  let guard = 0;
  while (guard++ < 24) {
    const arrive = guard === 1 ? ipHeader() : header();
    const table: Hop['table'] = [];
    let code = '';
    let plain = '';
    let detail = '';
    let sr: Hop['op']['sr'] = 'CONTINUE';
    let out: number | undefined;
    const rfc = enc === 'srh' ? [8986, 8754] : [9800, 8986];
    if (guard === 1) {
      const h = header();
      code = enc === 'srh' ? 'Wrap in IPv6 + routing header' : h.srh ? 'Wrap in IPv6 + compressed list' : 'Wrap in IPv6 only';
      sr = 'PUSH';
      plain = enc === 'next' && !h.srh
        ? `Router ${u} wraps the packet in one IPv6 header. The whole route fits inside the destination address.`
        : `Router ${u} wraps the packet in a new IPv6 header and writes the route next to it.`;
      detail = enc === 'srh'
        ? `H.Encaps: ${h.bytes} bytes added. The segment list is stored in reverse, and Segments Left = ${h.srh?.sl} points at the active one.`
        : `H.Encaps.Red: ${h.bytes} bytes added${h.srh ? ', because the first entry already sits in the destination address' : ' and no routing header needed'}.`;
    }
    while (ins[at].node === u && u !== src || (guard === 1 && ins[at].node === u)) {
      const x = ins[at];
      if (x.kind === 'svc') {
        table.push({ name: 'My SID table', key: `${dt4Sid(u)}`, value: 'End.DT4: unwrap, customer table' });
        const leave = ipHeader();
        hops.push({
          node: u, arrive, leave, table,
          op: { code: 'End.DT4: unwrap, deliver', sr: 'NEXT', plain: `The destination address is router ${u}'s own VPN instruction. It removes the outer header and looks up the customer table.`, detail: 'One SID does two jobs here: it brought the packet to this router and it names the service. SR-MPLS needed two labels.', rfc: enc === 'srh' ? [8986] : [9800, 8986] },
        });
        return { enc, hops, path, delivered: true };
      }
      table.push({ name: 'My SID table', key: enc === 'next' ? `5f00:0:${u}${x.fn === FN_END ? '' : `:${x.fn}`}::/${x.fn === FN_END ? 48 : 64}` : enc === 'replace' ? `5f00:0:0:${u}:${x.fn}::/80` : `5f00:0:${u}:${x.fn}::`, value: x.via ? `next, then link to ${x.via}` : 'next segment' });
      shifted += wordsOf(x);
      at++;
      const rolled = enc === 'next' && shifted >= conts[cont].words.length;
      if (rolled) { cont++; shifted = 0; }
      if (guard > 1) {
        sr = 'NEXT';
        const fam = x.via ? 'End.X' : 'End';
        if (enc === 'srh') {
          code = `${fam}: copy next SID`;
          plain = `That address is mine. Router ${u} moves the pointer down one and copies the next instruction into the destination address.`;
          detail = `Segments Left ${ins.length - at} → ${ins.length - 1 - at}; the new destination comes from Segment List[${ins.length - 1 - at}]. The list itself stays on the packet.`;
        } else if (enc === 'next') {
          code = rolled ? `${fam}: load next container` : `${fam}: shift left ${wordsOf(x) * 16} bits`;
          plain = rolled ? `This container is used up, so router ${u} loads the next one from the routing header.` : `That is my ID in front. Router ${u} erases it and slides the rest of the address left, which reveals the next instruction.`;
          detail = rolled ? 'The argument is zero, so the normal SRH step runs: Segments Left goes down and the next container is copied in.' : 'No routing header is read. The 32-bit block stays put; zeros fill in from the right.';
        } else {
          code = `${fam}: replace 32 bits`;
          plain = `Router ${u} fetches the next short ID from the packed list and writes it over the one in the address.`;
          detail = 'The low bits of the address hold an index that says which slot of the container is active.';
        }
      }
      if (x.via) { out = x.via; table[table.length - 1].value = `next, then link to ${x.via}`; if (guard > 1) plain += ` Then it sends the packet out of its link to ${x.via}.`; break; }
      if (ins[at].node !== u) break;
    }
    if (out === undefined) out = nextHop(u, ins[at].node);
    if (sr === 'CONTINUE') {
      code = 'Plain IPv6 forwarding';
      plain = `Not for me. To router ${u} this is an ordinary IPv6 packet heading for ${ins[at].node}, so it just forwards it.`;
      detail = `Longest-prefix match on ${locator(ins[at].node)}. A transit router does not need to support SRv6 at all.`;
    }
    if (guard === 1 || sr === 'CONTINUE' || !ins[at]) table.push({ name: 'IPv6 routes', key: enc === 'replace' ? `5f00:0:0:${ins[at].node}::/64` : locator(ins[at].node), value: `send to ${out}` });
    else if (!table[table.length - 1].value.includes('link')) table.push({ name: 'IPv6 routes', key: enc === 'replace' ? `5f00:0:0:${ins[at].node}::/64` : locator(ins[at].node), value: `send to ${out}` });
    if (guard > 1) hl--;
    hops.push({ node: u, arrive, leave: header(), next: out, op: { code, sr, plain, detail, rfc: sr === 'CONTINUE' ? [8754] : rfc }, table });
    if (out === undefined) break;
    u = out;
    path.push(u);
  }
  return { enc, hops, path, delivered: false };
}

export const simulate = (enc: Encoding, src: number, egress: number, segs: Seg[]): Trace =>
  enc === 'mpls' ? simulateMpls(src, egress, segs) : simulateSrv6(enc, src, egress, segs);

/** Bytes added to the customer packet for a list of n node segments, the last being the egress that hosts the VPN. */
export function overhead(enc: Encoding, n: number, reduced = true): number {
  if (enc === 'mpls') return 4 * (n + 1);
  if (enc === 'srh') { const inSrh = reduced ? n - 1 : n; return 40 + (inSrh ? 8 + 16 * inSrh : 0); }
  if (enc === 'next') { const c = Math.ceil((n + 1) / CSID_PER_CONTAINER); return 40 + (c > 1 ? 8 + 16 * (c - 1) : 0); }
  const c = Math.ceil((n - 1) / REPLACE_K);
  return 40 + (c ? 8 + 16 * c : 0);
}
