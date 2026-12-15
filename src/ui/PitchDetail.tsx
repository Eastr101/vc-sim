import { CHANNELS } from '../data/channels';
import { FOUNDER_TRAITS } from '../data/founderTraits';
import { DILIGENCE_ACTIONS } from '../data/diligence';
import type { DiligenceId, MetricPath } from '../data/diligence';
import type { Deal } from '../engine/game';
import { getMetric, metricRange } from '../engine/sim/diligence';
import { money, pct, score } from './format';
import { sectorName, stageName, STATUS_LABEL } from './labels';

interface Props {
  deal: Deal;
  timeBlocks: number;
  onDecide: (decision: 'pass' | 'meeting') => void;
  onDiligence: (actionId: DiligenceId) => void;
  onBack: () => void;
}

type Row = [label: string, path: MetricPath, fmt: (x: number) => string];

const months = (x: number) => `${x.toFixed(0)} mo`;

// Only observed estimates and their ranges are shown. True values stay hidden in the engine.
export function PitchDetail({ deal, timeBlocks, onDecide, onDiligence, onBack }: Props) {
  const s = deal.startup;
  const channel = CHANNELS.find((c) => c.id === deal.channelId)?.name;

  const rows = (items: Row[]) => (
    <dl>
      {items.map(([label, path, fmt]) => {
        const m = getMetric(s, path);
        const { low, high } = metricRange(m);
        // Bar scale: 0-1 for scores; 0 to twice the estimate for money and rates.
        const max = m.kind === 'score' ? 1 : Math.max(m.observed * 2, 1e-9);
        const left = Math.min(100, (low / max) * 100);
        const width = Math.min(100 - left, ((high - low) / max) * 100);
        const dot = Math.min(100, (m.observed / max) * 100);
        return (
          <div key={path} className="row">
            <dt>{label}</dt>
            <dd>
              <span>{fmt(low)} – {fmt(high)}</span>
              <span className="range-bar" title={`Best estimate ${fmt(m.observed)}`}>
                <span className="range-fill" style={{ left: `${left}%`, width: `${width}%` }} />
                <span className="range-dot" style={{ left: `${dot}%` }} />
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );

  const done = (id: DiligenceId) => deal.diligenceDone.filter((d) => d === id).length;

  return (
    <section>
      <button className="link" onClick={onBack}>← Back to inbox</button>
      <h1>{s.name} <span className={`tag tag-${deal.status}`}>{STATUS_LABEL[deal.status]}</span></h1>
      <p className="muted">
        {sectorName(s.sectorId)} · {stageName(s.stageId)} · {s.location} · via {channel}
      </p>
      <p className="note">
        Each figure is a range: there's about a 95% chance the truth lies inside it. Diligence narrows the range.
      </p>

      <div className="grid">
        <div className="card">
          <h2>The ask</h2>
          <dl><div className="row"><dt>Raising</dt><dd>{money(s.roundSize)}</dd></div></dl>
        </div>
        <div className="card">
          <h2>Traction</h2>
          {rows([
            ['MRR', 'traction.mrr', money],
            ['Monthly growth', 'traction.monthlyGrowth', pct],
            ['12-month retention', 'traction.retention', pct],
            ['Monthly burn', 'traction.monthlyBurn', money],
            ['Runway', 'traction.runwayMonths', months],
          ])}
        </div>
        <div className="card">
          <h2>Market</h2>
          {rows([
            ['Market size', 'market.size', money],
            ['Market growth (a year)', 'market.annualGrowth', pct],
            ['Competition', 'market.competition', score],
            ['Timing', 'market.timing', score],
          ])}
        </div>
        <div className="card">
          <h2>Founders</h2>
          {rows(FOUNDER_TRAITS.map((t) => [t.name, `founders.${t.id}`, score] as Row))}
        </div>
      </div>

      {deal.status === 'meeting' && (
        <div className="card diligence">
          <h2>Diligence <span className="muted">· {timeBlocks} time blocks left this month</span></h2>
          <ul>
            {DILIGENCE_ACTIONS.map((a) => (
              <li key={a.id}>
                <div>
                  <strong>{a.name}</strong>{done(a.id) > 0 && <span className="muted"> · done {done(a.id)}×</span>}
                  <div className="muted small">{a.description}</div>
                </div>
                <button className="secondary" disabled={timeBlocks < a.blocks} onClick={() => onDiligence(a.id)}>
                  {a.blocks} {a.blocks === 1 ? 'block' : 'blocks'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {deal.status === 'new' ? (
        <div className="actions">
          <button className="secondary" onClick={() => onDecide('pass')}>Pass</button>
          <button className="primary" onClick={() => onDecide('meeting')}>Take meeting</button>
        </div>
      ) : deal.status === 'passed' ? (
        <p className="muted">You passed on this deal.</p>
      ) : null}
    </section>
  );
}
