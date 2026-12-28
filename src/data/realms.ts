export type RealmId =
  | 'start'
  | 'evolution'
  | 'packets'
  | 'silicon'
  | 'splits'
  | 'standards'
  | 'mobile-5g'
  | 'optical-dc';

export interface RealmMeta {
  id: RealmId;
  index: string;
  shortTitle: string;
  title: string;
  plainSummary: string;
  accent: string;
  tags: string[];
}

export const REALMS: RealmMeta[] = [
  {
    id: 'start',
    index: '01',
    shortTitle: 'Start',
    title: 'What Is Segment Routing?',
    plainSummary: 'The boarding-pass idea and how the whole telco stack connects.',
    accent: '#C93B22',
    tags: ['First Principles', 'Big Picture'],
  },
  {
    id: 'evolution',
    index: '02',
    shortTitle: 'IP to SR',
    title: 'From IP & MPLS to SR',
    plainSummary: 'Why legacy tunnels hit a scaling wall and how TI-LFA heals cuts in <50ms.',
    accent: '#B46218',
    tags: ['RFC 8402', 'RFC 9855'],
  },
  {
    id: 'packets',
    index: '03',
    shortTitle: 'Packets',
    title: 'How Packets Travel',
    plainSummary: 'Watch SR-MPLS labels, SRv6 lists, and uSID shift hop by hop.',
    accent: '#1B5E9E',
    tags: ['RFC 8660', 'RFC 9800'],
  },
  {
    id: 'silicon',
    index: '04',
    shortTitle: 'Chip',
    title: 'Inside the Router & Chip',
    plainSummary: 'Zoom from chassis rack to line card to the ASIC forwarding pipeline.',
    accent: '#C93B22',
    tags: ['Silicon One', 'Jericho3'],
  },
  {
    id: 'splits',
    index: '05',
    shortTitle: 'Splits',
    title: 'The Industry Splits',
    plainSummary: 'Where Cisco, Huawei, Juniper, and IETF 6man disagreed — and what won.',
    accent: '#8C2342',
    tags: ['uSID vs G-SRv6', 'MPLS MNA'],
  },
  {
    id: 'standards',
    index: '06',
    shortTitle: 'IETF',
    title: 'IETF Standards Atlas',
    plainSummary: 'Every key RFC, live 2026 draft, and stopped proposal linked together.',
    accent: '#0E7668',
    tags: ['2018–2026', '41 Specs'],
  },
  {
    id: 'mobile-5g',
    index: '07',
    shortTitle: '5G MUP',
    title: '5G Mobile & Slicing',
    plainSummary: 'Removing bulky 5G tunnels and carving one fiber into guaranteed slices.',
    accent: '#0E7668',
    tags: ['RFC 9433', 'RFC 9889'],
  },
  {
    id: 'optical-dc',
    index: '08',
    shortTitle: 'Optical/AI',
    title: 'Optical Fiber & AI Fabrics',
    plainSummary: 'Coherent 800G ZR+ lasers inside routers and AI GPU Clos fabrics.',
    accent: '#0B7A75',
    tags: ['IPoDWDM', 'SONiC uSID'],
  },
];

export function getRealm(id: RealmId): RealmMeta {
  return REALMS.find((r) => r.id === id) ?? REALMS[0];
}
