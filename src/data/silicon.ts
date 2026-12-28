import { type PacketProto } from './protocols';

export interface AsicStage {
  id: string;
  num: string;
  name: string;
  shortRole: string;
  accent: string;
  ops: Record<PacketProto, string>;
  cycles: Record<PacketProto, number>;
  detailChip: Record<PacketProto, string>;
}

export const ASIC_STAGES: AsicStage[] = [
  {
    id: 'serdes',
    num: '01',
    name: 'SerDes / MAC',
    shortRole: '112G/224G PAM4',
    accent: '#0B7A75',
    ops: {
      'sr-mpls': 'Rx Frame · Align 4B Shims',
      srv6: 'Rx Frame · Large MTU Check',
      usid: 'Rx Frame · Standard 1500+40B',
      gsrv6: 'Rx Frame · IPv6 + SRH Parse',
    },
    cycles: { 'sr-mpls': 1, srv6: 1, usid: 1, gsrv6: 1 },
    detailChip: { 'sr-mpls': '800G QSFP-DD', srv6: '9216B Jumbo', usid: 'Zero SRH Overhead', gsrv6: 'Compact SRH' },
  },
  {
    id: 'parser',
    num: '02',
    name: 'Header Parser',
    shortRole: 'RLD / Parse Depth',
    accent: '#1B5E9E',
    ops: {
      'sr-mpls': 'Walk 0x8847 · Check RLD',
      srv6: 'Jump NextHdr=43 · Read 8+16N',
      usid: 'Fixed 40B IPv6 Only',
      gsrv6: 'Read IPv6 + SRH Type 4',
    },
    cycles: { 'sr-mpls': 2, srv6: 5, usid: 1, gsrv6: 4 },
    detailChip: { 'sr-mpls': 'Ethertype 0x8847', srv6: 'Deep Header Walk', usid: 'Header Skip = 0', gsrv6: 'SRH SI Field' },
  },
  {
    id: 'lookup',
    num: '03',
    name: 'TCAM / LPM',
    shortRole: 'FIB Match Engine',
    accent: '#0E7668',
    ops: {
      'sr-mpls': '20b Exact ILM Hash',
      srv6: '128b Full SID LPM',
      usid: '48b Block+uN LPM',
      gsrv6: '64b/128b + FLG Lookup',
    },
    cycles: { 'sr-mpls': 1, srv6: 3, usid: 1, gsrv6: 2 },
    detailChip: { 'sr-mpls': '1× 20b Entry', srv6: 'High TCAM Width', usid: 'Matches IPv6 /48', gsrv6: 'Extra G-SID Copy' },
  },
  {
    id: 'rewrite',
    num: '04',
    name: 'Rewrite ALU',
    shortRole: 'Barrel Shifter',
    accent: '#C93B22',
    ops: {
      'sr-mpls': 'SWAP / POP 32b Label',
      srv6: 'SL-- · Copy SRH[SL]→DA',
      usid: 'DA[48:127] <<= 16',
      gsrv6: 'SI-- · Insert G-SID→DA',
    },
    cycles: { 'sr-mpls': 1, srv6: 4, usid: 1, gsrv6: 3 },
    detailChip: { 'sr-mpls': '32b Stack Edit', srv6: '16B Memory Copy', usid: '1-Clock Bit Shift', gsrv6: 'DA Slot Replace' },
  },
  {
    id: 'fabric',
    num: '05',
    name: 'VoQ / Crossbar',
    shortRole: 'Deep Buffer / ECMP',
    accent: '#B46218',
    ops: {
      'sr-mpls': 'Entropy Label Hash',
      srv6: 'IPv6 FlowLabel Hash',
      usid: 'Native IPv6 FlowLabel',
      gsrv6: 'IPv6 FlowLabel Hash',
    },
    cycles: { 'sr-mpls': 2, srv6: 2, usid: 1, gsrv6: 2 },
    detailChip: { 'sr-mpls': 'EL / ELI RFC 6790', srv6: 'L3 ECMP Entropy', usid: 'Full ECMP Entropy', gsrv6: 'L3 ECMP Entropy' },
  },
  {
    id: 'egress',
    num: '06',
    name: 'Egress & ZR+',
    shortRole: 'Coherent DSP Out',
    accent: '#8C2342',
    ops: {
      'sr-mpls': 'TTL-- · Push Out Label',
      srv6: 'HopLim-- · PSP Strip',
      usid: 'HopLim-- · Wire Out',
      gsrv6: 'HopLim-- · Wire Out',
    },
    cycles: { 'sr-mpls': 1, srv6: 2, usid: 1, gsrv6: 2 },
    detailChip: { 'sr-mpls': 'MPLS-to-DWDM', srv6: '400G/800G ZR+', usid: 'Single-Pass Wire', gsrv6: '400G/800G ZR+' },
  },
];

