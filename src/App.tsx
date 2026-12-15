import { useState } from 'react';
import { newGame, decideOnDeal, doDiligence, advanceMonth, TIME_BLOCKS_PER_MONTH } from './engine/game';
import { DealFlowInbox } from './ui/DealFlowInbox';
import { PitchDetail } from './ui/PitchDetail';

function App() {
  const [game, setGame] = useState(() => newGame(Date.now() % 2 ** 32));
  const [openId, setOpenId] = useState<string | null>(null);
  const deal = game.deals.find((d) => d.id === openId);

  return (
    <main>
      <div className="topbar">
        <span className="muted">
          Month {game.month} · {game.timeBlocks} of {TIME_BLOCKS_PER_MONTH} time blocks left
        </span>
        <button
          className="secondary"
          onClick={() => {
            setGame(advanceMonth(game));
            setOpenId(null);
          }}
        >
          End month →
        </button>
      </div>
      {deal ? (
        <PitchDetail
          deal={deal}
          timeBlocks={game.timeBlocks}
          onBack={() => setOpenId(null)}
          onDecide={(decision) => {
            setGame(decideOnDeal(game, deal.id, decision));
            if (decision === 'pass') setOpenId(null);
          }}
          onDiligence={(actionId) => setGame(doDiligence(game, deal.id, actionId))}
        />
      ) : (
        <DealFlowInbox month={game.month} deals={game.deals} onOpen={setOpenId} />
      )}
    </main>
  );
}

export default App;
