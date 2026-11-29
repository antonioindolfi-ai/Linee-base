import { describe, expect, it } from 'vitest';
import { displayPercentile, normalCdf, percentile, selectNormGroup, zScore } from './norms';
import type { NormSet } from './norms';
import { bandFromMean, bandFromPercentile } from './bands';

describe('normal CDF Φ', () => {
  it.each([
    [0, 0.5],
    [1, 0.841345],
    [1.96, 0.975002],
    [-1.96, 0.024998],
  ])('Φ(%f) ≈ %f within 1e-6', (x, expected) => {
    expect(Math.abs(normalCdf(x) - expected)).toBeLessThan(1e-6);
  });

  it('is accurate against high-precision reference values (|err| < 1e-6)', () => {
    const ref: Array<[number, number]> = [
      [-3, 0.0013498980316301],
      [-2.5, 0.0062096653257761],
      [-0.5, 0.3085375387259869],
      [0.25, 0.5987063256829237],
      [2, 0.9772498680518208],
      [3.5, 0.9997673709209645],
    ];
    for (const [x, p] of ref) expect(Math.abs(normalCdf(x) - p)).toBeLessThan(1e-6);
  });

  it('is monotone and symmetric', () => {
    let prev = 0;
    for (let x = -6; x <= 6; x += 0.01) {
      const v = normalCdf(x);
      expect(v).toBeGreaterThanOrEqual(prev);
      expect(Math.abs(v + normalCdf(-x) - 1)).toBeLessThan(1e-12);
      prev = v;
    }
  });
});

describe('z and percentile', () => {
  it('computes z and clamps displayed percentile to 1..99', () => {
    expect(zScore(80, 70, 10)).toBe(1);
    expect(() => zScore(1, 1, 0)).toThrow();
    expect(percentile(0)).toBe(50);
    expect(displayPercentile(percentile(-4))).toBe(1);
    expect(displayPercentile(percentile(4))).toBe(99);
    expect(displayPercentile(42.3)).toBe(42.3);
  });

  it('bands', () => {
    expect(bandFromPercentile(29.99)).toBe('low');
    expect(bandFromPercentile(30)).toBe('intermediate');
    expect(bandFromPercentile(70)).toBe('intermediate');
    expect(bandFromPercentile(70.01)).toBe('high');
    expect(bandFromMean(2.4999)).toBe('low');
    expect(bandFromMean(2.5)).toBe('intermediate');
    expect(bandFromMean(3.5)).toBe('intermediate');
    expect(bandFromMean(3.5001)).toBe('high');
  });
});

describe('norm group selection', () => {
  const set: NormSet = {
    id: 't',
    source: 's',
    sample: 'x',
    N: 1,
    year: 2020,
    instrumentId: 'ipip-neo-120-it',
    groups: [
      { domains: {}, facets: {} },
      { sex: 'F', domains: { N: { mean: 1, sd: 1 } }, facets: {} },
      { sex: 'F', ageMin: 18, ageMax: 29, domains: { N: { mean: 2, sd: 1 } }, facets: {} },
    ],
  };
  it('prefers the most specific matching group', () => {
    expect(selectNormGroup(set, { sex: 'F', age: 20 })?.domains.N?.mean).toBe(2);
    expect(selectNormGroup(set, { sex: 'F', age: 40 })?.domains.N?.mean).toBe(1);
    expect(selectNormGroup(set, {})).toBe(set.groups[0]);
  });
});
