import { describe, it, expect } from 'vitest';
import { Rng } from '../rng';
import { newGame, decideOnDeal, generateDealFlow } from '../game';

describe('deal flow', () => {
  it('same seed gives the same inbox', () => {
    expect(newGame(42)).toEqual(newGame(42));
  });

  it('deal IDs are unique and carry the month', () => {
    const deals = generateDealFlow(new Rng(1), 3, 0.5);
    expect(new Set(deals.map((d) => d.id)).size).toBe(deals.length);
    expect(deals.every((d) => d.id.startsWith('m3-') && d.startup.id === d.id)).toBe(true);
  });

  it('no two pitches in a month share a name', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const names = newGame(seed).deals.map((d) => d.startup.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('every channel sends pitches within its monthly range', () => {
    const deals = newGame(7).deals;
    const count = (id: string) => deals.filter((d) => d.channelId === id).length;
    expect(count('inbound')).toBeGreaterThanOrEqual(4);
    expect(count('inbound')).toBeLessThanOrEqual(7);
    expect(count('warm-intro')).toBeGreaterThanOrEqual(1);
    expect(count('event')).toBeGreaterThanOrEqual(1);
  });

  it('inbound is weaker than warm intros on average', () => {
    const rng = new Rng(9);
    const deals = Array.from({ length: 100 }, (_, m) => generateDealFlow(rng, m + 1, 0.5)).flat();
    const avgQ = (id: string) => {
      const xs = deals.filter((d) => d.channelId === id);
      return xs.reduce((a, d) => a + d.startup.trueQuality, 0) / xs.length;
    };
    expect(avgQ('inbound')).toBeLessThan(avgQ('warm-intro'));
  });

  it('a decision changes only that deal and leaves the old state alone', () => {
    const before = newGame(5);
    const target = before.deals[0].id;
    const after = decideOnDeal(before, target, 'meeting');
    expect(after.deals[0].status).toBe('meeting');
    expect(after.deals.slice(1)).toEqual(before.deals.slice(1));
    expect(before.deals[0].status).toBe('new');
    expect(decideOnDeal(before, target, 'pass').deals[0].status).toBe('passed');
  });
});
