// Pure scoring functions (SPEC §6). Full precision; round only for display.
import type { ItemDef, Likert, Responses } from './types';

export const LIKERT_MIN = 1;
export const LIKERT_MAX = 5;

export interface ScaleScore {
  /** Domain letter (e.g. "N") or facet key (e.g. "N1"). */
  key: string;
  sum: number;
  nItems: number;
  /** Minimum and maximum possible sums. */
  min: number;
  max: number;
  /** sum / nItems */
  mean: number;
  /** Percent of maximum possible: (sum − min) / (max − min) × 100 */
  pomp: number;
}

export interface ScoreResult {
  domains: Record<string, ScaleScore>;
  facets: Record<string, ScaleScore>;
  /** Domain letters in order of first appearance in the item list. */
  domainOrder: string[];
  /** Facet keys grouped by domain, in facet-number order. */
  facetOrder: Record<string, string[]>;
  /** Facet keys excluded from scoring (e.g. ["O6"]). */
  excludedFacets: string[];
}

export interface ScoreOptions {
  /** Facet keys (domain + facet number, e.g. "O6") to leave out of all scores. */
  excludeFacets?: readonly string[];
}

export const facetKey = (item: Pick<ItemDef, 'domain' | 'facet'>): string =>
  `${item.domain}${item.facet}`;

export function isLikert(v: unknown): v is Likert {
  return typeof v === 'number' && Number.isInteger(v) && v >= LIKERT_MIN && v <= LIKERT_MAX;
}

/** Item score: r for plus-keyed items, 6 − r for minus-keyed items. */
export function scoreItem(keyed: ItemDef['keyed'], r: Likert): number {
  if (!isLikert(r)) throw new RangeError(`Invalid response: ${String(r)}`);
  return keyed === 'plus' ? r : LIKERT_MIN + LIKERT_MAX - r;
}

export function pomp(sum: number, min: number, max: number): number {
  return ((sum - min) / (max - min)) * 100;
}

function buildScale(key: string, scores: number[]): ScaleScore {
  const nItems = scores.length;
  const sum = scores.reduce((a, b) => a + b, 0);
  const min = nItems * LIKERT_MIN;
  const max = nItems * LIKERT_MAX;
  return { key, sum, nItems, min, max, mean: sum / nItems, pomp: pomp(sum, min, max) };
}

/** Items that are administered and scored once exclusions are applied. */
export function activeItems<I extends ItemDef>(
  items: readonly I[],
  excludeFacets: readonly string[] = [],
): I[] {
  const ex = new Set(excludeFacets);
  return items.filter((it) => !ex.has(facetKey(it)));
}

/**
 * Score a full set of responses. Every active item must have a valid answer:
 * a missing or invalid response throws, so partial data never yields a silent score.
 */
export function scoreResponses(
  items: readonly ItemDef[],
  responses: Responses,
  options: ScoreOptions = {},
): ScoreResult {
  const excluded = [...(options.excludeFacets ?? [])];
  const active = activeItems(items, excluded);

  const byDomain = new Map<string, number[]>();
  const byFacet = new Map<string, number[]>();
  const domainOrder: string[] = [];
  const facetsOfDomain = new Map<string, Set<number>>();

  for (const it of active) {
    const r = responses[it.n];
    if (!isLikert(r)) throw new Error(`Missing or invalid response for item ${it.n}`);
    const s = scoreItem(it.keyed, r);
    if (!byDomain.has(it.domain)) {
      byDomain.set(it.domain, []);
      domainOrder.push(it.domain);
      facetsOfDomain.set(it.domain, new Set());
    }
    byDomain.get(it.domain)!.push(s);
    facetsOfDomain.get(it.domain)!.add(it.facet);
    const fk = facetKey(it);
    if (!byFacet.has(fk)) byFacet.set(fk, []);
    byFacet.get(fk)!.push(s);
  }

  const domains: Record<string, ScaleScore> = {};
  for (const [d, scores] of byDomain) domains[d] = buildScale(d, scores);
  const facets: Record<string, ScaleScore> = {};
  for (const [f, scores] of byFacet) facets[f] = buildScale(f, scores);

  const facetOrder: Record<string, string[]> = {};
  for (const d of domainOrder) {
    facetOrder[d] = [...facetsOfDomain.get(d)!].sort((a, b) => a - b).map((f) => `${d}${f}`);
  }

  return { domains, facets, domainOrder, facetOrder, excludedFacets: excluded };
}
