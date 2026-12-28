export const EVIDENCE: { who: string; what: string; kind: string; cls: string; src: string; url: string }[] = [
  { who: 'OpenAI and Microsoft', what: 'Network cards pick paths and write them as uSIDs. Switches use static routes only. In production on their largest training clusters.', kind: 'Their own paper', cls: 'info', src: 'arXiv 2605.04333, May 2026', url: 'https://arxiv.org/abs/2605.04333' },
  { who: 'Oracle Cloud', what: 'The same multipath transport and SRv6 design at AI training sites, including Abilene, Texas.', kind: 'Industry draft', cls: 'mov', src: 'SRV6OPS draft, December 2026', url: 'https://datatracker.ietf.org/doc/draft-ietf-srv6ops-srv6-ai-backend/' },
  { who: 'Meta', what: 'First regional backbone sites use SRv6 traffic engineering, up to six uSIDs per address. Meta already ran SR-MPLS at scale.', kind: 'Conference talk', cls: 'mov', src: 'OCP Summit, October 2026', url: 'https://www.segment-routing.net/conferences/OCP26/' },
  { who: 'Alibaba Cloud', what: 'SRv6 traffic engineering between data centres for AI work that spans clusters.', kind: 'Conference talk', cls: 'mov', src: 'OCP Summit, October 2026', url: 'https://www.segment-routing.net/conferences/OCP26/' },
  { who: 'Google', what: 'Its Virgo accelerator fabric offers SRv6 source routing to bare-metal customers who run their own host software.', kind: 'Conference talk', cls: 'mov', src: 'OCP Summit, October 2026', url: 'https://www.segment-routing.net/conferences/OCP26/' },
  { who: 'China Mobile', what: 'Compressed SRv6 (the replace style) on more than 700 devices in 31 provinces, in its cloud private network.', kind: 'Operator slides', cls: 'mov', src: 'IETF 123, July 2025', url: 'https://datatracker.ietf.org/meeting/123/materials/slides-123-srv6ops-31-compressed-srv6-deployment-and-operations-white-paper-05' },
  { who: 'Rakuten Mobile', what: 'Finished moving its IP transport network to SRv6 uSID.', kind: 'Press release', cls: 'mov', src: 'Rakuten and Cisco, July 2024', url: 'https://www.segment-routing.net/news/2024-07-29-SRv6-uSID-Rakuten-press-release/' },
  { who: 'EANTC test lab', what: 'Ten vendors took part in a successful multi-vendor test of the shift style (uSID).', kind: 'Independent lab', cls: 'std', src: 'April 2024, recorded in the RFC 9800 draft', url: 'https://datatracker.ietf.org/doc/html/draft-ietf-spring-srv6-srh-compression-22#section-10.14.1' },
];

/** Self-reported in the implementation section of the RFC 9800 draft (reports dated January 2023 to February 2024). */
export const VENDORS: { group: string; rows: { n: string; shift?: 'yes' | 'dev'; replace?: 'yes'; test?: boolean }[] }[] = [
  { group: 'Router makers', rows: [
    { n: 'Cisco', shift: 'yes', test: true }, { n: 'Nokia', shift: 'yes', test: true }, { n: 'Ciena', shift: 'yes', test: true }, { n: 'Arrcus', shift: 'yes' }, { n: 'Juniper', shift: 'dev', test: true },
    { n: 'Huawei', replace: 'yes', test: true }, { n: 'ZTE', replace: 'yes', test: true }, { n: 'H3C', replace: 'yes', test: true }, { n: 'Ruijie', replace: 'yes' },
  ] },
  { group: 'Chip makers', rows: [{ n: 'Broadcom', shift: 'yes', replace: 'yes' }, { n: 'Marvell', shift: 'yes', replace: 'yes' }, { n: 'Centec', replace: 'yes' }] },
  { group: 'Open source', rows: [{ n: 'Linux kernel', shift: 'yes' }, { n: 'SONiC', shift: 'yes' }, { n: 'VPP', shift: 'yes' }, { n: 'ONOS + P4', replace: 'yes' }] },
];
