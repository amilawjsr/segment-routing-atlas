import React from 'react';
import { useAtlas } from './context';
import { VPN_LABEL, type Header } from '../net/sim';

/** The packet's real header, field by field. Every cell opens an explanation. */
export const HeaderView: React.FC<{ h: Header; big?: boolean }> = ({ h, big }) => {
  const { open } = useAtlas();
  const f = (title: string, value: string, text: string, rfc?: string) => () => open({ type: 'field', title, value, text, rfc });
  return (
    <div className={`hdr${big ? ' big' : ''}`} tabIndex={big ? undefined : 0} aria-label="Packet header">
      {h.mpls && (
        <div className="hdr-box">
          <h4>MPLS label stack, {h.bytes} bytes</h4>
          <div className="cells">
            {h.mpls.map((e, i) => (
              <button type="button" key={e.key} className={`cell ${e.kind}${i === 0 ? ' on' : ''}`}
                onClick={f('Label', String(e.label), e.label === VPN_LABEL ? `A label router 8 made up for this customer's table and told router 1 about in BGP. S = 1 marks it as the bottom of the stack.` : e.kind === 'adj' ? `A local label. It means "send out of this one link" and only its owner understands it.` : `Label block start 16000 + index ${e.label - 16000}. Every router reads it as "take your shortest path to router ${e.label - 16000}".`, '8660')}>
                {e.label}<small>{e.seg}{big ? `, S=${e.s}, TTL ${e.ttl}` : ''}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {h.daParts && (
        <div className="hdr-box">
          <h4>IPv6 header, 40 bytes: destination address</h4>
          <div className="cells">
            {h.daParts.map((p, i) => (
              <button type="button" key={i} className={`cell ${p.role === 'active' ? 'on' : p.role === 'next' ? 'node' : p.role}${p.role === 'svc' ? ' on' : ''}`}
                onClick={f({ block: 'SID block', active: 'Active instruction', next: 'Waiting instruction', svc: 'Service instruction', zero: 'Unused bits', index: 'Index' }[p.role], p.text, {
                  block: 'The prefix shared by all SRv6 SIDs in this domain. This atlas uses space from 5f00::/16, the prefix IANA set aside for SRv6 SIDs.',
                  active: 'The part routers match right now: which router, and what to do there.',
                  next: 'Future instructions, already on board. They slide left as the ones in front are used up.',
                  svc: 'The function at the last router: remove the outer header and look up the customer table (End.DT4).',
                  zero: 'All zeros. In NEXT-CSID, a run of zeros means the container has nothing left.',
                  index: 'REPLACE-CSID keeps a small counter here. It says which slot of the container holds the active ID.',
                }[p.role], p.role === 'block' ? '9602' : h.enc === 'srh' ? '8986' : '9800')}>
                {!big && p.role === 'zero' && p.text.length > 9 ? 'zeros' : p.text}{p.role !== 'zero' && <small>{{ block: 'block', active: 'active', next: 'next', svc: 'service', index: 'index', zero: '' }[p.role]}</small>}
              </button>
            ))}
          </div>
        </div>
      )}
      {h.srh && (
        <div className="hdr-box">
          <h4>Segment Routing Header, {h.bytes - 40} bytes</h4>
          <div className="cells">
            <button type="button" className="cell index" onClick={f('Segments Left', String(h.srh.sl), 'A counter that points into the list. Each segment endpoint lowers it by one. At 0, the last entry is active.', '8754')}>{h.srh.sl}<small>segments left</small></button>
            {h.srh.list.map((l, i) => {
              const on = i === h.srh?.sl;
              return l.parts ? l.parts.map((p, j) => (
                <button type="button" key={`${i}${j}`} className={`cell ${p.startsWith('0000:0000') ? 'zero' : 'node'}${on && h.srh?.activeIndex === j && h.srh.activeIndex > 0 ? ' on' : ''}`} onClick={f(`Container [${i}], slot ${j}`, p, 'One of four 32-bit short IDs packed into a single 128-bit entry. Slots are read from 3 down to 0.', '9800')}>{p}<small>[{i}] slot {j}</small></button>
              )) : (
                <button type="button" key={i} className={`cell ${on ? 'on' : 'node'}`} onClick={f(`Segment List[${i}]`, l.text, 'The list is stored back to front: entry 0 is the last stop. Entries stay on the packet after use.', '8754')}>{l.text}<small>list [{i}]</small></button>
              );
            })}
          </div>
        </div>
      )}
      <div className="hdr-box payload">{h.enc === 'ip' ? 'Customer packet, nothing added' : 'Customer packet'}</div>
    </div>
  );
};
