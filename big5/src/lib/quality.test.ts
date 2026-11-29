import { describe, expect, it } from 'vitest';
import { assessQuality, inconsistentPairs, longestIdenticalRun, median } from './quality';
import type { Likert } from './types';

const order = Array.from({ length: 120 }, (_, i) => i + 1);
const all = (v: Likert) => Object.fromEntries(order.map((n) => [n, v])) as Record<number, Likert>;
const alternating = () =>
  Object.fromEntries(order.map((n) => [n, ((n % 5) + 1) as Likert])) as Record<number, Likert>;

describe('quality heuristics', () => {
  it('longest identical run', () => {
    expect(longestIdenticalRun(order, all(5))).toBe(120);
    expect(longestIdenticalRun(order, alternating())).toBe(1);
    expect(longestIdenticalRun([1, 2, 3, 4], { 1: 2, 2: 2, 3: 3, 4: 3 })).toBe(2);
  });

  it('run warning starts at 10', () => {
    const r = alternating();
    for (let n = 11; n <= 19; n++) r[n] = 3; // 9 identical
    expect(assessQuality(order, r, {}).longestRunWarning).toBe(false);
    r[20] = 3; // 10 identical (11..20)
    expect(assessQuality(order, r, {}).longestRun).toBe(10);
    expect(assessQuality(order, r, {}).longestRunWarning).toBe(true);
  });

  it('median time', () => {
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    const fast = Object.fromEntries(order.map((n) => [n, 1500]));
    const slow = Object.fromEntries(order.map((n) => [n, 2000]));
    expect(assessQuality(order, alternating(), fast).fastWarning).toBe(true);
    expect(assessQuality(order, alternating(), slow).fastWarning).toBe(false);
  });

  it('opposite pairs: warning from 2 pairs', () => {
    const r = alternating();
    Object.assign(r, { 4: 4, 94: 5, 15: 1, 105: 5, 21: 2, 51: 2 });
    expect(inconsistentPairs(r)).toEqual([[4, 94]]);
    expect(assessQuality(order, r, {}).inconsistencyWarning).toBe(false);
    Object.assign(r, { 15: 4 });
    expect(assessQuality(order, r, {}).inconsistentPairs).toHaveLength(2);
    expect(assessQuality(order, r, {}).inconsistencyWarning).toBe(true);
  });
});
