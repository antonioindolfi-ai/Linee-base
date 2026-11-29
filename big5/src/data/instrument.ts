// Typed access to the generated instrument data (do not edit the JSON by hand: npm run import:ipip).
import raw from './ipip-neo-120.json';
import type { Instrument, InstrumentItem, Keyed } from '../lib/types';

export const ipipNeo120: Instrument<InstrumentItem> = {
  ...raw,
  items: raw.items.map((i) => ({ ...i, keyed: i.keyed as Keyed })),
};
