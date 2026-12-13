import { CHANNELS } from '../data/channels';
import type { Deal } from '../engine/game';
import { money } from './format';
import { sectorName, stageName, STATUS_LABEL } from './labels';

interface Props {
  month: number;
  deals: Deal[];
  onOpen: (dealId: string) => void;
}

export function DealFlowInbox({ month, deals, onOpen }: Props) {
  const open = deals.filter((d) => d.status === 'new').length;
  return (
    <section>
      <h1>Deal flow</h1>
      <p className="muted">Month {month} · {deals.length} pitches · {open} to review</p>

      {CHANNELS.map((ch) => {
        const list = deals.filter((d) => d.channelId === ch.id);
        if (list.length === 0) return null;
        return (
          <div key={ch.id} className="channel">
            <h2>{ch.name} <span className="muted">({list.length})</span></h2>
            <p className="muted small">{ch.description}</p>
            <ul className="deal-list">
              {list.map((d) => (
                <li key={d.id}>
                  <button className={`deal-row status-${d.status}`} onClick={() => onOpen(d.id)}>
                    <span className="deal-name">{d.startup.name}</span>
                    <span className="muted">{sectorName(d.startup.sectorId)} · {stageName(d.startup.stageId)} · {d.startup.location}</span>
                    <span className="deal-nums">Raising {money(d.startup.roundSize)} · MRR {money(d.startup.traction.mrr.observed)}</span>
                    <span className={`tag tag-${d.status}`}>{STATUS_LABEL[d.status]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
