import { describe, expect, it } from 'vitest';
import { ipipNeo120 } from '../data/instrument';
import { activeItems, pomp, scoreItem, scoreResponses } from './scoring';
import type { Likert, Responses } from './types';

const items = ipipNeo120.items;
const fill = (f: (n: number, keyed: 'plus' | 'minus') => Likert): Responses =>
  Object.fromEntries(items.map((i) => [i.n, f(i.n, i.keyed)]));

const sums = (r: Responses) => {
  const s = scoreResponses(items, r);
  return Object.fromEntries(s.domainOrder.map((d) => [d, s.domains[d]!.sum]));
};
const pomps = (r: Responses) => {
  const s = scoreResponses(items, r);
  return Object.fromEntries(s.domainOrder.map((d) => [d, s.domains[d]!.pomp]));
};

describe('item scoring', () => {
  it('reverses minus-keyed items', () => {
    expect(scoreItem('plus', 1)).toBe(1);
    expect(scoreItem('plus', 5)).toBe(5);
    expect(scoreItem('minus', 1)).toBe(5);
    expect(scoreItem('minus', 4)).toBe(2);
    expect(() => scoreItem('plus', 0 as Likert)).toThrow();
  });
  it('POMP', () => {
    expect(pomp(24, 24, 120)).toBe(0);
    expect(pomp(120, 24, 120)).toBe(100);
    expect(pomp(72, 24, 120)).toBe(50);
  });
});

describe('acceptance vectors (SPEC §11.2)', () => {
  it('all 3 → every domain 72 (50), every facet 12', () => {
    const s = scoreResponses(
      items,
      fill(() => 3),
    );
    expect(s.domainOrder).toEqual(['N', 'E', 'O', 'A', 'C']);
    for (const d of s.domainOrder) {
      expect(s.domains[d]!.sum).toBe(72);
      expect(s.domains[d]!.pomp).toBe(50);
      expect(s.domains[d]!.mean).toBe(3);
    }
    expect(Object.keys(s.facets)).toHaveLength(30);
    for (const f of Object.values(s.facets)) {
      expect(f.sum).toBe(12);
      expect(f.nItems).toBe(4);
      expect([f.min, f.max]).toEqual([4, 20]);
    }
  });

  it('all 5', () => {
    const r = fill(() => 5);
    expect(sums(r)).toEqual({ N: 92, E: 96, O: 72, A: 52, C: 68 });
    const p = pomps(r);
    expect(p.N).toBeCloseTo(70.83, 2);
    expect(p.E).toBe(75);
    expect(p.O).toBe(50);
    expect(p.A).toBeCloseTo(29.17, 2);
    expect(p.C).toBeCloseTo(45.83, 2);
  });

  it('all 1', () => {
    const r = fill(() => 1);
    expect(sums(r)).toEqual({ N: 52, E: 48, O: 72, A: 92, C: 76 });
    const p = pomps(r);
    expect(p.N).toBeCloseTo(29.17, 2);
    expect(p.E).toBe(25);
    expect(p.O).toBe(50);
    expect(p.A).toBeCloseTo(70.83, 2);
    expect(p.C).toBeCloseTo(54.17, 2);
  });

  it('5 on plus and 1 on minus → 120 (100); opposite → 24 (0)', () => {
    const hi = scoreResponses(
      items,
      fill((_, k) => (k === 'plus' ? 5 : 1)),
    );
    const lo = scoreResponses(
      items,
      fill((_, k) => (k === 'plus' ? 1 : 5)),
    );
    for (const d of hi.domainOrder) {
      expect([hi.domains[d]!.sum, hi.domains[d]!.pomp]).toEqual([120, 100]);
      expect([lo.domains[d]!.sum, lo.domains[d]!.pomp]).toEqual([24, 0]);
    }
    for (const f of Object.values(hi.facets)) expect(f.sum).toBe(20);
    for (const f of Object.values(lo.facets)) expect(f.sum).toBe(4);
  });
});

describe('options and edge cases', () => {
  it('omitting O6 scores Openness on 20 items (min 20, max 100)', () => {
    expect(activeItems(items, ['O6'])).toHaveLength(116);
    const r: Record<number, Likert | undefined> = { ...fill(() => 3) };
    for (const n of [28, 58, 88, 118]) delete r[n];
    const s = scoreResponses(items, r, { excludeFacets: ['O6'] });
    expect(s.domains.O).toMatchObject({ nItems: 20, sum: 60, min: 20, max: 100, pomp: 50 });
    expect(s.facetOrder.O).toEqual(['O1', 'O2', 'O3', 'O4', 'O5']);
    expect(s.facets.O6).toBeUndefined();
    expect(s.domains.N!.nItems).toBe(24);
    expect(s.excludedFacets).toEqual(['O6']);
  });

  it('throws on a missing response', () => {
    const r: Record<number, Likert | undefined> = { ...fill(() => 3) };
    delete r[57];
    expect(() => scoreResponses(items, r)).toThrow(/item 57/);
  });

  it('works with any instrument {n, domain, facet, keyed}', () => {
    const mini = [
      { n: 1, domain: 'X', facet: 1, keyed: 'plus' as const },
      { n: 2, domain: 'X', facet: 1, keyed: 'minus' as const },
      { n: 3, domain: 'Y', facet: 2, keyed: 'plus' as const },
    ];
    const s = scoreResponses(mini, { 1: 4, 2: 4, 3: 1 });
    expect(s.domains.X).toMatchObject({ sum: 6, nItems: 2, min: 2, max: 10, mean: 3, pomp: 50 });
    expect(s.facets.Y2).toMatchObject({ sum: 1, pomp: 0 });
  });

  it('keeps full precision (no rounding)', () => {
    const r = fill((n) => (n % 7 === 0 ? 4 : 3));
    const s = scoreResponses(items, r);
    for (const d of Object.values(s.domains)) expect(d.mean).toBe(d.sum / 24);
  });
});
