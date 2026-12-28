export interface IndustrySplit {
  id: string;
  title: string;
  shortLabel: string;
  statusTag: string;
  statusKind: 'rfc' | 'draft' | 'stopped';
  left: {
    camp: string;
    tech: string;
    accent: string;
    mechanic: string;
    stats: { k: string; v: string }[];
    players: string[];
  };
  right: {
    camp: string;
    tech: string;
    accent: string;
    mechanic: string;
    stats: { k: string; v: string }[];
    players: string[];
  };
  verdict2026: string;
}

export const INDUSTRY_SPLITS: IndustrySplit[] = [
  {
    id: 'usid-vs-gsrv6',
    title: 'SRv6 Compression: NEXT-CSID vs REPLACE-CSID',
    shortLabel: 'uSID vs G-SRv6',
    statusTag: 'RFC 9800 · Jun 2025',
    statusKind: 'rfc',
    left: {
      camp: 'Cisco · Arista · Open',
      tech: 'NEXT-C-SID (uSID)',
      accent: '#C93B22',
      mechanic: 'SHIFT << 16 inside DA',
      stats: [
        { k: '≤6 Hops SRH', v: '0 Bytes' },
        { k: 'SID Copies', v: '1× Node' },
        { k: 'Matrix Share', v: '8 / 11 Full' },
      ],
      players: ['Cisco', 'Juniper', 'Nokia', 'Arista', 'SONiC', 'Meta', 'OpenAI'],
    },
    right: {
      camp: 'Huawei · China Carriers',
      tech: 'REPLACE-C-SID (G-SRv6)',
      accent: '#8C2342',
      mechanic: 'SI-- replaces DA slot from SRH',
      stats: [
        { k: '≤6 Hops SRH', v: '32 Bytes' },
        { k: 'SID Copies', v: '2× (FLG)' },
        { k: 'Flavor Spec', v: 'Co-Standard' },
      ],
      players: ['Huawei', 'China Mobile', 'ZTE', 'H3C', 'China Telecom'],
    },
    verdict2026: 'Both merged into RFC 9800; uSID leads global ASIC & AI fabric deployments.',
  },
  {
    id: '6man-crh',
    title: '6man Immutability & CRH Alternative',
    shortLabel: 'H.Insert & CRH',
    statusTag: 'Halted / Expired',
    statusKind: 'stopped',
    left: {
      camp: 'SPRING SRv6 Core',
      tech: 'SRH + H.Encaps (RFC 8754)',
      accent: '#0E7668',
      mechanic: 'Outer IPv6 Encap (RFC 8200 safe)',
      stats: [
        { k: 'Status', v: 'Proposed Std' },
        { k: 'Mid-Path Edit', v: 'H.Insert Dropped' },
        { k: 'PMTUD Impact', v: 'Clean Outer' },
      ],
      players: ['Cisco', 'SoftBank', 'Bell Canada', 'Iliad'],
    },
    right: {
      camp: 'Juniper · 6man Purists',
      tech: 'CRH-16/32 & SRm6',
      accent: '#8C2342',
      mechanic: 'SIDs indexed via FIB lookup table',
      stats: [
        { k: 'Status', v: 'Expired 2023' },
        { k: 'State Model', v: 'Local FIB Map' },
        { k: 'Outcome', v: 'Superseded' },
      ],
      players: ['Juniper (Early)', '6man Reviewers', 'Operator Skeptics'],
    },
    verdict2026: 'H.Insert removed from core specs; CRH expired after RFC 9800 consensus.',
  },
  {
    id: 'slice-vs-vtn',
    title: '5G Slicing: Soft Isolation vs Hard FlexE',
    shortLabel: 'Flex-Algo vs VTN',
    statusTag: 'RFC 9350 / 9889',
    statusKind: 'rfc',
    left: {
      camp: 'Stateless Control Plane',
      tech: 'Flex-Algo + SR Color',
      accent: '#1B5E9E',
      mechanic: 'IGP SPF per metric (Delay / Loss)',
      stats: [
        { k: 'Hardware', v: 'Existing QoS' },
        { k: 'Slice Scale', v: '128 Algos' },
        { k: 'Best Fit', v: 'WAN / 5G Agg' },
      ],
      players: ['Cisco', 'Arista', 'Juniper', 'Vodafone', 'Orange'],
    },
    right: {
      camp: 'Deterministic Transport',
      tech: 'VTN / NRP + FlexE',
      accent: '#B46218',
      mechanic: 'Dedicated L1/Queue resource partition',
      stats: [
        { k: 'Hardware', v: 'FlexE / Sub-IF' },
        { k: 'Jitter', v: 'Strict Bounded' },
        { k: 'Best Fit', v: 'uRLLC / Power' },
      ],
      players: ['Huawei', 'China Mobile', 'ZTE', 'TEAS WG'],
    },
    verdict2026: 'RFC 9543 / 9889 unite both: Flex-Algo for topology, NRP/FlexE for resources.',
  },
  {
    id: 'srv6-vs-mna',
    title: 'Data Plane Future: SRv6 vs Modernized MPLS',
    shortLabel: 'SRv6 vs MNA',
    statusTag: 'RFC 9994 · Jun 2026',
    statusKind: 'draft',
    left: {
      camp: 'End-to-End IPv6',
      tech: 'SRv6 uSID + Net Prog',
      accent: '#0E7668',
      mechanic: 'Host → GPU → RAN → Optical in IPv6',
      stats: [
        { k: 'Header Space', v: '128-bit Native' },
        { k: 'Service Func', v: 'Inline SIDs' },
        { k: 'Momentum', v: 'Greenfield / AI' },
      ],
      players: ['Hyperscalers', '5G Greenfield', 'Cisco', 'Nokia'],
    },
    right: {
      camp: 'Installed MPLS Base',
      tech: 'SR-MPLS + MNA (RFC 9994)',
      accent: '#1B5E9E',
      mechanic: 'In-Stack & Post-Stack OpCodes in MPLS',
      stats: [
        { k: 'Header Space', v: '4B Sub-Stack' },
        { k: 'CapEx Path', v: 'No IPv6 Core' },
        { k: 'Momentum', v: 'Brownfield Telco' },
      ],
      players: ['MPLS WG', 'HPE', 'Ciena', 'Legacy Tier-1s'],
    },
    verdict2026: 'Co-existence wins: draft-ietf-spring-srv6-mpls-interworking bridges both.',
  },
];
