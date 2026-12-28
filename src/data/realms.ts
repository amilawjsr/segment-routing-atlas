export type RealmId =
  | 'atlas'
  | 'first-principles'
  | 'packet-lab'
  | 'asic-die'
  | 'standards'
  | 'industry-splits'
  | 'mobile-5g'
  | 'optical-dc';

export type ProtocolLens = 'legacy' | 'sr-mpls' | 'srv6' | 'usid';

export interface RealmMeta {
  id: RealmId;
  index: string;
  shortTitle: string;
  title: string;
  formula: string;
  accent: string;
  x: number;
  y: number;
  hub?: boolean;
  tags: string[];
}

export interface RealmEdge {
  from: RealmId;
  to: RealmId;
  label: string;
  colorKey: 'ip' | 'mpls' | 'srmpls' | 'srv6' | 'usid' | 'split' | 'optical';
}

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1040;

export const REALMS: RealmMeta[] = [
  {
    id: 'atlas',
    index: '00',
    shortTitle: 'Atlas',
    title: 'Spatial Atlas',
    formula: 'IP → MPLS → SR-MPLS → SRv6 → uSID',
    accent: '#C93B22',
    x: 800,
    y: 520,
    hub: true,
    tags: ['8 Realms', '2026 IETF'],
  },
  {
    id: 'first-principles',
    index: '01',
    shortTitle: 'Origins',
    title: 'First Principles',
    formula: 'O(N²) State → 0 Core State · TI-LFA <50ms',
    accent: '#B46218',
    x: 360,
    y: 250,
    tags: ['RFC 8402', 'RFC 9855'],
  },
  {
    id: 'packet-lab',
    index: '02',
    shortTitle: 'Packets',
    title: 'Packet & Control',
    formula: '20b Label · 128b SID · SHIFT << 16',
    accent: '#1B5E9E',
    x: 800,
    y: 170,
    tags: ['RFC 8660', 'RFC 9800'],
  },
  {
    id: 'asic-die',
    index: '03',
    shortTitle: 'Silicon',
    title: 'Router ASIC Die',
    formula: 'SerDes → Parser → LPM → Shift ALU → ZR+',
    accent: '#C93B22',
    x: 1245,
    y: 250,
    tags: ['Silicon One', 'Jericho3'],
  },
  {
    id: 'standards',
    index: '04',
    shortTitle: 'IETF',
    title: 'Standards Map',
    formula: '2014–2026 · RFCs · Drafts · Stopped',
    accent: '#0E7668',
    x: 280,
    y: 620,
    tags: ['23+ SRv6 RFCs', '65 Drafts'],
  },
  {
    id: 'industry-splits',
    index: '05',
    shortTitle: 'Splits',
    title: 'Industry Fault Lines',
    formula: 'uSID vs G-SRv6 · CRH · Flex-Algo vs VTN · MNA',
    accent: '#8C2342',
    x: 615,
    y: 845,
    tags: ['Cisco · Huawei', 'Juniper · 6man'],
  },
  {
    id: 'mobile-5g',
    index: '06',
    shortTitle: '5G MUP',
    title: '5G & Slicing',
    formula: 'UE → gNB → UPF · Stateless TEID+QFI',
    accent: '#0E7668',
    x: 1000,
    y: 845,
    tags: ['RFC 9433', 'RFC 9889'],
  },
  {
    id: 'optical-dc',
    index: '07',
    shortTitle: 'Optical/DC',
    title: 'IPoDWDM & AI Clos',
    formula: '400G/800G ZR+ · λ Inter-Layer · GPU Fabric',
    accent: '#0B7A75',
    x: 1320,
    y: 620,
    tags: ['Coherent ZR+', 'SONiC uSID'],
  },
];

export const REALM_EDGES: RealmEdge[] = [
  { from: 'first-principles', to: 'packet-lab', label: 'Source Stack', colorKey: 'mpls' },
  { from: 'packet-lab', to: 'asic-die', label: 'Line-Rate Ops', colorKey: 'usid' },
  { from: 'first-principles', to: 'atlas', label: 'Architecture', colorKey: 'srmpls' },
  { from: 'packet-lab', to: 'atlas', label: 'Encapsulation', colorKey: 'srmpls' },
  { from: 'asic-die', to: 'atlas', label: 'NPU Pipeline', colorKey: 'usid' },
  { from: 'standards', to: 'atlas', label: 'IETF Track', colorKey: 'srv6' },
  { from: 'industry-splits', to: 'atlas', label: 'Divergence', colorKey: 'split' },
  { from: 'mobile-5g', to: 'atlas', label: 'Mobile Core', colorKey: 'srv6' },
  { from: 'optical-dc', to: 'atlas', label: 'Photonic Base', colorKey: 'optical' },
  { from: 'first-principles', to: 'standards', label: 'RFC 8402', colorKey: 'ip' },
  { from: 'standards', to: 'industry-splits', label: '6MAN / SPRING', colorKey: 'split' },
  { from: 'industry-splits', to: 'mobile-5g', label: 'NRP / Flex-Algo', colorKey: 'srv6' },
  { from: 'mobile-5g', to: 'optical-dc', label: 'MEC → DCI', colorKey: 'optical' },
  { from: 'asic-die', to: 'optical-dc', label: 'ZR+ Optics', colorKey: 'optical' },
];

export const LENS_INFO: Record<ProtocolLens, { label: string; short: string; color: string; headerBytes: string; srhBytes: string; coreState: string; lookupBits: string }> = {
  legacy: {
    label: 'Legacy MPLS',
    short: 'LDP/RSVP',
    color: '#B46218',
    headerBytes: '4B/hop',
    srhBytes: 'N/A',
    coreState: 'O(N²)',
    lookupBits: '20b LFIB',
  },
  'sr-mpls': {
    label: 'SR-MPLS',
    short: 'SR-MPLS',
    color: '#1B5E9E',
    headerBytes: '4B/hop',
    srhBytes: '0B',
    coreState: '0 Flows',
    lookupBits: '20b ILM',
  },
  srv6: {
    label: 'SRv6 Classic',
    short: 'SRv6',
    color: '#0E7668',
    headerBytes: '16B/hop',
    srhBytes: '8+16N',
    coreState: '0 Flows',
    lookupBits: '128b LPM',
  },
  usid: {
    label: 'SRv6 uSID',
    short: 'uSID',
    color: '#C93B22',
    headerBytes: '2B/hop',
    srhBytes: '0B (≤6)',
    coreState: '0 Flows',
    lookupBits: '48b LPM',
  },
};

export function getRealm(id: RealmId): RealmMeta {
  return REALMS.find((r) => r.id === id) ?? REALMS[0];
}
