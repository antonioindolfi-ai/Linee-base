import { describe, expect, it } from 'vitest';
import { ipipNeo120 } from '../data/instrument';
import { buildExport, exportFileName, ImportError, parseImport } from './exportImport';
import { buildReport } from './report';
import { newSession, type Session } from './session';
import type { Likert } from './types';

const complete = (omit = false): Session => {
  const s = newSession(ipipNeo120.id, ipipNeo120.version, omit);
  const responses: Record<number, Likert> = {};
  const timesMs: Record<number, number> = {};
  const answerCount: Record<number, number> = {};
  for (const i of ipipNeo120.items) {
    if (omit && i.domain === 'O' && i.facet === 6) continue;
    responses[i.n] = (((i.n * 3) % 5) + 1) as Likert;
    timesMs[i.n] = 1000 + i.n;
    answerCount[i.n] = 1;
  }
  return {
    ...s,
    screen: 'report',
    responses,
    timesMs,
    answerCount,
    startedAt: '2026-11-29T10:00:00.000Z',
    completedAt: '2026-11-29T10:20:00.000Z',
  };
};

describe('export / import', () => {
  it('exports responses, times, scores and versions', () => {
    const s = complete();
    const model = buildReport(ipipNeo120, s);
    const e = buildExport(ipipNeo120, s, model, new Date('2026-11-29T11:00:00Z'));
    expect(e.format).toBe('big5-ipip-neo-120-export');
    expect(e.app.version).toBe('1.0.0');
    expect(e.instrument).toMatchObject({ id: 'ipip-neo-120-it', version: '1.0.0' });
    expect(e.instrument.sourceSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(e.exportedAt).toBe('2026-11-29T11:00:00.000Z');
    expect(e.responses).toHaveLength(120);
    expect(e.responses[0]).toEqual({ n: 1, response: 4, timeMs: 1001, answerCount: 1 });
    expect(e.scores?.metric).toBe('pomp');
    expect(e.scores?.domains.N?.sum).toBe(model.domains[0]!.score.sum);
    expect(Object.keys(e.scores!.facets)).toHaveLength(30);
    expect(e.quality).toBeDefined();
  });

  it('round-trips: import gives the same session and the same scores', () => {
    for (const omit of [false, true]) {
      const s = complete(omit);
      const e = buildExport(ipipNeo120, s, buildReport(ipipNeo120, s));
      const back = parseImport(JSON.stringify(e), ipipNeo120);
      expect(back.responses).toEqual(s.responses);
      expect(back.timesMs).toEqual(s.timesMs);
      expect(back.omitFacetO6).toBe(omit);
      expect(back.screen).toBe('report');
      expect(back.completedAt).toBe(s.completedAt);
      const e2 = buildExport(ipipNeo120, back, buildReport(ipipNeo120, back));
      expect(e2.scores).toEqual(e.scores);
      expect(e2.responses).toEqual(e.responses);
    }
  });

  it('a partial export resumes at the first unanswered item', () => {
    const s = complete();
    const partial: Session = {
      ...s,
      responses: Object.fromEntries(Object.entries(s.responses).slice(0, 10)),
      completedAt: null,
    };
    const back = parseImport(JSON.stringify(buildExport(ipipNeo120, partial, null)), ipipNeo120);
    expect(back.screen).toBe('questions');
    expect(back.index).toBe(10);
  });

  it('rejects invalid files', () => {
    const good = buildExport(ipipNeo120, complete(), null);
    const bad = (o: object) => JSON.stringify({ ...good, ...o });
    expect(() => parseImport('nope', ipipNeo120)).toThrow(ImportError);
    expect(() => parseImport(bad({ format: 'x' }), ipipNeo120)).toThrow(/formato/);
    expect(() => parseImport(bad({ formatVersion: 9 }), ipipNeo120)).toThrow(/versione/);
    expect(() => parseImport(bad({ instrument: { id: 'other' } }), ipipNeo120)).toThrow(/altro/);
    expect(() =>
      parseImport(
        bad({ responses: [{ n: 1, response: 7, timeMs: 1, answerCount: 1 }] }),
        ipipNeo120,
      ),
    ).toThrow(/non sono valide/);
    expect(() =>
      parseImport(
        bad({ responses: [{ n: 500, response: 3, timeMs: 1, answerCount: 1 }] }),
        ipipNeo120,
      ),
    ).toThrow(/non sono valide/);
    // O6 answers are not valid when O6 is omitted.
    expect(() =>
      parseImport(
        bad({
          options: { omitFacetO6: true },
          responses: [{ n: 28, response: 3, timeMs: 1, answerCount: 1 }],
        }),
        ipipNeo120,
      ),
    ).toThrow(/non sono valide/);
  });

  it('file name', () => {
    expect(exportFileName(new Date('2026-11-29T12:00:00Z'))).toBe(
      'big5-ipip-neo-120-2026-11-29.json',
    );
  });
});
