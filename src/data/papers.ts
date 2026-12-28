import type { Scene } from '../ui/NetMap';
export interface Paper { year: number; venue: string; authors: string; title: string; url: string; q: string; a: string; alt: string; scene: Scene }
const BOTTOM = [1, 3, 5, 7, 8];
export const PAPERS: Paper[] = [
  { year: 2015, venue: 'IEEE GLOBECOM', authors: 'Filsfils, Nainar, Pignataro, Cardona, Francois', title: 'The Segment Routing Architecture', url: 'https://dspace.networks.imdea.org/handle/20.500.12761/205',
    q: 'Can a list on the packet replace state in the network?', a: 'The paper that introduced the architecture to researchers. It explains segments, the parallel standards work, and the operator problems that drove it.',
    alt: 'A list of two segments steers a packet along the bottom of the network', scene: { paths: [{ nodes: BOTTOM, kind: 'node' }], badge: { 5: { text: 'first', tone: 'node' }, 8: { text: 'then', tone: 'node' } } } },
  { year: 2015, venue: 'IEEE INFOCOM', authors: 'Bhatia, Hao, Kodialam, Lakshman', title: 'Optimized Network Traffic Engineering using Segment Routing', url: 'https://doi.org/10.1109/INFOCOM.2015.7218434',
    q: 'How should traffic be split across detours?', a: 'Shortest paths crowd some links while others sit empty. The authors treat the choice of segments as an optimisation problem and spread demand using just one turning point per path.',
    alt: 'Traffic shared between the top and bottom routes', scene: { load: { '1-2': 0.45, '2-4': 0.45, '4-6': 0.45, '6-8': 0.45, '1-3': 0.45, '3-5': 0.45, '5-7': 0.45, '7-8': 0.45, '2-3': 0, '4-5': 0, '6-7': 0 } } },
  { year: 2015, venue: 'ACM SIGCOMM', authors: 'Hartert and others', title: 'A Declarative and Expressive Approach to Control Forwarding Paths in Carrier-Grade Networks', url: 'https://inl.info.ucl.ac.be/system/files/DEFO_sigcomm15_final.pdf',
    q: 'Can operators state goals instead of paths?', a: 'The DEFO system takes goals such as "keep every link below this load" and finds the detours itself. It handled large provider networks within seconds.',
    alt: 'A controller computes detours and installs them at the first router', scene: { paths: [{ nodes: BOTTOM, kind: 'svc' }], notes: [{ x: 130, y: 70, text: 'goal in, paths out', to: [130, 250] }] } },
  { year: 2016, venue: 'IEEE INFOCOM', authors: 'Aubry, Lebrun, Vissicchio, Khong, Deville, Bonaventure', title: 'SCMon: Leveraging Segment Routing to Improve Network Monitoring', url: 'https://inl.info.ucl.ac.be/publications/scmon-leveraging-segment-routing-improve-network-monitoring.html',
    q: 'Can one box test every link?', a: 'Yes. Segments let a probe leave a single monitor, travel round a chosen loop and come home. A set of loops covers the whole network, including single links inside a bundle.',
    alt: 'A probe leaves router 1, loops round the network and returns', scene: { paths: [{ nodes: [1, 2, 4, 5, 3, 1], kind: 'adj' }], badge: { 1: { text: 'monitor', tone: 'ink' } } } },
  { year: 2017, venue: 'ANRW', authors: 'Lebrun, Bonaventure', title: 'Implementing IPv6 Segment Routing in the Linux Kernel', url: 'https://inl.info.ucl.ac.be/publications/historical/2017-implementing-ipv6-segment.html',
    q: 'Can an ordinary server do it?', a: 'SRv6 was added to Linux 4.10. Adding the routing header cost under 15% compared with plain IPv6 forwarding. Signing the header in software was the expensive part.',
    alt: 'The server at Site A can add the list itself', scene: { areas: [{ nodes: [1], tone: 'mark', label: 'a Linux box', lx: 140, ly: 400 }], paths: [{ nodes: BOTTOM, kind: 'node' }] } },
  { year: 2019, venue: 'arXiv, later IEEE Communications Surveys and Tutorials', authors: 'Ventre, Salsano, Polverini, Cianfrani, Abdelsalam, Filsfils, Camarillo, Clad', title: 'Segment Routing: a Comprehensive Survey', url: 'https://arxiv.org/abs/1904.03471',
    q: 'What has everyone tried so far?', a: 'The best single starting point for deeper reading. It sorts the research into eight categories and also covers standards, patents and implementations.',
    alt: 'The whole network with every router labelled', scene: { sids: true } },
  { year: 2026, venue: 'arXiv', authors: 'Araujo, Chow, Handley, Lewis, Paasch, Padhye and others', title: 'Resilient AI Supercomputer Networking using MRC and SRv6', url: 'https://arxiv.org/abs/2605.04333',
    q: 'Can AI training survive broken links?', a: 'Each connection sprays packets over many fixed uSID paths and drops the bad ones itself, so switches need no dynamic routing. The authors report that jobs ride out failures that used to interrupt training.',
    alt: 'Two paths are in use and one link has failed', scene: { cut: '2-4', paths: [{ nodes: BOTTOM, kind: 'svc' }, { nodes: [4, 6, 8], kind: 'node' }] } },
];
