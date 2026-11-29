// Response-quality heuristics (SPEC §8). Warnings only: scores are always computed.
import { config } from '../config';
import type { Responses } from './types';

export interface QualityReport {
  longestRun: number;
  longestRunWarning: boolean;
  medianTimeMs: number | null;
  fastWarning: boolean;
  inconsistentPairs: Array<readonly [number, number]>;
  inconsistencyWarning: boolean;
}

/** Longest run of identical consecutive answers, following the given item order. */
export function longestIdenticalRun(order: readonly number[], responses: Responses): number {
  let best = 0;
  let run = 0;
  let prev: number | undefined;
  for (const n of order) {
    const r = responses[n];
    if (r === undefined) {
      run = 0;
      prev = undefined;
      continue;
    }
    run = r === prev ? run + 1 : 1;
    prev = r;
    if (run > best) best = run;
  }
  return best;
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

export function inconsistentPairs(
  responses: Responses,
  pairs = config.quality.oppositePairs,
  agreeMin = config.quality.oppositeAgreeMin,
): Array<readonly [number, number]> {
  return pairs.filter(([a, b]) => {
    const ra = responses[a];
    const rb = responses[b];
    return ra !== undefined && rb !== undefined && ra >= agreeMin && rb >= agreeMin;
  });
}

export function assessQuality(
  order: readonly number[],
  responses: Responses,
  timesMs: Readonly<Record<number, number | undefined>>,
  q = config.quality,
): QualityReport {
  const longestRun = longestIdenticalRun(order, responses);
  const times = order.map((n) => timesMs[n]).filter((t): t is number => typeof t === 'number');
  const medianTimeMs = median(times);
  // Only pairs whose items were administered count.
  const administered = new Set(order);
  const pairs = q.oppositePairs.filter(([a, b]) => administered.has(a) && administered.has(b));
  const bad = inconsistentPairs(responses, pairs, q.oppositeAgreeMin);
  return {
    longestRun,
    longestRunWarning: longestRun >= q.maxIdenticalRun,
    medianTimeMs,
    fastWarning: medianTimeMs !== null && medianTimeMs < q.minMedianTimeMs,
    inconsistentPairs: bad,
    inconsistencyWarning: bad.length >= q.oppositePairsWarnMin,
  };
}
