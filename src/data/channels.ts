// Deal flow channels. Quality is drawn as random^qualityExponent:
// a higher exponent means more weak startups (mean quality = 1 / (1 + exponent)).
// Warm intros get better with network: exponent = qualityExponent - networkBoost × network.

export interface Channel {
  id: ChannelId;
  name: string;
  description: string;
  perMonth: [number, number]; // pitches a month, inclusive
  qualityExponent: number;
  networkBoost: number;
}

export type ChannelId = 'inbound' | 'warm-intro' | 'event';

export const CHANNELS: Channel[] = [
  { id: 'warm-intro', name: 'Warm introductions', description: 'Founders referred by people you know. Quality depends on your network.', perMonth: [1, 3], qualityExponent: 1.5, networkBoost: 1 },
  { id: 'event', name: 'Events', description: 'Founders you met at demo days and meetups. Mixed quality.', perMonth: [1, 2], qualityExponent: 1.5, networkBoost: 0 },
  { id: 'inbound', name: 'Inbound', description: 'Cold emails to the fund. Lots of them, mostly weak.', perMonth: [4, 7], qualityExponent: 2.5, networkBoost: 0 },
];
