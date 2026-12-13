// The game state: one plain, saveable object. Functions here are pure:
// they return a new state and never change the one passed in.

import { Rng } from './rng';
import { generateStartup } from './sim/startupGenerator';
import type { Startup } from './sim/startupGenerator';
import { CHANNELS } from '../data/channels';
import type { ChannelId } from '../data/channels';
import { NAME_PREFIXES, NAME_SUFFIXES } from '../data/names';

export type DealStatus = 'new' | 'passed' | 'meeting';

export interface Deal {
  id: string;
  month: number;
  channelId: ChannelId;
  status: DealStatus;
  startup: Startup;
}

export interface GameState {
  seed: number;
  rngState: number; // saved so the game continues the same random sequence after loading
  month: number;
  network: number;  // 0-1; becomes a real player stat in milestone 8
  deals: Deal[];
}

/** One month of pitches across all channels. IDs look like "m1-3" (month 1, pitch 3). */
export function generateDealFlow(rng: Rng, month: number, network: number): Deal[] {
  const deals: Deal[] = [];
  for (const ch of CHANNELS) {
    const [min, max] = ch.perMonth;
    const count = min + Math.floor(rng.next() * (max - min + 1));
    const exponent = ch.qualityExponent - ch.networkBoost * network;
    for (let i = 0; i < count; i++) {
      const id = `m${month}-${deals.length + 1}`;
      const startup = generateStartup(rng, id, exponent);
      // Re-roll the name if another pitch this month already has it.
      while (deals.some((d) => d.startup.name === startup.name)) {
        startup.name = rng.pick(NAME_PREFIXES) + rng.pick(NAME_SUFFIXES);
      }
      deals.push({ id, month, channelId: ch.id, status: 'new', startup });
    }
  }
  return deals;
}

export function newGame(seed: number): GameState {
  const rng = new Rng(seed);
  const network = 0.5;
  const deals = generateDealFlow(rng, 1, network);
  return { seed, rngState: rng.state, month: 1, network, deals };
}

export function decideOnDeal(state: GameState, dealId: string, decision: 'pass' | 'meeting'): GameState {
  const status: DealStatus = decision === 'pass' ? 'passed' : 'meeting';
  return { ...state, deals: state.deals.map((d) => (d.id === dealId ? { ...d, status } : d)) };
}
