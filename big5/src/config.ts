// Central configuration: thresholds and options. Values documented in docs/SPEC.md §5, §7, §8.

export const config = {
  /** Version of this app, written into exports. */
  appVersion: '1.0.0',

  /** localStorage key (versioned). Bump the suffix when the stored schema changes. */
  storageKey: 'big5.ipip-neo-120.v1',

  /** Delay before auto-advancing to the next item, in ms. */
  autoAdvanceMs: 250,

  /**
   * Exclude the 4 items of facet O6 (Liberalism: political attitudes).
   * When true, Openness is computed on 20 items and labelled as a non-standard score.
   * This is the default; the user can also change it on the intro screen.
   */
  omitFacetO6: false,

  /** Bands on the item mean when no norms are available (response-scale position). */
  meanBands: {
    /** mean < low → "low" */
    low: 2.5,
    /** mean > high → "high"; low ≤ mean ≤ high → "intermediate" */
    high: 3.5,
  },

  /** Bands on the percentile when norms are available. */
  percentileBands: {
    /** percentile < low → "low" */
    low: 30,
    /** percentile > high → "high"; low ≤ p ≤ high → "intermediate" */
    high: 70,
  },
  /** Displayed percentile is clamped to [min, max]. */
  percentileDisplay: { min: 1, max: 99 },

  /** Response-quality heuristics (warnings only; scores are always computed). */
  quality: {
    /** Warn when the longest run of identical consecutive answers is ≥ this value. */
    maxIdenticalRun: 10,
    /** Warn when the median response time per item is below this value (ms). */
    minMedianTimeMs: 2000,
    /** Item pairs with opposite meaning. */
    oppositePairs: [
      [4, 94],
      [15, 105],
      [21, 51],
    ] as ReadonlyArray<readonly [number, number]>,
    /** A pair is inconsistent when both answers are ≥ this value. */
    oppositeAgreeMin: 4,
    /** Warn when the number of inconsistent pairs is ≥ this value. */
    oppositePairsWarnMin: 2,
  },
} as const;

export type AppConfig = typeof config;
