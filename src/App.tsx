import { useState } from 'react';
import { newGame, decideOnDeal } from './engine/game';
import { DealFlowInbox } from './ui/DealFlowInbox';
import { PitchDetail } from './ui/PitchDetail';

function App() {
  const [game, setGame] = useState(() => newGame(Date.now() % 2 ** 32));
  const [openId, setOpenId] = useState<string | null>(null);
  const deal = game.deals.find((d) => d.id === openId);

  return (
    <main>
      {deal ? (
        <PitchDetail
          deal={deal}
          onBack={() => setOpenId(null)}
          onDecide={(decision) => {
            setGame(decideOnDeal(game, deal.id, decision));
            setOpenId(null);
          }}
        />
      ) : (
        <DealFlowInbox month={game.month} deals={game.deals} onOpen={setOpenId} />
      )}
    </main>
  );
}

export default App;
