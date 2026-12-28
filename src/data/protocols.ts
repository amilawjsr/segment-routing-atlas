export type PacketProto = 'sr-mpls' | 'srv6' | 'usid' | 'gsrv6';

export interface HopNode {
  id: string;
  label: string;
  role: string;
  nodeIdx: number;
  usid: string;
  fullSid: string;
  gsid: string;
}

export const HOP_PATH: HopNode[] = [
  { id: 'pe1', label: 'PE-1', role: 'Ingress', nodeIdx: 101, usid: '0101', fullSid: '5f00:0101:e001::', gsid: '0101' },
  { id: 'p1', label: 'P-1', role: 'Transit', nodeIdx: 201, usid: '0201', fullSid: '5f00:0201:0001::', gsid: '0201' },
  { id: 'p2', label: 'P-2', role: 'Transit', nodeIdx: 202, usid: '0202', fullSid: '5f00:0202:0001::', gsid: '0202' },
  { id: 'p3', label: 'P-3', role: 'Transit', nodeIdx: 203, usid: '0203', fullSid: '5f00:0203:0001::', gsid: '0203' },
  { id: 'p4', label: 'P-4', role: 'PSP/PHP', nodeIdx: 204, usid: '0204', fullSid: '5f00:0204:0001::', gsid: '0204' },
  { id: 'pe2', label: 'PE-2', role: 'Egress', nodeIdx: 102, usid: 'e002', fullSid: '5f00:0102:e002::', gsid: 'e002' },
];

export interface ControlProtocol {
  id: string;
  name: string;
  rfc: string;
  plane: 'Underlay IGP' | 'Overlay BGP' | 'Controller' | 'Policy';
  carries: string;
  color: string;
}

export const CONTROL_PROTOCOLS: ControlProtocol[] = [
  { id: 'isis', name: 'IS-IS', rfc: 'RFC 8667 / 9352', plane: 'Underlay IGP', carries: 'SRGB · Prefix-SID · SRv6 Locator', color: '#1B5E9E' },
  { id: 'ospf', name: 'OSPFv3', rfc: 'RFC 8665 / 9513', plane: 'Underlay IGP', carries: 'SRv6 Locators · End/End.X SIDs', color: '#0E7668' },
  { id: 'bgpls', name: 'BGP-LS', rfc: 'RFC 9514 / 9857', plane: 'Controller', carries: 'TED · Delay/Loss · SR Policy', color: '#B46218' },
  { id: 'pcep', name: 'PCEP', rfc: 'RFC 8664 / 9603', plane: 'Controller', carries: 'Computed SID Lists → Headend', color: '#C93B22' },
  { id: 'bgp', name: 'BGP EVPN/VPN', rfc: 'RFC 9252 / 9819', plane: 'Overlay BGP', carries: 'Service SID · End.DT4 / DT6 / Args', color: '#8C2342' },
  { id: 'flex', name: 'Flex-Algo', rfc: 'RFC 9350', plane: 'Policy', carries: 'FAD · Min-Delay · Exclude SRLG', color: '#3B4252' },
];

export interface OverheadSpec {
  id: PacketProto;
  label: string;
  rfc: string;
  color: string;
  formula: string;
  bytesAt6Hops: number;
  bytesAt10Hops: number;
  srhPresent: string;
  maxBeforeSrh: string;
}

export const OVERHEAD_SPECS: OverheadSpec[] = [
  {
    id: 'sr-mpls',
    label: 'SR-MPLS',
    rfc: 'RFC 8660',
    color: '#1B5E9E',
    formula: '4B × N',
    bytesAt6Hops: 24,
    bytesAt10Hops: 40,
    srhPresent: 'None',
    maxBeforeSrh: 'RLD Limit',
  },
  {
    id: 'usid',
    label: 'SRv6 uSID',
    rfc: 'RFC 9800',
    color: '#C93B22',
    formula: '40B IPv6 + 0B (≤6)',
    bytesAt6Hops: 40,
    bytesAt10Hops: 64,
    srhPresent: '0B ≤6 hops',
    maxBeforeSrh: '6 uSIDs/DA',
  },
  {
    id: 'gsrv6',
    label: 'G-SRv6',
    rfc: 'RFC 9800',
    color: '#8C2342',
    formula: '40B + 8B + 4B×N',
    bytesAt6Hops: 72,
    bytesAt10Hops: 88,
    srhPresent: 'SRH + SI',
    maxBeforeSrh: '1 (Needs SRH)',
  },
  {
    id: 'srv6',
    label: 'SRv6 Classic',
    rfc: 'RFC 8754',
    color: '#0E7668',
    formula: '40B + 8B + 16B×N',
    bytesAt6Hops: 144,
    bytesAt10Hops: 208,
    srhPresent: 'Full SRH',
    maxBeforeSrh: '1 (Needs SRH)',
  },
];

export function computeOverheadBytes(proto: PacketProto, hops: number): number {
  const n = Math.max(1, hops);
  if (proto === 'sr-mpls') return 4 * n;
  if (proto === 'srv6') return 40 + 8 + 16 * n;
  if (proto === 'usid') {
    if (n <= 6) return 40;
    const extraCarriers = Math.ceil((n - 6) / 6);
    return 40 + 8 + 16 * extraCarriers;
  }
  // G-SRv6 (32-bit C-SIDs packed 4 per 128-bit word inside SRH)
  const words = Math.ceil(n / 4);
  return 40 + 8 + 16 * words;
}

export interface UsidRegisterState {
  block: string;
  slots: { hex: string; role: string; kind: 'active' | 'pending' | 'arg' | 'empty' }[];
  opLabel: string;
}

