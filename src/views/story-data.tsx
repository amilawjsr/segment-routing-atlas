import React from 'react';
import { T } from '../ui/bits';
import type { Scene } from '../ui/NetMap';
import type { Box } from '../ui/usePanZoom';
import { simulate, simulateIp, simulateNaive, simulateRepair } from '../net/sim';
import type { Seg } from '../net/topology';

export type CustomScene = 'mesh' | 'bytes' | 'clos' | 'mobile' | 'layers';
export interface Step {
  ch: string; title: string; body: React.ReactNode; so?: string; rfc?: string[];
  scene?: Scene; custom?: CustomScene; header?: boolean; full?: boolean; focus?: Box;
}

const BOTTOM = [1, 3, 5, 7, 8];
export const VIA5: Seg[] = [{ t: 'node', n: 5 }, { t: 'node', n: 8 }];
export const FORCE45: Seg[] = [{ t: 'node', n: 4 }, { t: 'adj', a: 4, b: 5 }, { t: 'node', n: 8 }];
const busy = { '1-2': 1, '2-4': 1, '4-6': 1, '6-8': 1, '1-3': 0, '3-5': 0, '5-7': 0, '7-8': 0, '2-3': 0, '4-5': 0, '6-7': 0 };
const shared = { ...busy, '1-2': 0.45, '2-4': 0.45, '4-6': 0.45, '6-8': 0.45, '1-3': 0.5, '3-5': 0.5, '5-7': 0.5, '7-8': 0.5 };

