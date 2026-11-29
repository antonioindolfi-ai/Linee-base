// Optional norms (SPEC §7): z-scores and normal-CDF percentiles.
import { config } from '../config';

/**
 * Standard normal CDF Φ(x).
 * Marsaglia (2004), "Evaluating the Normal Distribution", J. Stat. Softw. 11(4):
 * Φ(x) = 1/2 + φ(x)·(x + x³/3 + x⁵/(3·5) + …), summed until the term no longer changes
 * the result. Absolute error ≈ 1e-15 for |x| ≤ 8.5; beyond that Φ is 0 or 1 in double precision.
 */
export function normalCdf(x: number): number {
  if (Number.isNaN(x)) return NaN;
  if (x < -8.5) return 0;
  if (x > 8.5) return 1;
  const q = x * x;
  let sum = x;
  let term = x;
  let prev = 0;
  for (let i = 1; sum !== prev;) {
    prev = sum;
    i += 2;
    term *= q / i;
    sum = prev + term;
  }
  // 0.918938533204672741780 = ln(√(2π))
  return 0.5 + sum * Math.exp(-0.5 * q - 0.9189385332046727);
}

export const zScore = (sum: number, mean: number, sd: number): number => {
  if (!(sd > 0)) throw new RangeError('SD must be > 0');
  return (sum - mean) / sd;
};

/** Percentile = Φ(z) × 100, unclamped (use for banding). */
export const percentile = (z: number): number => normalCdf(z) * 100;

/** Percentile clamped to the display range [1, 99]. */
export function displayPercentile(p: number, r = config.percentileDisplay): number {
  return Math.min(r.max, Math.max(r.min, p));
}

// ---------- Norms file model ----------

export interface MeanSd {
  mean: number;
  sd: number;
}

export interface NormGroup {
  /** Optional filters; a group without filters applies to everyone. */
  sex?: 'F' | 'M';
  ageMin?: number;
  ageMax?: number;
  domains: Record<string, MeanSd>;
  facets: Record<string, MeanSd>;
}

export interface NormSet {
  id: string;
  /** Bibliographic source of the norms. */
  source: string;
  /** Description of the sample. */
  sample: string;
  N: number;
  year: number;
  instrumentId: string;
  groups: NormGroup[];
}

export interface NormsFile {
  sets: NormSet[];
}

export interface Respondent {
  sex?: 'F' | 'M';
  age?: number;
}

/**
 * Pick the most specific group matching the respondent: groups whose filters all match,
 * preferring the one with more filters. Returns undefined when nothing matches.
 */
export function selectNormGroup(set: NormSet, who: Respondent = {}): NormGroup | undefined {
  const matches = set.groups.filter((g) => {
    if (g.sex && g.sex !== who.sex) return false;
    if (g.ageMin !== undefined && (who.age === undefined || who.age < g.ageMin)) return false;
    if (g.ageMax !== undefined && (who.age === undefined || who.age > g.ageMax)) return false;
    return true;
  });
  const specificity = (g: NormGroup) =>
    (g.sex ? 1 : 0) + (g.ageMin !== undefined || g.ageMax !== undefined ? 1 : 0);
  return matches.sort((a, b) => specificity(b) - specificity(a))[0];
}
