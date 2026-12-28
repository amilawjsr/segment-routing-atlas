import React from 'react';
import { useAtlas } from './context';
import type { Header } from '../net/sim';

interface F { name: string; bits: number; val: string; text: string; tone?: string; rfc?: string }

const Grid: React.FC<{ title: string; rows: F[] }> = ({ title, rows }) => {
  const { open } = useAtlas();
  return (
    <section>
      <h3>{title}</h3>
      <div className="ruler" aria-hidden="true"><span>bit 0</span><span>8</span><span>16</span><span>24</span></div>
      <div className="bitgrid">
        {rows.map((f, i) => (
          <button type="button" key={i} className={f.tone} style={{ gridColumn: `span ${Math.min(32, f.bits)}` }} title={`${f.name}: ${f.bits} bits`} onClick={() => open({ type: 'field', title: `${f.name}, ${f.bits} bits`, value: f.val, text: f.text, rfc: f.rfc })}>
            <b>{f.val}</b>{f.bits < 3 ? f.name[0] : f.name}
          </button>
        ))}
      </div>
    </section>
  );
};

export const BitsView: React.FC<{ h: Header }> = ({ h }) => {
  if (h.enc === 'ip') return <p style={{ fontSize: 19 }}>No segment routing header is on the packet at this point. Step to another router to see one.</p>;
  if (h.mpls) {
    return <div className="bits">{h.mpls.map((e, i) => (
      <Grid key={e.key} title={i === 0 ? `Top label: ${e.seg}` : e.s ? `Bottom label: ${e.seg}` : e.seg} rows={[
        { name: 'Label', bits: 20, val: String(e.label), text: 'The 20-bit number routers look up. In SR-MPLS it is the segment ID.', tone: i === 0 ? 'on' : e.kind, rfc: '8660' },
        { name: 'TC', bits: 3, val: '0', text: 'Traffic class. Used for quality of service.' },
        { name: 'S', bits: 1, val: String(e.s), text: 'Bottom of stack. 1 on the last label only.' },
        { name: 'TTL', bits: 8, val: String(e.ttl), text: 'Time to live. The top value drops by one at each router and is copied down when a label is removed.' },
      ]} />
    ))}</div>;
  }
  const srhLen = h.bytes - 40;
  const da: F[] = [];
  h.daParts?.forEach((p) => p.text.split(':').forEach((x) => da.push({ name: { block: 'block', active: 'active', next: 'next', svc: 'service', zero: 'zero', index: 'index' }[p.role], bits: 16, val: x, tone: p.role === 'active' || p.role === 'svc' ? 'on' : p.role === 'next' ? 'node' : p.role === 'index' ? 'index' : undefined, text: `Part of the destination address (${h.da}). Role right now: ${p.role === 'svc' ? 'service instruction' : p.role === 'zero' ? 'unused' : p.role}.`, rfc: h.enc === 'srh' ? '8986' : '9800' })));
  return (
    <div className="bits">
      <Grid title="Outer IPv6 header, 40 bytes" rows={[
        { name: 'Version', bits: 4, val: '6', text: 'Always 6.' }, { name: 'Traffic class', bits: 8, val: '0', text: 'Quality of service marking.' },
        { name: 'Flow label', bits: 20, val: 'hash', text: 'The first router sets this from the inner packet, so other routers can spread flows across equal paths without looking deeper.', rfc: '8754' },
        { name: 'Payload length', bits: 16, val: `${srhLen} + inner`, text: 'Bytes after this header: the routing header, if any, plus the customer packet.' },
        { name: 'Next header', bits: 8, val: srhLen ? '43' : '4', text: srhLen ? '43 means a routing header follows.' : '4 means an IPv4 packet follows directly. There is no routing header at all.' },
        { name: 'Hop limit', bits: 8, val: String(h.hopLimit), text: 'Drops by one at each router.' },
        { name: 'Source address', bits: 32, val: '5f00:0:1::1', text: 'An address of router 1, which added this header. 128 bits, shown on one line.' },
        ...da,
      ]} />
      {h.srh && <Grid title={`Segment Routing Header, ${srhLen} bytes`} rows={[
        { name: 'Next header', bits: 8, val: '4', text: 'What follows: the inner IPv4 packet.' },
        { name: 'Ext length', bits: 8, val: String((srhLen - 8) / 8), text: 'Length in 8-byte units, not counting the first 8 bytes. Each 128-bit entry adds 2.', rfc: '8754' },
        { name: 'Routing type', bits: 8, val: '4', text: 'Type 4 is the Segment Routing Header.', rfc: '8754' },
        { name: 'Segments left', bits: 8, val: String(h.srh.sl), tone: 'on', text: 'Index of the active entry. Counts down to 0.', rfc: '8754' },
        { name: 'Last entry', bits: 8, val: String(h.srh.last), text: 'Index of the last entry in the list, counting from 0.', rfc: '8754' },
        { name: 'Flags', bits: 8, val: '0', text: 'Includes the O-flag, used to sample packets for operations and maintenance.', rfc: '9259' },
        { name: 'Tag', bits: 16, val: '0', text: 'Marks a packet as part of a group. Optional.', rfc: '8754' },
        ...h.srh.list.map((l, i): F => ({ name: `Segment list [${i}], 128 bits`, bits: 128, val: l.text, tone: i === h.srh?.sl ? 'on' : 'node', text: 'One 128-bit entry. The list is in reverse order, so entry 0 is the last one used.', rfc: '10094' })),
      ]} />}
    </div>
  );
};