export const STEPS: Step[] = [
  {
    ch: 'Idea', title: 'Put the route on the packet',
    body: <><p>A packet leaves Site A. The first router writes a short list of instructions on it: <strong>go to 5, then 8, then hand over.</strong></p><p>Every other router reads the top instruction and nothing else. That is segment routing.</p><p>Watch the list shrink. Then press Next to see why anyone needed this.</p></>,
    scene: { trace: simulate('next', 1, 8, VIA5), paths: [{ nodes: BOTTOM, kind: 'node' }] },
  },
  {
    ch: 'Before', title: 'Every link has a cost',
    body: <><p>Eight routers connect two sites. An operator gives each link a cost. Low means preferred.</p><p>Routers share these costs through an <T k="igp">IGP</T>, so each one holds the same full map.</p><p>Click any router or link to look inside. Scroll or pinch to zoom.</p></>,
    scene: { cost: 'igp' },
  },
  {
    ch: 'Before', title: 'Each router decides alone',
    body: <><p>For traffic to Site B, every router works out its own shortest path and remembers just one thing: <strong>the next hop</strong>. The arrows show all of those choices.</p><p>The packet carries only a destination. It cannot ask for a different route.</p></>,
    scene: { cost: 'igp', tree: { dest: 8 }, trace: simulateIp(1, 8) },
  },
  {
    ch: 'Before', title: 'So everyone takes the same road',
    body: <><p>The top route costs 40 and the bottom costs 60, so all traffic goes over the top.</p><p>Links there fill up while a good route sits idle. Changing a cost moves <em>everything</em>, not just one flow.</p></>,
    so: 'We need to steer some traffic without moving all of it.',
    scene: { load: busy, notes: [{ x: 500, y: 95, text: 'overloaded', tone: 'bad' }, { x: 500, y: 520, text: 'idle' }] },
  },
  {
    ch: 'Before', title: 'First fix: book a tunnel',
    body: <><p>RSVP-TE lets the first router reserve a path. It signals along that path, and <strong>every router on it stores a record</strong> of the tunnel and keeps refreshing it.</p><p>It works. But the network now has to remember your traffic.</p></>, rfc: ['7855'],
    scene: { paths: [{ nodes: BOTTOM, kind: 'bad' }], badge: { 1: { text: 'tunnel 1', tone: 'bad' }, 3: { text: 'tunnel 1', tone: 'bad' }, 5: { text: 'tunnel 1', tone: 'bad' }, 7: { text: 'tunnel 1', tone: 'bad' }, 8: { text: 'tunnel 1', tone: 'bad' } } },
  },
  {
    ch: 'Before', title: 'Tunnels multiply',
    body: <><p>To connect every router to every other, you need a tunnel per direction per pair. Double the routers and tunnels grow about four times.</p><p>Drag the slider to feel it.</p></>,
    so: 'What if the network did not have to remember any of this?', custom: 'mesh',
  },
  {
    ch: 'Segments', title: 'Move the memory to the packet',
    body: <><p>Same detour, no tunnel. Router 1 adds a <T k="segment-list">segment list</T>: <span className="tag-node"><strong>5</strong></span>, then <span className="tag-node"><strong>8</strong></span>.</p><p>Routers 3, 5 and 7 store <strong>nothing</strong> about this flow. They only know how to reach other routers, which they knew already.</p></>,
    so: 'State lives at the edge. The core stays simple.', rfc: ['8402', '7855'],
    scene: { trace: simulate('srh', 1, 8, VIA5), paths: [{ nodes: BOTTOM, kind: 'node' }], badge: { 3: { text: '0 records', tone: 'svc' }, 5: { text: '0 records', tone: 'svc' }, 7: { text: '0 records', tone: 'svc' } } },
  },
  {
    ch: 'Segments', title: 'Node segment: go to that router',
    body: <><p>The blue instruction means <strong>take your normal shortest path to router 5</strong>. You do not list every hop, only the turning points.</p><p>This is a <T k="node-sid">node SID</T>. It means the same thing on every router.</p></>, rfc: ['8402'],
    scene: { tree: { dest: 5 }, badge: { 5: { text: 'Node SID 5', tone: 'node' } }, paths: [{ nodes: [1, 3, 5], kind: 'node' }] },
  },
  {
    ch: 'Segments', title: 'Link segment: use exactly this one',
    body: <><p>Link 4–5 is on nobody's shortest path to 8. A node segment would never use it.</p><p>The orange instruction, an <T k="adj-sid">adjacency SID</T>, says <strong>leave by this link, no matter what</strong>. Only router 4 needs to understand it.</p></>, rfc: ['8402'],
    scene: { trace: simulate('mpls', 1, 8, FORCE45), paths: [{ nodes: [1, 2, 4], kind: 'node' }, { nodes: [4, 5], kind: 'adj' }, { nodes: [5, 7, 8], kind: 'node' }] },
  },
  {
    ch: 'Segments', title: 'Service segment: what to do on arrival',
    body: <><p>The green instruction is for the last router: <strong>unwrap this and use customer Blue's table</strong>.</p><p>So one list says how to travel <em>and</em> what to do at the end. More kinds exist, such as <T k="anycast-sid">anycast</T> and <T k="binding-sid">binding</T> SIDs.</p></>, rfc: ['9252'],
    scene: { paths: [{ nodes: [1, 3, 5], kind: 'node' }, { nodes: [5, 7, 8], kind: 'node' }], badge: { 5: { text: 'go here', tone: 'node' }, 8: { text: 'then: VPN Blue', tone: 'svc' } } },
  },
  {
    ch: 'Segments', title: 'How routers learn the numbers',
    body: <><p>Router 5 tells its neighbours, in the same IGP messages that carry the map: <strong>"I am index 5."</strong> They pass it on until everyone knows.</p><p>Each router adds 5 to its label block, the <T k="srgb">SRGB</T>. A block starting at 16000 gives label 16005 everywhere. No extra protocol is needed.</p></>, rfc: ['8667', '8665'],
    scene: { flood: { from: 5, text: '' }, sids: true },
  },
  {
    ch: 'On the wire', title: 'As MPLS labels',
    body: <><p>In SR-MPLS each segment is one 4-byte label. The top label is active.</p><p>Follow the stack below the map. Router 3 removes 16005 just before router 5, a habit called <T k="php">penultimate hop popping</T>.</p></>, rfc: ['8660'], header: true, full: true,
    scene: { trace: simulate('mpls', 1, 8, VIA5), paths: [{ nodes: BOTTOM, kind: 'node' }] },
  },
  {
    ch: 'On the wire', title: 'As IPv6 addresses',
    body: <><p>In SRv6 each segment is an IPv6 address. The front finds the router (its <T k="locator">locator</T>). The next part names the action (its <T k="function">function</T>).</p><p>The list rides in a <T k="srh">routing header</T>. Router 5 copies the next entry into the destination. Routers 3 and 7 just see normal IPv6.</p></>, rfc: ['8754', '8986'], header: true,
    scene: { trace: simulate('srh', 1, 8, VIA5), paths: [{ nodes: BOTTOM, kind: 'node' }] },
  },
  {
    ch: 'On the wire', title: 'Compressed: many IDs in one address',
    body: <><p>Full addresses are long. But all of them share the same front part, so why repeat it?</p><p>With <T k="usid">uSID (NEXT-CSID)</T>, 16-bit IDs line up inside a single address. Router 5 erases its own and <strong>slides the rest left</strong>. No routing header is needed here.</p></>, rfc: ['9800'], header: true, full: true,
    scene: { trace: simulate('next', 1, 8, VIA5), paths: [{ nodes: BOTTOM, kind: 'node' }] },
  },
  {
    ch: 'On the wire', title: 'What each one costs',
    body: <><p>The same path, written four ways. Drag to add stops.</p><p>Labels are smallest. Classic SRv6 grows by 16 bytes per stop. Both compressed forms stay close to a plain IPv6 tunnel.</p></>, custom: 'bytes', rfc: ['9800'],
  },
  {
    ch: 'When it breaks', title: 'A link goes dark',
    body: <><p>Link 2–4 fails with traffic on it. Router 2 notices first. The others need time to hear about it and recompute.</p><p>If router 2 just hands packets to router 3, look what happens: <strong>3 sends them straight back</strong>. Its shortest path to 8 still goes through 2.</p></>, rfc: ['8355'],
    scene: { cut: '2-4', trace: simulateNaive() },
  },
  {
    ch: 'When it breaks', title: 'One extra segment fixes it',
    body: <><p>Router 2 prepared for this. It adds <span className="tag-node"><strong>16005</strong></span> on top: go to router 5 first. From there, the normal route to 8 never touches the break.</p><p>This is <T k="ti-lfa">TI-LFA</T>. The target is the point where <T k="p-q-space">P-space and Q-space</T> meet.</p></>, rfc: ['9855'], header: true, full: true,
    scene: { cut: '2-4', trace: simulateRepair(1, 8, '2-4', 2), paths: [{ nodes: [1, 2], kind: 'node' }, { nodes: [2, 3, 5], kind: 'bad' }, { nodes: [5, 7, 8], kind: 'node' }] },
  },
  {
    ch: 'When it breaks', title: 'The detour is already the new route',
    body: <><p>TI-LFA picks the path router 2 will settle on anyway. When it recomputes, traffic leaving router 2 stays where it is.</p><p>Router 1 recomputes too, and then skips router 2 completely. The arrows show every router's new choice.</p><p>Try breaking other links yourself in the Lab.</p></>, so: 'Repair first, recompute later, with no second jolt at the break.', rfc: ['9855'],
    scene: { cut: '2-4', cost: 'igp', tree: { dest: 8, cut: '2-4' }, trace: undefined, paths: [{ nodes: [2, 3, 5, 7, 8], kind: 'svc' }] },
  },
  {
    ch: 'With intent', title: 'Name a path by its purpose',
    body: <><p>An <T k="sr-policy">SR Policy</T> is identified by headend, <T k="color">color</T> and endpoint. Color is the intent.</p><p>Voice asks for "low delay" and backups ask for "cheap". Router 1 steers each to its own list, and the overload from before is gone.</p></>, rfc: ['9256', '9830'],
    scene: { load: shared, notes: [{ x: 500, y: 95, text: 'color 10: cheapest' }, { x: 500, y: 525, text: 'color 20: low delay', tone: 'svc' }] },
  },
  {
    ch: 'With intent', title: 'Or let routers compute the intent',
    body: <><p>Labels on the links now show delay. The bottom is fastest: 18 ms against 34.</p><p>With <T k="flex-algo">Flexible Algorithm</T>, all routers compute this second map as well. <strong>One segment</strong> then follows the low-delay route from end to end.</p></>, rfc: ['9350', '9843'],
    scene: { cost: 'delay', tree: { dest: 8, metric: 'delay' }, paths: [{ nodes: BOTTOM, kind: 'svc' }] },
  },
  {
    ch: 'With intent', title: 'Or ask a controller',
    body: <><p>A <T k="pce">controller</T> learns the whole map through BGP-LS, computes paths that need a wide view, and sends lists to the headend by PCEP or BGP.</p><p>It talks to <strong>router 1 only</strong>. The core is not involved.</p></>, rfc: ['8664', '9514', '9862'],
    scene: { paths: [{ nodes: BOTTOM, kind: 'svc' }], areas: [{ nodes: [1], tone: 'mark', label: 'tells only router 1', lx: 214, ly: 100 }], notes: [{ x: 130, y: 60, text: 'controller', to: [130, 240] }] },
  },
  {
    ch: 'In use', title: 'AI training clusters',
    body: <><p>GPUs send huge flows at once. Ordinary load balancing can pile several onto one link.</p><p>Here the <strong>network card itself</strong> writes the path, a uSID for each hop, and spreads packets over every spine. Switches keep no per-flow state. Break a spine and see.</p></>, rfc: ['ai', '9800'], custom: 'clos',
  },
  {
    ch: 'In use', title: 'Mobile networks',
    body: <><p>Phone traffic usually rides a tunnel to a central gateway, even when the server is next door.</p><p>The mobile user plane work turns session information into <strong>ordinary routes</strong>, so a nearby router can send traffic the short way.</p></>, rfc: ['9433', 'mup'], custom: 'mobile',
  },
  {
    ch: 'In use', title: 'Down to the light',
    body: <><p>Routers sit on top of an optical network they normally cannot see. A draft adds a behaviour that sends a packet straight into an <strong>underlying connection</strong>.</p><p>The segment list can then mix router hops and optical shortcuts.</p></>, rfc: ['optic'], custom: 'layers',
  },
  {
    ch: 'In use', title: 'You now have the whole idea',
    body: <><p>Segments are instructions. The edge writes them, the core follows them, and the same list steers, repairs and delivers.</p><p>Next: build your own path in the <a href="#/lab">Lab</a>, see how the <a href="#/standards">standards</a> grew, or read where the <a href="#/industry">industry</a> disagrees.</p></>,
    scene: { trace: simulate('mpls', 1, 8, FORCE45), paths: [{ nodes: [1, 2, 4], kind: 'node' }, { nodes: [4, 5], kind: 'adj' }, { nodes: [5, 7, 8], kind: 'node' }] },
  },
];
