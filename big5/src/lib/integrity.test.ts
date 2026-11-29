// Integrity checks on the generated JSON (SPEC §4). If one fails: stop and report; never patch data.
import { describe, expect, it } from 'vitest';
import data from '../data/ipip-neo-120.json';

const items = data.items;
const MINUS = [
  9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75, 78, 79, 80, 81, 83,
  84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110,
  111, 113, 114, 115, 116, 118, 119, 120,
];

describe('IPIP-NEO-120 data integrity', () => {
  it('has 120 items numbered 1..120, unique, in order', () => {
    expect(items).toHaveLength(120);
    expect(items.map((i) => i.n)).toEqual(Array.from({ length: 120 }, (_, k) => k + 1));
  });

  it('has non-empty Italian and English text and facet names', () => {
    for (const i of items) {
      expect(i.textIt.trim(), `item ${i.n} textIt`).not.toBe('');
      expect(i.textEn.trim(), `item ${i.n} textEn`).not.toBe('');
      expect(i.facetIt.trim(), `item ${i.n} facetIt`).not.toBe('');
      expect(i.facetEn.trim(), `item ${i.n} facetEn`).not.toBe('');
      expect(i.source).toBe('ipip');
    }
  });

  it('texts are NFC-normalised with single spaces', () => {
    for (const i of items) {
      for (const s of [i.textIt, i.textEn, i.facetIt, i.facetEn]) {
        expect(s).toBe(s.normalize('NFC'));
        expect(s).not.toMatch(/[^\S ]| {2}|^ | $/); // only single ASCII spaces
      }
    }
  });

  it('domain and facet follow the positional rule p = (n−1) mod 30', () => {
    for (const i of items) {
      const p = (i.n - 1) % 30;
      expect(i.facet, `item ${i.n} facet`).toBe(Math.floor(p / 5) + 1);
      expect(i.domain, `item ${i.n} domain`).toBe('NEOAC'[p % 5]);
    }
  });

  it('has 4 items per facet and 24 per domain', () => {
    const facet = new Map<string, number>();
    const domain = new Map<string, number>();
    for (const i of items) {
      facet.set(i.domain + i.facet, (facet.get(i.domain + i.facet) ?? 0) + 1);
      domain.set(i.domain, (domain.get(i.domain) ?? 0) + 1);
    }
    expect(facet.size).toBe(30);
    for (const [k, c] of facet) expect(c, k).toBe(4);
    expect([...domain.keys()].sort()).toEqual(['A', 'C', 'E', 'N', 'O']);
    for (const [k, c] of domain) expect(c, k).toBe(24);
  });

  it('has the official negative key (55 items) and 65 positive', () => {
    const minus = items.filter((i) => i.keyed === 'minus').map((i) => i.n);
    expect(minus).toEqual(MINUS);
    expect(items.filter((i) => i.keyed === 'plus')).toHaveLength(65);
  });

  it('each facet has a single English and Italian name', () => {
    const names = new Map<string, Set<string>>();
    for (const i of items) {
      const k = i.domain + i.facet;
      if (!names.has(k)) names.set(k, new Set());
      names.get(k)!.add(`${i.facetEn}|${i.facetIt}`);
    }
    for (const [k, s] of names) expect(s.size, k).toBe(1);
  });
});
