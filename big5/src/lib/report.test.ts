import { describe, expect, it } from 'vitest';
import { ipipNeo120 } from '../data/instrument';
import { buildReport } from './report';
import { newSession, type Session } from './session';
import type { NormSet } from './norms';
import type { Likert } from './types';

const items = ipipNeo120.items;
const completed = (v: (n: number) => Likert, omit = false, ms = 3000): Session => {
  const s = newSession(ipipNeo120.id, ipipNeo120.version, omit);
  const responses: Record<number, Likert> = {};
  const timesMs: Record<number, number> = {};
  for (const i of items) {
    if (omit && i.domain === 'O' && i.facet === 6) continue;
    responses[i.n] = v(i.n);
    timesMs[i.n] = ms;
  }
  return { ...s, screen: 'report', responses, timesMs, completedAt: '2026-11-29T00:00:00Z' };
};

describe('report model', () => {
  it('all 5: E = 75 POMP, identical-run warning, bands from item mean', () => {
    const r = buildReport(
      ipipNeo120,
      completed(() => 5),
    );
    const E = r.domains.find((d) => d.key === 'E')!;
    expect(Math.round(E.value)).toBe(75);
    expect(E.metric).toBe('pomp');
    expect(E.band).toBe('high'); // mean 4
    expect(r.domains.find((d) => d.key === 'O')!.band).toBe('intermediate'); // mean 3
    expect(r.domains.find((d) => d.key === 'A')!.band).toBe('low'); // mean 52/24 ≈ 2.17
    expect(r.quality.longestRunWarning).toBe(true);
    expect(r.norms).toBeNull();
    expect(E.thresholds).toEqual([37.5, 62.5]);
  });

  it('uses source facet names with display overrides and notes', () => {
    const r = buildReport(
      ipipNeo120,
      completed(() => 3),
    );
    const N = r.domains[0]!;
    expect(N.name).toBe('Nevroticismo');
    expect(N.facets.map((f) => f.name)).toEqual([
      'Ansia',
      'Rabbia',
      'Depressione',
      'Timidezza',
      'Eccessi (controllo degli impulsi, scala inversa)',
      'Vulnerabilità',
    ]);
    expect(N.facets[2]!.note).toMatch(/non è una diagnosi/);
    expect(N.facets.every((f) => f.band === 'intermediate')).toBe(true);
  });

  it('O6 omitted: Openness non-standard on 20 items, 5 facets', () => {
    const r = buildReport(
      ipipNeo120,
      completed(() => 3, true),
    );
    const O = r.domains.find((d) => d.key === 'O')!;
    expect(O.nonStandard).toBe(true);
    expect(O.score.nItems).toBe(20);
    expect(O.facets).toHaveLength(5);
    expect(r.domains.filter((d) => d.nonStandard)).toHaveLength(1);
  });

  it('applies norms when provided: z, percentile, band, clamp', () => {
    const set: NormSet = {
      id: 'test',
      source: 'Campione di prova',
      sample: 'test',
      N: 100,
      year: 2026,
      instrumentId: ipipNeo120.id,
      groups: [
        {
          domains: { N: { mean: 72, sd: 10 }, E: { mean: 86, sd: 10 } },
          facets: { N1: { mean: 12, sd: 3 } },
        },
      ],
    };
    const r = buildReport(
      ipipNeo120,
      completed(() => 5),
      [set],
    );
    expect(r.norms?.set.id).toBe('test');
    const N = r.domains.find((d) => d.key === 'N')!; // sum 92 → z = 2
    expect(N.metric).toBe('percentile');
    expect(N.z).toBe(2);
    expect(N.percentile).toBeCloseTo(97.725, 3);
    expect(N.band).toBe('high');
    const E = r.domains.find((d) => d.key === 'E')!; // sum 96 → z = 1 → 84.13
    expect(Math.round(E.value)).toBe(84);
    // Domains without norms fall back to POMP.
    expect(r.domains.find((d) => d.key === 'O')!.metric).toBe('pomp');
    expect(N.facets[0]!.metric).toBe('percentile');
    expect(N.facets[1]!.metric).toBe('pomp');
  });

  it('flags fast responding', () => {
    const r = buildReport(
      ipipNeo120,
      completed((n) => ((n % 5) + 1) as Likert, false, 900),
    );
    expect(r.quality.fastWarning).toBe(true);
    expect(r.quality.longestRunWarning).toBe(false);
  });
});