export interface SiliconProfile {
  id: string;
  vendor: string;
  chip: string;
  arch: string;
  throughput: string;
  accent: string;
  uSidSupport: string;
  gSidSupport: string;
  passMode: string;
  highlight: string;
}

export const SILICON_PROFILES: SiliconProfile[] = [
  {
    id: 'silicon-one',
    vendor: 'Cisco',
    chip: 'Silicon One G200 / Q200',
    arch: 'Unified P4 NPU',
    throughput: '51.2 Tbps',
    accent: '#1B5E9E',
    uSidSupport: 'Native SHIFT << 16',
    gSidSupport: 'Partial / Interop',
    passMode: 'Single-Pass',
    highlight: 'DC + Carrier Unified',
  },
  {
    id: 'broadcom',
    vendor: 'Broadcom',
    chip: 'Jericho3-AI / TH5',
    arch: 'DNX VoQ + Tomahawk',
    throughput: '51.2 Tbps',
    accent: '#C93B22',
    uSidSupport: 'Native + SONiC SAI',
    gSidSupport: 'Limited',
    passMode: '1-Pass uSID',
    highlight: 'AI GPU + Core VoQ',
  },
  {
    id: 'juniper',
    vendor: 'Juniper',
    chip: 'Express 5 / Trio 6',
    arch: 'Flex Pipeline',
    throughput: '28.8 Tbps',
    accent: '#0E7668',
    uSidSupport: 'Native NEXT-CSID',
    gSidSupport: 'No (CRH Deprecated)',
    passMode: 'Single-Pass',
    highlight: 'Deep MPLS + SRv6',
  },
  {
    id: 'huawei',
    vendor: 'Huawei',
    chip: 'Solar 5.0 NP',
    arch: 'Carrier FlexE NP',
    throughput: '24+ Tbps',
    accent: '#8C2342',
    uSidSupport: 'Native NEXT-CSID',
    gSidSupport: 'Native REPLACE-CSID',
    passMode: 'Dual C-SID',
    highlight: 'FlexE Hard Slicing',
  },
];

export const ASIC_METRICS: Record<PacketProto, { lookupWidth: number; parseDepth: number; editOps: number; passes: string; tcamScore: number; headerLabel: string }> = {
  'sr-mpls': { lookupWidth: 20, parseDepth: 24, editOps: 18, passes: '1 Pass', tcamScore: 98, headerLabel: '20b Label' },
  usid: { lookupWidth: 48, parseDepth: 16, editOps: 22, passes: '1 Pass', tcamScore: 92, headerLabel: '48b LPM' },
  gsrv6: { lookupWidth: 64, parseDepth: 58, editOps: 62, passes: '1–2 Pass', tcamScore: 68, headerLabel: '64b+SRH' },
  srv6: { lookupWidth: 128, parseDepth: 94, editOps: 90, passes: '1–2 Pass', tcamScore: 44, headerLabel: '128b+SRH' },
};