export function getUsidStateAtHop(hopIndex: number): UsidRegisterState {
  const seq = [
    { hex: '0201', role: 'uN P-1', kind: 'active' as const },
    { hex: '0202', role: 'uN P-2', kind: 'pending' as const },
    { hex: '0203', role: 'uN P-3', kind: 'pending' as const },
    { hex: '0204', role: 'uN P-4', kind: 'pending' as const },
    { hex: 'e002', role: 'uDT4', kind: 'arg' as const },
    { hex: '0000', role: 'EoC', kind: 'empty' as const },
  ];
  const shift = Math.min(hopIndex, 5);
  const shifted = seq.slice(shift).map((s, idx) => ({
    ...s,
    kind: idx === 0 ? (s.hex === 'e002' ? 'arg' : 'active') : s.kind,
  }));
  while (shifted.length < 6) {
    shifted.push({ hex: '0000', role: 'PAD', kind: 'empty' });
  }
  const ops = [
    'H.Encaps.Red → Push 40B IPv6 DA',
    'uN Match 5f00:0000:0201:: · SHIFT << 16',
    'uN Match 5f00:0000:0202:: · SHIFT << 16',
    'uN Match 5f00:0000:0203:: · SHIFT << 16',
    'uN Match 5f00:0000:0204:: · SHIFT << 16',
    'uDT4 Match e002 · Decap IPv6 → VRF',
  ];
  return {
    block: '5f00:0000',
    slots: shifted,
    opLabel: ops[hopIndex] ?? ops[0],
  };
}

export interface MplsStackState {
  labels: { value: number; sBit: 0 | 1; ttl: number; role: string; top?: boolean }[];
  opLabel: string;
}

export function getMplsStateAtHop(hopIndex: number): MplsStackState {
  const full = [
    { value: 16201, sBit: 0 as const, ttl: 64, role: 'P-1 Node' },
    { value: 16202, sBit: 0 as const, ttl: 63, role: 'P-2 Node' },
    { value: 16203, sBit: 0 as const, ttl: 62, role: 'P-3 Node' },
    { value: 16102, sBit: 0 as const, ttl: 61, role: 'PE-2 Node' },
    { value: 24002, sBit: 1 as const, ttl: 64, role: 'VPN Svc' },
  ];
  if (hopIndex === 0) {
    return {
      labels: full.map((l, i) => ({ ...l, top: i === 0 })),
      opLabel: 'PUSH [16201, 16202, 16203, 16102, 24002]',
    };
  }
  const sliced = full.slice(Math.min(hopIndex, 4)).map((l, i) => ({
    ...l,
    ttl: Math.max(50, l.ttl - hopIndex),
    top: i === 0,
  }));
  const ops = [
    '',
    'POP 16201 → Expose 16202 (Adj/Node)',
    'POP 16202 → Expose 16203',
    'POP 16203 → Expose 16102',
    'PHP POP 16102 → Expose Service 24002',
    'POP 24002 (S=1) → Lookup VRF IPv4',
  ];
  return {
    labels: sliced,
    opLabel: ops[hopIndex] ?? ops[5],
  };
}

export interface ClassicSrv6State {
  da: string;
  sl: number;
  srhList: string[];
  opLabel: string;
  flavor: string;
}

export function getClassicSrv6AtHop(hopIndex: number): ClassicSrv6State {
  const sids = [
    '5f00:0102:e002::', // SL=0
    '5f00:0204:0001::', // SL=1
    '5f00:0203:0001::', // SL=2
    '5f00:0202:0001::', // SL=3
    '5f00:0201:0001::', // SL=4
  ];
  const sl = Math.max(0, 4 - hopIndex);
  const ops = [
    'H.Encaps · Build 40B + 88B SRH (SL=4)',
    'End: SL 4→3 · Copy SRH[3] → IPv6 DA',
    'End: SL 3→2 · Copy SRH[2] → IPv6 DA',
    'End: SL 2→1 · Copy SRH[1] → IPv6 DA',
    'End (PSP): SL 1→0 · Strip SRH Early',
    'End.DT4 (USD): Decap IPv6 → VRF',
  ];
  return {
    da: sids[sl],
    sl,
    srhList: sids,
    opLabel: ops[hopIndex] ?? ops[5],
    flavor: hopIndex === 4 ? 'PSP' : hopIndex === 5 ? 'USD' : 'End',
  };
}

export interface Gsrv6State {
  da: string;
  sl: number;
  si: number;
  chunks: string[];
  opLabel: string;
}

export function getGsrv6AtHop(hopIndex: number): Gsrv6State {
  const chunks = ['0201', '0202', '0203', '0204'];
  const si = Math.max(0, 3 - Math.min(hopIndex, 3));
  const active = chunks[Math.min(hopIndex, 3)];
  const da = hopIndex >= 5 ? '5f00:0000:e002::' : `5f00:0000:${active}:0001::`;
  const ops = [
    'H.Encaps · Pack 32b G-SIDs · SRH SI=3',
    'End.G: SI 3→2 · Replace DA[32:63] ← 0202',
    'End.G: SI 2→1 · Replace DA[32:63] ← 0203',
    'End.G: SI 1→0 · Replace DA[32:63] ← 0204',
    'End.G (COC): SL 1→0 · Next 128b Word',
    'End.DT4 · Decap IPv6 → VRF',
  ];
  return {
    da,
    sl: hopIndex >= 4 ? 0 : 1,
    si,
    chunks,
    opLabel: ops[hopIndex] ?? ops[5],
  };
}
