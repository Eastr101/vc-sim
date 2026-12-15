// The game state: one plain, saveable object. Functions here are pure:
// they return a new state and never change the one passed in.

import { Rng } from './rng';
import { generateStartup } from './sim/startupGenerator';
import type { Startup } from './sim/startupGenerator';
import { CHANNELS } from '../data/channels';
import type { ChannelId } from '../data/channels';
import { NAME_PREFIXES, NAME_SUFFIXES } from '../data/names';
import { DILIGENCE_ACTIONS } from '../data/diligence';
import type { DiligenceId } from '../data/diligence';
import { applyDiligence } from './sim/diligence';

export const TIME_BLOCKS_PER_MONTH = 10;

export type DealStatus = 'new' | 'passed' | 'meeting';

export interface Deal {
  id: string;
  month: number;
  channelId: ChannelId;
  status: DealStatus;
  startup: Startup;
  diligenceDone: DiligenceId[];
}

export interface GameState {
  seed: number;
  rngState: number; // saved so the game continues the same random sequence after loading
  month: number;
  network: number;  // 0-1; becomes a real player stat in milestone 8
  timeBlocks: number; // left this month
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
      deals.push({ id, month, channelId: ch.id, status: 'new', startup, diligenceDone: [] });
    }
  }
  return deals;
}

export function newGame(seed: number): GameState {
  const rng = new Rng(seed);
  const network = 0.5;
  const deals = generateDealFlow(rng, 1, network);
  return { seed, rngState: rng.state, month: 1, network, timeBlocks: TIME_BLOCKS_PER_MONTH, deals };
}

export function decideOnDeal(state: GameState, dealId: string, decision: 'pass' | 'meeting'): GameState {
  const status: DealStatus = decision === 'pass' ? 'passed' : 'meeting';
  return { ...state, deals: state.deals.map((d) => (d.id === dealId ? { ...d, status } : d)) };
}

/** Spend time blocks on a diligence action for a deal you have met. */
export function doDiligence(state: GameState, dealId: string, actionId: DiligenceId): GameState {
  const action = DILIGENCE_ACTIONS.find((a) => a.id === actionId);
  const deal = state.deals.find((d) => d.id === dealId);
  if (!action || !deal) throw new Error('Unknown deal or action');
  if (deal.status !== 'meeting') throw new Error('Take a meeting before doing diligence');
  if (state.timeBlocks < action.blocks) throw new Error('Not enough time blocks left this month');
  const rng = new Rng(state.rngState);
  const startup = applyDiligence(deal.startup, action, rng);
  return {
    ...state,
    rngState: rng.state,
    timeBlocks: state.timeBlocks - action.blocks,
    deals: state.deals.map((d) => (d.id === dealId ? { ...d, startup, diligenceDone: [...d.diligenceDone, actionId] } : d)),
  };
}

/** End the month: refill time blocks, keep deals you met, bring in new pitches. */
export function advanceMonth(state: GameState): GameState {
  const rng = new Rng(state.rngState);
  const month = state.month + 1;
  const kept = state.deals.filter((d) => d.status === 'meeting');
  const fresh = generateDealFlow(rng, month, state.network);
  return { ...state, rngState: rng.state, month, timeBlocks: TIME_BLOCKS_PER_MONTH, deals: [...kept, ...fresh] };
}
