export type StandardStatus = 'rfc' | 'draft' | 'stopped';

export interface StandardNode {
  id: string;
  code: string;
  name: string;
  year: number;
  wg: string;
  status: StandardStatus;
  x: number; // world coordinate inside 1500x760 constellation
  y: number;
  role: string;
  links: string[];
}

export const CONSTELLATION_W = 1520;
export const CONSTELLATION_H = 780;

export const STANDARDS: StandardNode[] = [
  // 2018-2019 Foundational SR
  { id: 'rfc8402', code: 'RFC 8402', name: 'SR Architecture', year: 2018, wg: 'SPRING', status: 'rfc', x: 130, y: 340, role: 'Source Routing Core', links: ['rfc8660', 'rfc8754', 'rfc8667', 'rfc9256', 'rfc9855'] },
  { id: 'rfc8660', code: 'RFC 8660', name: 'SR-MPLS Data Plane', year: 2019, wg: 'SPRING', status: 'rfc', x: 265, y: 155, role: '20b Label Stack', links: ['rfc8664', 'rfc9994', 'rfc9855', 'd-mpls-iw'] },
  { id: 'rfc8667', code: 'RFC 8667', name: 'IS-IS SR-MPLS', year: 2019, wg: 'LSR', status: 'rfc', x: 265, y: 265, role: 'SRGB + Prefix-SID', links: ['rfc9350', 'rfc9352'] },
  { id: 'rfc8664', code: 'RFC 8664', name: 'PCEP for SR', year: 2019, wg: 'PCE', status: 'rfc', x: 265, y: 65, role: 'Controller Paths', links: ['rfc9603', 'rfc9256'] },
  { id: 'rfc8669', code: 'RFC 8669', name: 'BGP Prefix-SID', year: 2019, wg: 'IDR', status: 'rfc', x: 265, y: 455, role: 'DC Clos SR-MPLS', links: ['rfc9252'] },

  // 2019-2020 Stopped Controversies
  { id: 'd-hinsert', code: 'H.Insert', name: 'ExtHdr Insertion', year: 2020, wg: '6MAN', status: 'stopped', x: 405, y: 685, role: 'Blocked · RFC 8200', links: ['rfc8754'] },
  { id: 'd-srm6', code: 'SRm6', name: 'SR Mapped to IPv6', year: 2020, wg: 'SPRING', status: 'stopped', x: 540, y: 710, role: 'Expired · Juniper', links: ['d-crh'] },
  { id: 'd-crh', code: 'CRH-16/32', name: 'Compact Rtg Hdr', year: 2023, wg: '6MAN', status: 'stopped', x: 750, y: 700, role: 'Halted · Non-Adopted', links: ['rfc9800'] },

  // 2020-2021 SRv6 Foundation
  { id: 'rfc8754', code: 'RFC 8754', name: 'IPv6 SRH (Type 4)', year: 2020, wg: '6MAN', status: 'rfc', x: 425, y: 380, role: 'Routing Header', links: ['rfc8986', 'rfc9602', 'rfc9800', 'd-hinsert'] },
  { id: 'rfc8986', code: 'RFC 8986', name: 'SRv6 Net Prog', year: 2021, wg: 'SPRING', status: 'rfc', x: 560, y: 365, role: 'End · DT4/6 · PSP/USD', links: ['rfc9252', 'rfc9352', 'rfc9433', 'rfc9800', 'd-usid-old', 'd-gsid-old'] },

  // 2022-2023 Control, Overlay & 5G
  { id: 'rfc9252', code: 'RFC 9252', name: 'BGP SRv6 Overlay', year: 2022, wg: 'BESS', status: 'rfc', x: 690, y: 470, role: 'L3VPN / EVPN SID', links: ['rfc9723', 'rfc9819'] },
  { id: 'rfc9256', code: 'RFC 9256', name: 'SR Policy Arch', year: 2022, wg: 'SPRING', status: 'rfc', x: 690, y: 200, role: 'Color · BSID · SLA', links: ['rfc9857', 'rfc9960'] },
  { id: 'rfc9259', code: 'RFC 9259', name: 'SRv6 OAM', year: 2022, wg: 'SPRING', status: 'rfc', x: 690, y: 295, role: 'Ping · Traceroute', links: ['d-pt'] },
  { id: 'rfc9350', code: 'RFC 9350', name: 'IGP Flex-Algo', year: 2023, wg: 'LSR', status: 'rfc', x: 810, y: 120, role: 'Delay / Slice FAD', links: ['rfc9889', 'rfc9543'] },
  { id: 'rfc9352', code: 'RFC 9352', name: 'IS-IS SRv6', year: 2023, wg: 'LSR', status: 'rfc', x: 810, y: 245, role: 'Locator TLV 27', links: ['rfc9513', 'rfc9514'] },
  { id: 'rfc9433', code: 'RFC 9433', name: '5G Mobile MUP', year: 2023, wg: 'DMM', status: 'rfc', x: 815, y: 545, role: 'GTP-U ↔ SRv6 SID', links: ['d-gtp6e', 'rfc9889'] },

  // Consolidated compression proposals
  { id: 'd-usid-old', code: 'uSID-ID', name: 'NEXT-CSID Draft', year: 2021, wg: 'SPRING', status: 'stopped', x: 815, y: 380, role: 'Merged → RFC 9800', links: ['rfc9800'] },
  { id: 'd-gsid-old', code: 'G-SRv6-ID', name: 'REPLACE-CSID Draft', year: 2023, wg: 'SPRING', status: 'stopped', x: 815, y: 455, role: 'Merged → RFC 9800', links: ['rfc9800'] },

  // 2024 Foundation & Slicing
  { id: 'rfc9513', code: 'RFC 9513', name: 'OSPFv3 SRv6', year: 2024, wg: 'LSR', status: 'rfc', x: 965, y: 215, role: 'OSPFv3 Locators', links: [] },
  { id: 'rfc9514', code: 'RFC 9514', name: 'BGP-LS SRv6', year: 2024, wg: 'IDR', status: 'rfc', x: 965, y: 295, role: 'TED Export', links: ['rfc9857'] },
  { id: 'rfc9543', code: 'RFC 9543', name: 'IETF Net Slices', year: 2024, wg: 'TEAS', status: 'rfc', x: 965, y: 120, role: 'NRP Framework', links: ['rfc9889', 'rfc10064'] },
  { id: 'rfc9602', code: 'RFC 9602', name: '5f00::/16 SID Block', year: 2024, wg: '6MAN', status: 'rfc', x: 965, y: 605, role: 'IANA Dedicated Prefix', links: ['d-addr'] },
  { id: 'rfc9603', code: 'RFC 9603', name: 'PCEP SRv6', year: 2024, wg: 'PCE', status: 'rfc', x: 965, y: 55, role: 'SRv6 ERO Object', links: [] },

  // 2025 Peak Year (7+ RFCs incl. CSID & TI-LFA!)
  { id: 'rfc9723', code: 'RFC 9723', name: 'BGP CPR SRv6', year: 2025, wg: 'IDR', status: 'rfc', x: 1110, y: 505, role: 'Colored Prefix Route', links: [] },
  { id: 'rfc9800', code: 'RFC 9800', name: 'CSID Compression', year: 2025, wg: 'SPRING', status: 'rfc', x: 1110, y: 390, role: 'NEXT & REPLACE CSID', links: ['d-mpls-iw', 'd-ai-usid', 'd-yang', 'd-addr'] },
  { id: 'rfc9819', code: 'RFC 9819', name: 'BGP Arg Signal', year: 2025, wg: 'IDR', status: 'rfc', x: 1110, y: 600, role: 'Dynamic SID Args', links: [] },
  { id: 'rfc9855', code: 'RFC 9855', name: 'TI-LFA Fast Reroute', year: 2025, wg: 'RTGWG', status: 'rfc', x: 1110, y: 205, role: 'Post-Conv <50ms', links: [] },
  { id: 'rfc9857', code: 'RFC 9857', name: 'BGP-LS SR Policy', year: 2025, wg: 'IDR', status: 'rfc', x: 1110, y: 295, role: 'Policy Telemetry', links: [] },

  // 2026 RFCs
  { id: 'rfc9889', code: 'RFC 9889', name: '5G Slice Realization', year: 2026, wg: 'TEAS', status: 'rfc', x: 1255, y: 120, role: 'Flex-Algo + NRP', links: ['rfc10064'] },
  { id: 'rfc9960', code: 'RFC 9960', name: 'SR P2MP Policy', year: 2026, wg: 'PIM/SPRING', status: 'rfc', x: 1255, y: 205, role: 'SR Multicast Trees', links: [] },
  { id: 'rfc9994', code: 'RFC 9994', name: 'MPLS MNA In-Stack', year: 2026, wg: 'MPLS', status: 'rfc', x: 1255, y: 60, role: 'Modernized MPLS', links: ['d-mna-ps'] },
  { id: 'rfc10038', code: 'RFC 10038', name: 'DHCPv6 SRv6 Loc', year: 2026, wg: 'DHC', status: 'rfc', x: 1255, y: 295, role: 'Aug 2026 Auto-Loc', links: [] },
  { id: 'rfc10064', code: 'RFC 10064', name: 'Net Slice YANG', year: 2026, wg: 'TEAS', status: 'rfc', x: 1395, y: 120, role: 'Nov 2026 YANG', links: [] },

  // Active 2026 Drafts
  { id: 'd-mna-ps', code: 'mna-ps-hdr', name: 'MNA Post-Stack', year: 2026, wg: 'MPLS', status: 'draft', x: 1410, y: 60, role: 'I-D · In-Stack Ext', links: [] },
  { id: 'd-mpls-iw', code: 'srv6-mpls-iw', name: 'SRv6↔MPLS IW', year: 2026, wg: 'SPRING', status: 'draft', x: 1395, y: 265, role: 'I-D · Brownfield GW', links: [] },
  { id: 'd-interlayer', code: 'inter-layer', name: 'Optical Inter-Layer', year: 2026, wg: 'SPRING', status: 'draft', x: 1395, y: 350, role: 'I-D · IPoDWDM SIDs', links: [] },
  { id: 'd-yang', code: 'srv6-yang', name: 'SRv6 Base YANG', year: 2026, wg: 'SPRING', status: 'draft', x: 1395, y: 430, role: 'I-D · Dec 2026 rev-03', links: [] },
  { id: 'd-ai-usid', code: 'srv6-ai-gpu', name: 'AI GPU Static uSID', year: 2026, wg: 'SRV6OPS', status: 'draft', x: 1395, y: 510, role: 'I-D · Clos Fabrics', links: [] },
  { id: 'd-gtp6e', code: 'gtp6e-red', name: 'MUP SRH Reduce', year: 2026, wg: 'DMM', status: 'draft', x: 1395, y: 590, role: 'I-D · Nov 2026', links: [] },
  { id: 'd-addr', code: 'srv6-addr', name: 'Addressing BCP', year: 2026, wg: 'SRV6OPS', status: 'draft', x: 1255, y: 660, role: 'I-D · 5f00:: Plans', links: [] },
  { id: 'd-pt', code: 'path-tracing', name: 'SRv6 Path Tracing', year: 2026, wg: 'IPPM', status: 'draft', x: 1395, y: 675, role: 'I-D · HW Telemetry', links: [] },
];
