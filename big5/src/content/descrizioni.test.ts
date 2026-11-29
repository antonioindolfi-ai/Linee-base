import { describe, expect, it } from 'vitest';
import desc from './descrizioni.it.json';

const words = (s: string) => s.trim().split(/\s+/).length;
const BANDS = ['low', 'intermediate', 'high'] as const;
// Clinical vocabulary must not appear in interpretive texts (SPEC §9).
const CLINICAL =
  /\b(ansi[ae]|ansios\w*|depress\w*|nevrot\w*|disturb[oi]|patolog\w*|diagnos\w*|clinic\w*|sintom\w*|terapi\w*|psichiatr\w*)\b/i;

describe('descrizioni.it.json', () => {
  it('has the 5 domains with name, one-line definition and 3 bands of 50–80 words', () => {
    expect(Object.keys(desc.domains)).toEqual(['N', 'E', 'O', 'A', 'C']);
    expect(Object.values(desc.domains).map((d) => d.name)).toEqual([
      'Nevroticismo',
      'Estroversione',
      'Apertura all’esperienza',
      'Gradevolezza',
      'Coscienziosità',
    ]);
    for (const [k, d] of Object.entries(desc.domains)) {
      expect(d.definition.length, k).toBeGreaterThan(20);
      for (const b of BANDS) {
        const n = words(d[b]);
        expect(n, `${k}.${b}`).toBeGreaterThanOrEqual(50);
        expect(n, `${k}.${b}`).toBeLessThanOrEqual(80);
      }
    }
  });

  it('has 30 facets × 3 bands of 20–40 words', () => {
    const keys = Object.keys(desc.facets);
    expect(keys).toHaveLength(30);
    for (const d of 'NEOAC') for (let f = 1; f <= 6; f++) expect(keys).toContain(`${d}${f}`);
    for (const [k, f] of Object.entries(desc.facets)) {
      for (const b of BANDS) {
        const n = words(f[b]);
        expect(n, `${k}.${b}`).toBeGreaterThanOrEqual(20);
        expect(n, `${k}.${b}`).toBeLessThanOrEqual(40);
      }
    }
  });

  it('uses no clinical vocabulary and addresses the reader in the second person', () => {
    const bandTexts = [
      ...Object.values(desc.domains).flatMap((d) => BANDS.map((b) => d[b])),
      ...Object.values(desc.facets).flatMap((f) => BANDS.map((b) => f[b])),
    ];
    for (const t of [...bandTexts, ...Object.values(desc.domains).map((d) => d.definition)]) {
      expect(t).not.toMatch(CLINICAL);
    }
    for (const t of bandTexts) {
      // Pronoun, possessive or enclitic "-ti" (e.g. "aiutarti").
      expect(t).toMatch(/\b(ti|tu|te|tuo|tua|tuoi|tue|hai|sei|sai)\b|\wti\b/i);
    }
  });
});
