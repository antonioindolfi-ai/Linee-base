// Interpretation bands (SPEC §7).
import { config } from '../config';
import type { Band } from './types';

/** Band on the item mean (no norms): < low → low; > high → high; otherwise intermediate. */
export function bandFromMean(mean: number, t = config.meanBands): Band {
  if (mean < t.low) return 'low';
  if (mean > t.high) return 'high';
  return 'intermediate';
}

/** Band on the (unclamped) percentile when norms are available. */
export function bandFromPercentile(p: number, t = config.percentileBands): Band {
  if (p < t.low) return 'low';
  if (p > t.high) return 'high';
  return 'intermediate';
}
