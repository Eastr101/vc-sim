import { CHANNELS } from '../data/channels';
import { FOUNDER_TRAITS } from '../data/founderTraits';
import type { Deal } from '../engine/game';
import { money, pct, score } from './format';
import { sectorName, stageName, STATUS_LABEL } from './labels';

interface Props {
  deal: Deal;
  onDecide: (decision: 'pass' | 'meeting') => void;
  onBack: () => void;
}

// Only `observed` values are shown. True values stay hidden in the engine.
export function PitchDetail({ deal, onDecide, onBack }: Props) {
  const s = deal.startup;
  const channel = CHANNELS.find((c) => c.id === deal.channelId)?.name;
  const rows = (items: [string, string][]) => (
    <dl>
      {items.map(([k, v]) => (
        <div key={k} className="row"><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );

  return (
    <section>
      <button className="link" onClick={onBack}>← Back to inbox</button>
      <h1>{s.name} <span className={`tag tag-${deal.status}`}>{STATUS_LABEL[deal.status]}</span></h1>
      <p className="muted">
        {sectorName(s.sectorId)} · {stageName(s.stageId)} · {s.location} · via {channel}
      </p>
      <p className="note">Figures are from the pitch deck and unverified. Diligence narrows the uncertainty.</p>

      <div className="grid">
        <div className="card">
          <h2>The ask</h2>
          {rows([['Raising', money(s.roundSize)]])}
        </div>
        <div className="card">
          <h2>Traction</h2>
          {rows([
            ['MRR', money(s.traction.mrr.observed)],
            ['Monthly growth', pct(s.traction.monthlyGrowth.observed)],
            ['12-month retention', pct(s.traction.retention.observed)],
            ['Monthly burn', money(s.traction.monthlyBurn.observed)],
            ['Runway', `${s.traction.runwayMonths.observed.toFixed(0)} months`],
          ])}
        </div>
        <div className="card">
          <h2>Market</h2>
          {rows([
            ['Market size', money(s.market.size.observed)],
            ['Market growth', `${pct(s.market.annualGrowth.observed)} a year`],
            ['Competition', score(s.market.competition.observed)],
            ['Timing', score(s.market.timing.observed)],
          ])}
        </div>
        <div className="card">
          <h2>Founders</h2>
          {rows(FOUNDER_TRAITS.map((t) => [t.name, score(s.founders[t.id].observed)] as [string, string]))}
        </div>
      </div>

      {deal.status === 'new' ? (
        <div className="actions">
          <button className="secondary" onClick={() => onDecide('pass')}>Pass</button>
          <button className="primary" onClick={() => onDecide('meeting')}>Take meeting</button>
        </div>
      ) : (
        <p className="muted">You chose: {STATUS_LABEL[deal.status]}.</p>
      )}
    </section>
  );
}
