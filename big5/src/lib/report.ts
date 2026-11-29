// Builds the report view-model from responses (pure; no React).
import { config } from '../config';
import desc from '../content/descrizioni.it.json';
import { facetName } from '../content/display';
import { facetNotes } from '../content/overrides.it';
import { bandFromMean, bandFromPercentile } from './bands';
import {
  displayPercentile,
  percentile,
  selectNormGroup,
  zScore,
  type NormGroup,
  type NormSet,
  type Respondent,
} from './norms';
import { assessQuality, type QualityReport } from './quality';
import { scoreResponses, type ScaleScore, type ScoreResult } from './scoring';
import { excludedFacets, sessionItems, type Session } from './session';
import type { Band, Instrument, InstrumentItem } from './types';

export type Metric = 'pomp' | 'percentile';

export interface ScaleView {
  key: string;
  name: string;
  note?: string;
  score: ScaleScore;
  metric: Metric;
  /** Value shown on the 0–100 bar: POMP, or percentile clamped to [1, 99]. */
  value: number;
  /** Raw percentile and z when norms are used. */
  percentile?: number;
  z?: number;
  band: Band;
  /** Band thresholds on the bar's 0–100 axis (for tick marks). */
  thresholds: [number, number];
  text: string;
}

export interface DomainView extends ScaleView {
  definition: string;
  /** True when the domain is computed on fewer items than the standard version (O without O6). */
  nonStandard: boolean;
  facets: ScaleView[];
}

export interface ReportModel {
  domains: DomainView[];
  quality: QualityReport;
  scores: ScoreResult;
  excludedFacets: string[];
  norms: { set: NormSet; group: NormGroup } | null;
}

type DescBands = Record<Band, string>;
const domainDesc = desc.domains as Record<string, DescBands & { name: string; definition: string }>;
const facetDesc = desc.facets as Record<string, DescBands>;

/** Mean thresholds mapped to the POMP axis: (t − 1) / 4 × 100. */
const pompThresholds = (): [number, number] => [
  ((config.meanBands.low - 1) / 4) * 100,
  ((config.meanBands.high - 1) / 4) * 100,
];

function view(
  key: string,
  name: string,
  score: ScaleScore,
  text: DescBands,
  norm: { mean: number; sd: number } | undefined,
): Omit<ScaleView, 'note'> {
  if (norm) {
    const z = zScore(score.sum, norm.mean, norm.sd);
    const p = percentile(z);
    const band = bandFromPercentile(p);
    return {
      key,
      name,
      score,
      metric: 'percentile',
      value: displayPercentile(p),
      percentile: p,
      z,
      band,
      thresholds: [config.percentileBands.low, config.percentileBands.high],
      text: text[band],
    };
  }
  const band = bandFromMean(score.mean);
  return {
    key,
    name,
    score,
    metric: 'pomp',
    value: score.pomp,
    band,
    thresholds: pompThresholds(),
    text: text[band],
  };
}

export function buildReport(
  instrument: Instrument<InstrumentItem>,
  session: Session,
  normSets: readonly NormSet[] = [],
  respondent: Respondent = {},
): ReportModel {
  const excluded = excludedFacets(session);
  const scores = scoreResponses(instrument.items, session.responses, { excludeFacets: excluded });
  const set = normSets.find((s) => s.instrumentId === instrument.id);
  const group = set ? selectNormGroup(set, respondent) : undefined;
  const fullCount = (d: string) => instrument.items.filter((i) => i.domain === d).length;
  const facetSourceName = (k: string) =>
    instrument.items.find((i) => `${i.domain}${i.facet}` === k)?.facetIt ?? k;

  const domains: DomainView[] = scores.domainOrder.map((d) => {
    const score = scores.domains[d]!;
    const nonStandard = score.nItems !== fullCount(d);
    // Norms refer to the standard scale: never apply them to a shortened domain.
    const dn = nonStandard ? undefined : group?.domains[d];
    const dd = domainDesc[d]!;
    return {
      ...view(d, dd.name, score, dd, dn),
      definition: dd.definition,
      nonStandard,
      facets: scores.facetOrder[d]!.map((fk) => {
        const v = view(
          fk,
          facetName(fk, facetSourceName(fk)),
          scores.facets[fk]!,
          facetDesc[fk]!,
          group?.facets[fk],
        );
        const note = facetNotes[fk];
        return note ? { ...v, note } : v;
      }),
    };
  });

  const order = sessionItems(instrument.items, session).map((i) => i.n);
  return {
    domains,
    quality: assessQuality(order, session.responses, session.timesMs),
    scores,
    excludedFacets: excluded,
    norms: set && group ? { set, group } : null,
  };
}
